// Types only, copied from apps/web/src/features/student/basicAdjectivesA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualWord {
  en: string;
  hi: string;
}

export interface BilingualSentence {
  en: string;
  hi: string;
}

export interface AdjectiveTypeSection {
  typeNumber: number;
  title: string;
  subtitleEn: string;
  subtitleHi: string;
  columns: Array<'Adjective' | 'Word' | 'Hindi' | 'Use'>;
  rows: Array<{ en: string; hi: string; use?: string }>;
  examples: BilingualSentence[];
}

export interface DegreeRow {
  positive: string;
  comparative: string;
  superlative: string;
  hindi?: string;
}

export interface Ex1IdentifyItem {
  id: number;
  sentence: string;
  answer: string;
}

export interface Ex2FillBlankItem {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface Ex3DegreeItem {
  id: number;
  positive: string;
  comparative: string;
  superlative: string;
}

export interface Ex4McqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface BasicAdjectivesA1DataContent {
  INTRO_ADJECTIVE_EXAMPLES: BilingualWord[];
  ADJECTIVE_TYPES: AdjectiveTypeSection[];
  DEGREE_CARDS: { number: string; title: string; descEn: string; descHi: string; exampleEn: string; exampleHi: string; }[];
  DEGREE_EXAMPLES: DegreeRow[];
  COMMON_DAILY_ADJECTIVES: BilingualWord[];
  SENTENCE_USAGE_EXAMPLES: BilingualSentence[];
  EXERCISE_1_ITEMS: Ex1IdentifyItem[];
  EXERCISE_2_ITEMS: Ex2FillBlankItem[];
  EXERCISE_3_ITEMS: Ex3DegreeItem[];
  EXERCISE_4_ITEMS: Ex4McqItem[];
}
