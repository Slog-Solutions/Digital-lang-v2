// Types only, copied from apps/web/src/features/student/simpleWordReadingData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface WordItem {
  englishWord: string;
  howToRead: string;
  hindiMeaning: string;
}

export interface SentenceItem {
  englishSentence: string;
  hindiMeaning: string;
}

export interface ReadingPracticeItem {
  id: string;
  title: string;
  hindiTitle: string;
  englishText: string;
  hindiText: string;
}

export interface SimpleWordQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: string;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SimpleWordReadingDataContent {
  SIMPLE_WORD_READING_MASTERCLASS_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  TWO_LETTER_WORDS: WordItem[];
  THREE_LETTER_WORDS: WordItem[];
  FOUR_LETTER_WORDS: WordItem[];
  FIVE_LETTER_WORDS: WordItem[];
  SIMPLE_ENGLISH_SENTENCES: SentenceItem[];
  READING_PRACTICES: ReadingPracticeItem[];
  SIMPLE_WORD_QUIZ: SimpleWordQuizQuestion[];
}
