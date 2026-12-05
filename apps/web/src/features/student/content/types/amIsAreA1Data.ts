// Types only, copied from apps/web/src/features/student/amIsAreA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface HelpingVerbRule {
  subject: string;
  helpingVerb: string;
  hindiMeaning: string;
  exampleEn: string;
  exampleHi: string;
}

export interface ExampleGroup {
  verb: string;
  hindiMeaning: string;
  color: string;
  sentences: {
    en: string;
    hi: string;
  }[];
}

export interface SentencePair {
  positive: string;
  negative: string;
  hindi: string;
}

export interface QuestionSentenceItem {
  question: string;
  hindiMeaning: string;
}

export interface AmIsAreQuizQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    text: string;
  }[];
  correctAnswer: string; // 'A' | 'B' | 'C' | 'D'
  explanationEn: string;
  explanationHi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface AmIsAreA1DataContent {
  AM_IS_ARE_VIDEO: { title: string; hindiTitle: string; duration: string; instructor: string; videoUrl: string; description: string; };
  HELPING_VERB_RULES: HelpingVerbRule[];
  EASY_RULES: { ruleHi: string; ruleEn: string; }[];
  EXAMPLE_GROUPS: ExampleGroup[];
  NEGATIVE_SENTENCES: SentencePair[];
  QUESTION_SENTENCES: QuestionSentenceItem[];
  AM_IS_ARE_QUIZ_QUESTIONS: AmIsAreQuizQuestion[];
}
