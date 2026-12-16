// Types only, copied from apps/web/src/features/student/singularPluralA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualWord {
  en: string;
  hi: string;
}

export interface PictureWordCard {
  word: string;
  hindi: string;
  imageUrl: string;
  alt: string;
}

export interface PluralRuleRow {
  singular: string;
  plural: string;
  hindi?: string;
}

export interface SentenceComparisonRow {
  singular: string;
  plural: string;
}

export interface Exercise1Item {
  id: number;
  singular: string;
  plural: string;
}

export interface Exercise2Item {
  id: number;
  word: string;
  accepted: Array<'A' | 'B'>;
  note?: string;
}

export interface Exercise3Item {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface Exercise4Item {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SingularPluralA1DataContent {
  NOUN_INTRO_EXAMPLES: BilingualWord[];
  SINGULAR_PICTURE_CARDS: PictureWordCard[];
  SINGULAR_MORE_EXAMPLES: BilingualWord[];
  PLURAL_PICTURE_CARDS: PictureWordCard[];
  PLURAL_MORE_EXAMPLES: BilingualWord[];
  RULE_1_ROWS: PluralRuleRow[];
  RULE_2_ROWS: PluralRuleRow[];
  RULE_3_ROWS: PluralRuleRow[];
  RULE_3_VOWEL_ROWS: PluralRuleRow[];
  RULE_4_ROWS: PluralRuleRow[];
  RULE_5_ROWS: PluralRuleRow[];
  RULE_6_ROWS: PluralRuleRow[];
  SENTENCE_EXAMPLES: SentenceComparisonRow[];
  IS_ARE_SINGULAR_PLURAL: SentenceComparisonRow[];
  EXERCISE_1_ITEMS: Exercise1Item[];
  EXERCISE_2_ITEMS: Exercise2Item[];
  EXERCISE_3_ITEMS: Exercise3Item[];
  EXERCISE_4_ITEMS: Exercise4Item[];
}
