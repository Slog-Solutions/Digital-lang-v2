// Types only, copied from apps/web/src/features/student/readingQuestionBankData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ReadingQuestion {
  id: number;
  number: number;
  passageId: number;
  question: string;
  options: string[];
  correctAnswer: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
}

export interface ReadingPassage {
  id: number;
  passageNumber: number;
  title: string;
  questionRange: string;
  text: string;
  wordCount: number;
  questions: ReadingQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ReadingQuestionBankDataContent {
  READING_QUESTION_BANK_PASSAGES: ReadingPassage[];
  ALL_READING_QUESTIONS: ReadingQuestion[];
  TOTAL_READING_QUESTIONS: number;
}
