// Types only, copied from apps/web/src/features/student/sentenceWritingA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface SentenceTypeGroup {
  number: number;
  title: string;
  examples: BilingualExample[];
}

export interface CorrectnessExample {
  incorrect: string;
  correct: string;
}

export interface ArrangeWordItem {
  id: number;
  jumbled: string;
  answer: string;
  acceptedAnswers: string[];
}

export interface OwnSentenceWord {
  word: string;
  hindi: string;
}

export interface SentenceMcqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C'; text: string }>;
  correctOption: 'A' | 'B' | 'C';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SentenceWritingA1DataContent {
  SENTENCE_INTRO_EXAMPLES: BilingualExample[];
  SENTENCE_STRUCTURE_PARTS: { part: string; descEn: string; descHi: string; }[];
  SENTENCE_TYPES: SentenceTypeGroup[];
  SENTENCE_WRITING_RULES: string[];
  RULE_COMPARISON_EXAMPLES: CorrectnessExample[];
  ARRANGE_WORDS_ITEMS: ArrangeWordItem[];
  OWN_SENTENCE_WORDS: OwnSentenceWord[];
  SENTENCE_ASSESSMENT_MCQS: SentenceMcqItem[];
}
