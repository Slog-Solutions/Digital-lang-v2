// Types only, copied from apps/web/src/features/student/readingComprehensionB1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ReadingQuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  english: string;
  hindi: string;
}

export interface ReadingQuestion {
  id: number;
  questionNumber: number;
  questionEnglish: string;
  questionHindi: string;
  options: ReadingQuestionOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationEnglish: string;
  explanationHindi: string;
}

export interface ReadingExercise {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  category: string;
  wordCount: number;
  englishPassage: string;
  hindiTranslation: string;
  keyVocabulary: { word: string; meaningHindi: string; example: string }[];
  readingTips: string[];
  questions: ReadingQuestion[];
}

export interface ReadingComprehensionData {
  unitId: string;
  title: string;
  hindiTitle: string;
  level: string;
  subtitle: string;
  video: {
    title: string;
    description: string;
    filename: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  readingStrategies: {
    name: string;
    description: string;
  }[];
  exercises: ReadingExercise[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ReadingComprehensionB1DataContent {
  READING_COMPREHENSION_B1_DATA: ReadingComprehensionData;
}
