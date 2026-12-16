// Types only, copied from apps/web/src/features/student/thereIsAreA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualSentenceRow {
  en: string;
  hi: string;
}

export interface DifferenceRow {
  thereIs: string;
  thereAre: string;
}

export interface ThereIsAreShortAnswerRow {
  question: string;
  positive: string;
  negative: string;
}

export interface ThereIsAreFillItem {
  id: number;
  sentenceAfterBlank: string;
  answer: 'There is' | 'There are';
}

export interface ThereIsAreMcqItem {
  id: number;
  question: string;
  options: Array<{
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
  }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ThereIsAreA1DataContent {
  THERE_IS_ARE_VIDEO: { title: string; hindiTitle: string; duration: string; videoUrl: string; description: string; };
  THERE_INTRO_EXAMPLES: BilingualSentenceRow[];
  THERE_IS_EXAMPLES: BilingualSentenceRow[];
  THERE_ARE_EXAMPLES: BilingualSentenceRow[];
  THERE_DIFFERENCES: DifferenceRow[];
  THERE_NEGATIVE_EXAMPLES: BilingualSentenceRow[];
  THERE_INTERROGATIVE_EXAMPLES: BilingualSentenceRow[];
  THERE_SHORT_ANSWERS: ThereIsAreShortAnswerRow[];
  THERE_NUMBER_EXAMPLES: BilingualSentenceRow[];
  THERE_FILL_IN_THE_BLANKS: ThereIsAreFillItem[];
  THERE_IS_ARE_MCQS: ThereIsAreMcqItem[];
}
