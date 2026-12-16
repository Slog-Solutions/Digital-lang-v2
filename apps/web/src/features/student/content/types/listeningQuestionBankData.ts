// Types only, copied from apps/web/src/features/student/listeningQuestionBankData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ListeningQuestion {
  id: number;
  questionNumber: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ListeningAudioTrack {
  id: number;
  trackNumber: number;
  title: string;
  hindiTitle: string;
  category: string;
  audioScript: string;
  estimatedDurationSec: number;
  questions: ListeningQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ListeningQuestionBankDataContent {
  LISTENING_QUESTION_BANK_TRACKS: ListeningAudioTrack[];
  ALL_LISTENING_QUESTIONS: ListeningQuestion[];
  TEACHER_ANSWER_KEY: Record<number, 'A' | 'B' | 'C' | 'D'>;
}
