// Types only, copied from apps/web/src/features/student/grammarPracticeA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export type OptionKey = 'a' | 'b' | 'c' | 'd';

export interface GrammarPracticeQuestion {
  id: number;
  question: string;
  options: Array<{ id: OptionKey; text: string }>;
  correctOption: OptionKey;
}

export interface GrammarPracticeSection {
  sectionNumber: number;
  title: string;
  answerSummary: string;
  questions: GrammarPracticeQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface GrammarPracticeA1DataContent {
  GRAMMAR_PRACTICE_SECTIONS: GrammarPracticeSection[];
  ALL_GRAMMAR_PRACTICE_QUESTIONS: GrammarPracticeQuestion[];
}
