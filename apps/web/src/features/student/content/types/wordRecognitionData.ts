// Types only, copied from apps/web/src/features/student/wordRecognitionData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface CommonWordItem {
  word: string;
  hindiMeaning: string;
  category: 'Fruit' | 'Animal' | 'Object' | 'Nature' | 'Colour' | 'Feeling' | 'Drink';
}

export interface WordMeaningPair {
  hindiMeaning: string;
  correctEnglishWord: string;
}

export interface SimilarWordPair {
  word1: string;
  word2: string;
  hindiMeaning: string;
}

export interface MissingLetterItem {
  incompleteWord: string;
  correctWord: string;
  missingLetter: string;
  hindiMeaning: string;
}

export interface WordRecognitionQuizQuestion {
  id: number;
  section: string;
  question: string;
  hindiQuestion: string;
  options: string[];
  correct: string;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface WordRecognitionDataContent {
  WORD_RECOGNITION_MASTERCLASS_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  COMMON_WORDS_LIST: CommonWordItem[];
  IDENTIFY_CORRECT_WORDS: WordMeaningPair[];
  SIMILAR_WORD_PAIRS: SimilarWordPair[];
  ACTIVITY_1_ITEMS: { hindi: string; english: string; }[];
  ACTIVITY_2_ITEMS: { word: string; category: string; hindiCategory: string; }[];
  ACTIVITY_3_ITEMS: MissingLetterItem[];
  WORD_RECOGNITION_QUIZ: WordRecognitionQuizQuestion[];
}
