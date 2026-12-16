// Types only, copied from apps/web/src/features/student/prepositionsPlaceA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface PrepositionDetailCard {
  number: number;
  word: string;
  hindiTitle: string;
  descEn: string;
  descHi: string;
  examples: BilingualExample[];
}

export interface RevisionRow {
  preposition: string;
  hindi: string;
}

export interface DifferencePairRow {
  words: string;
  difference: string;
}

export interface PrepEx1FillItem {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface PrepEx2McqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export interface PrepEx3TranslateItem {
  id: number;
  hindi: string;
  modelAnswer: string;
  acceptedAnswers: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface PrepositionsPlaceA1DataContent {
  PREPOSITIONS_VIDEO: { title: string; hindiTitle: string; description: string; videoUrl: string; };
  INTRO_PREPOSITION_EXAMPLES: BilingualExample[];
  IMPORTANT_PREPOSITIONS: PrepositionDetailCard[];
  QUICK_REVISION_ROWS: RevisionRow[];
  COMMON_DIFFERENCE_ROWS: DifferencePairRow[];
  PREP_EX1_ITEMS: PrepEx1FillItem[];
  PREP_EX2_ITEMS: PrepEx2McqItem[];
  PREP_EX3_ITEMS: PrepEx3TranslateItem[];
}
