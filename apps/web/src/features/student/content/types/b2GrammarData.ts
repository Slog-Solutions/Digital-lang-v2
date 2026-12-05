// Types only, copied from apps/web/src/features/student/b2GrammarData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface GrammarExampleItem {
  id: number;
  english: string;
  hindi: string;
  note?: string;
}

export interface GrammarRuleItem {
  ruleNumber: number;
  titleEnglish: string;
  titleHindi: string;
  explanationEnglish?: string;
  explanationHindi?: string;
  correctExample?: string;
  wrongExample?: string;
  note?: string;
}

export interface GrammarTableColumn {
  headerEnglish: string;
  headerHindi?: string;
}

export interface GrammarTableRow {
  cells: string[];
}

export interface GrammarTable {
  titleEnglish: string;
  titleHindi?: string;
  columns: string[];
  rows: string[][];
  footerNote?: string;
}

export interface GrammarPracticeQuestion {
  id: number;
  question: string;
  hindiTranslation?: string;
  options?: string[]; // If MCQ or selection
  correctAnswer: string;
  explanation: string;
  type: 'mcq' | 'fill_in' | 'identify' | 'change_voice' | 'change_speech' | 'change_sentence';
  placeholder?: string;
}

export interface B2GrammarTopic {
  id: number;
  slug: string;
  number: number;
  titleEnglish: string;
  titleHindi: string;
  category: string;
  explanationEnglish: string;
  explanationHindi: string;
  tables?: GrammarTable[];
  examples: GrammarExampleItem[];
  rules: GrammarRuleItem[];
  importantDifference?: {
    title: string;
    english: string;
    hindi: string;
    exampleEnglish?: string;
    exampleHindi?: string;
  };
  practiceQuestions: GrammarPracticeQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface B2GrammarDataContent {
  B2_GRAMMAR_DATA: {
  level: string;
  unitId: string;
  title: string;
  hindiTitle: string;
  description: string;
  topics: B2GrammarTopic[];
};
}
