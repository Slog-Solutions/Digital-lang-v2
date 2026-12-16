// Types only, copied from apps/web/src/features/student/demonstrativesA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface DemonstrativeMeaning {
  word: string;
  hindiMeaning: string;
  distance: string;
  distanceHi: string;
  count: string;
  countHi: string;
  descriptionHi: string;
  exampleEn: string;
  exampleHi: string;
  helpingVerb: string;
}

export interface DemonstrativeRule {
  word: string;
  distance: string;
  distanceHi: string;
  number: string;
  numberHi: string;
  helpingVerb: string;
}

export interface DemonstrativeExample {
  en: string;
  hi: string;
}

export interface DemonstrativeQuizQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    text: string;
  }[];
  correctAnswer: string; // 'A' | 'B' | 'C' | 'D'
  explanationEn: string;
  explanationHi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface DemonstrativesA1DataContent {
  DEMONSTRATIVES_VIDEO: { title: string; hindiTitle: string; duration: string; instructor: string; videoUrl: string; description: string; };
  DEMONSTRATIVE_MEANINGS: DemonstrativeMeaning[];
  EASY_RULES: DemonstrativeRule[];
  REMEMBER_PAIRS: { pair: string; en: string; }[];
  DEMONSTRATIVE_EXAMPLES: DemonstrativeExample[];
  DEMONSTRATIVE_QUIZ_QUESTIONS: DemonstrativeQuizQuestion[];
}
