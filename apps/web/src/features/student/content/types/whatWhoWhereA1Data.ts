// Types only, copied from apps/web/src/features/student/whatWhoWhereA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface WhWordSection {
  number: number;
  word: string;
  titleHindi: string;
  meaningText: string;
  descEn: string;
  descHi: string;
  examples: BilingualExample[];
}

export interface WhDifferenceRow {
  whWord: string;
  hindiMeaning: string;
  usedFor: string;
}

export interface WhPracticeItem {
  id: number;
  afterBlank: string;
  answer: 'What' | 'Who' | 'Where';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface WhatWhoWhereA1DataContent {
  WH_WORD_SECTIONS: WhWordSection[];
  WH_DIFFERENCE_ROWS: WhDifferenceRow[];
  WH_PRACTICE_CHOICES: Array<'What' | 'Who' | 'Where'>;
  WH_PRACTICE_ITEMS: WhPracticeItem[];
}
