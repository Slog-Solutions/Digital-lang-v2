// Types only, copied from apps/web/src/features/student/listeningPracticeA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ListeningPracticeQuestion {
  id: number;
  questionNumber: number;
  spokenWord: string;
  hindiMeaning: string;
  options: string[];
  correct: string;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ListeningPracticeA1DataContent {
  LISTENING_PRACTICE_A1_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  LISTENING_PRACTICE_QUESTIONS: ListeningPracticeQuestion[];
}
