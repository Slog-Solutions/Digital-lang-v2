// Types only, copied from apps/web/src/features/student/interactiveExercisesA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface WordBuilderPuzzleItem {
  id: number;
  jumbled: string;
  letters: string[];
  correctWord: string;
  hindiMeaning: string;
  options: string[];
}

export interface TimedSpellingItem {
  id: number;
  questionNumber: number;
  hindiMeaning: string;
  pictureEmoji: string;
  correctWord: string;
  hint: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface InteractiveExercisesA1DataContent {
  INTERACTIVE_EXERCISES_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  WORD_BUILDER_PUZZLES: WordBuilderPuzzleItem[];
  TIMED_SPELLING_QUESTIONS: TimedSpellingItem[];
}
