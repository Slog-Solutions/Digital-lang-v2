// Types only, copied from apps/web/src/features/student/advVocabC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface VocabQuestion {
  id: number;
  type: 'antonym' | 'synonym' | 'definition' | string;
  word: string;
  instruction: string;
  options: string[];
  correctAnswer: string;
  difficulty: 'Easy' | 'Medium' | 'Harder' | string;
  points: number;
  relationText?: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface AdvVocabC1DataContent {
  VOCABULARY_QUESTION_BANK: VocabQuestion[];
}
