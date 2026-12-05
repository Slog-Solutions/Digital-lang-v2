// Types only, copied from apps/web/src/features/student/activeListeningExtendedData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ActiveListeningFillItem {
  id: number;
  promptPrefix: string;
  promptSuffix?: string;
  displayAnswer: string;
  acceptedAnswers: string[];
}

export interface ActiveListeningOrderItem {
  id: string;
  text: string;
}

export interface ActiveListeningQAItem {
  id: number;
  question: string;
  displayAnswer: string;
  acceptedAnswers: string[];
  explanation?: string;
}

export interface ActiveListeningDetectItem {
  id: number;
  statement: string;
  isCorrect: boolean;
  explanation: string;
}

export interface ActiveListeningNoteItem {
  id: number;
  label: string;
  displayAnswer: string;
  acceptedAnswers: string[];
}

export interface ActiveListeningSituationMCQ {
  id: number;
  speaker: string;
  situation: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  explanation: string;
}

export interface ExtendedActiveListeningExercise {
  id: string;
  exNumber: number;
  title: string;
  subtitle: string;
  levelBadge: 'Easy' | 'Medium' | 'Medium–Hard' | 'Hard';
  levelCode: 'easy' | 'medium' | 'hard';
  instruction: string;
  passage: string;
  type: 'fill' | 'arrange' | 'qa' | 'main_idea' | 'detect' | 'notes' | 'problem' | 'respond' | 'reconstruct';
  fillQuestions?: ActiveListeningFillItem[];
  orderItems?: ActiveListeningOrderItem[];
  correctOrder?: string[];
  qaQuestions?: ActiveListeningQAItem[];
  mainIdeaMCQ?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  detectItems?: ActiveListeningDetectItem[];
  noteItems?: ActiveListeningNoteItem[];
  situations?: ActiveListeningSituationMCQ[];
  reflectionPrompt?: string;
  modelAnswer?: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ActiveListeningExtendedDataContent {
  EXTENDED_ACTIVE_LISTENING_EXERCISES: ExtendedActiveListeningExercise[];
}
