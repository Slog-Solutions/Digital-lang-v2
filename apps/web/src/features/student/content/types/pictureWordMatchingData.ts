// Types only, copied from apps/web/src/features/student/pictureWordMatchingData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface PictureWordItem {
  id: number;
  picture: string;
  englishWord: string;
  hindiMeaning: string;
}

export interface ColumnAPictureItem {
  no: number;
  picture: string;
  correctOption: string;
  word: string;
  hindi: string;
}

export interface MatchingOption {
  optionLetter: string;
  englishWord: string;
  hindiMeaning: string;
}

export interface PictureQuizQuestion {
  id: number;
  questionNumber: number;
  picture: string;
  hindiPrompt: string;
  options: string[];
  correct: string;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface PictureWordMatchingDataContent {
  PICTURE_WORD_MATCHING_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  PICTURE_WORD_LIST: PictureWordItem[];
  COLUMN_A_PICTURES: ColumnAPictureItem[];
  COLUMN_B_WORDS: MatchingOption[];
  PICTURE_PRACTICE_QUESTIONS: PictureQuizQuestion[];
}
