// Types only, copied from apps/web/src/features/student/tensesGrammarData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface TenseExampleSentence {
  en: string;
  hi: string;
}

export interface TenseRuleRow {
  type: string; // 'Positive (+)', 'Negative (-)', 'Question (?)'
  enRule: string;
  hiRule: string;
}

export interface TenseFormDetails {
  id: string;
  number: number;
  name: string;
  hindiName: string;
  meaningEn: string;
  meaningHi: string;
  examples: TenseExampleSentence[];
  rules: TenseRuleRow[];
  importantRules: string[];
}

export interface TenseQuizQuestion {
  id: number;
  qNumber: number;
  section: string; // 'Present Tense', 'Past Tense', 'Future Tense'
  subTense: string; // e.g. '1. Simple Present Tense'
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface TensesCurriculumData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  learningObjectives: string;
  video: {
    id: string;
    title: string;
    filename: string;
    description: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  foundation: {
    definitionEn: string;
    definitionHi: string;
    formula: string;
    mainTypes: { nameEn: string; nameHi: string; descriptionHi: string }[];
    fourForms: { form: string; meaningEn: string; meaningHi: string }[];
  };
  tenses: TenseFormDetails[];
  quiz: TenseQuizQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface TensesGrammarDataContent {
  TENSES_GRAMMAR_CURRICULUM_DATA: TensesCurriculumData;
}
