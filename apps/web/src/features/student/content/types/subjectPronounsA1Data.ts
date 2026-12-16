// Types only, copied from apps/web/src/features/student/subjectPronounsA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface SubjectPronounType {
  pronoun: string;
  hindiMeaning: string;
  usageEn: string;
  usageHi: string;
  examples: {
    en: string;
    hi: string;
  }[];
}

export interface SubjectPronounRule {
  pronoun: string;
  helpingVerb: string;
  hindiMeaning: string;
  exampleEn: string;
  exampleHi: string;
}

export interface PaginatedQuizQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    textEn: string;
    textHi?: string;
  }[];
  correctAnswers: string[]; // e.g. ['C'] or ['A', 'B']
  isMultiSelect: boolean;
  explanationEn: string;
  explanationHi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SubjectPronounsA1DataContent {
  SUBJECT_PRONOUNS_VIDEO: { title: string; hindiTitle: string; duration: string; instructor: string; videoUrl: string; description: string; };
  WHAT_IS_SUBJECT_PRONOUN: { titleEn: string; titleHi: string; explanationEn: string; explanationHi: string; example: { sentence1: string; sentence1Hi: string; sentence2: string; sentence2Hi: string; replacementRule: string; replacementRuleHi: string; resultSentence: string; resultSentenceHi: string; conclusionEn: string; conclusionHi: string; }; };
  SUBJECT_PRONOUN_TYPES: SubjectPronounType[];
  SUBJECT_PRONOUN_RULES: SubjectPronounRule[];
  REMEMBER_POINTS: { rule: string; en: string; }[];
  PAGINATED_QUIZ_QUESTIONS: PaginatedQuizQuestion[];
}
