// Types only, copied from apps/web/src/features/student/askingInfoA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface QuestionWordRow {
  word: string;
  hindi: string;
  use: string;
}

export interface BilingualSentence {
  en: string;
  hi: string;
}

export interface ConversationLine {
  speaker: 'A' | 'B';
  en: string;
  hi: string;
}

export interface SituationGroup {
  title: string;
  items: BilingualSentence[];
}

export interface AskingPracticeItem {
  id: number;
  hindi: string;
  modelAnswer: string;
  acceptedAnswers: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface AskingInfoA1DataContent {
  COMMON_QUESTION_WORDS: QuestionWordRow[];
  ASKING_INFO_EXAMPLES: BilingualSentence[];
  PERSONAL_INFO_CONVERSATION: ConversationLine[];
  POLITE_WAYS_EXAMPLES: BilingualSentence[];
  SITUATION_GROUPS: SituationGroup[];
  ASKING_PRACTICE_ITEMS: AskingPracticeItem[];
  SPEAKING_ACTIVITY_QUESTIONS: string[];
}
