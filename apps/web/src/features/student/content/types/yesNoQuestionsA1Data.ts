// Types only, copied from apps/web/src/features/student/yesNoQuestionsA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface HelpingVerbRow {
  verb: string;
  hindi: string;
}

export interface GrammarRuleSection {
  number: number;
  title: string;
  structure: string;
  notes?: string[];
  examples: BilingualExample[];
}

export interface ShortAnswerRow {
  question: string;
  yesAnswer: string;
  noAnswer: string;
}

export interface YesNoMcqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface YesNoQuestionsA1DataContent {
  YES_NO_INTRO_EXAMPLES: BilingualExample[];
  HELPING_VERBS_TABLE: HelpingVerbRow[];
  YES_NO_STRUCTURE_SECTIONS: GrammarRuleSection[];
  SHORT_ANSWER_TABLE: ShortAnswerRow[];
  YES_NO_MCQS: YesNoMcqItem[];
}
