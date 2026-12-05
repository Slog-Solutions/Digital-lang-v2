// Types only, copied from apps/web/src/features/student/verbFormsData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface VerbExampleSentence {
  english: string;
  hindi: string;
  verb: string;
}

export interface VerbFormExplanation {
  form: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
  name: string;
  hindiName: string;
  englishExplanation: string;
  hindiExplanation: string;
  examples: Array<{ v1?: string; formText: string; hindi?: string }>;
  sentence: { english: string; hindi: string };
}

export interface VerbTableRow {
  v1: string;
  v2: string;
  v3: string;
  v4: string;
  v5: string;
  hindi: string;
  isIrregular?: boolean;
}

export interface VerbUsageExample {
  form: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
  english: string;
  hindi: string;
}

export interface VerbUsageDemonstration {
  verbName: string;
  items: VerbUsageExample[];
}

export interface VerbGrammarRule {
  ruleNumber: number;
  title: string;
  description: string;
  hindiDescription?: string;
  examples: string[];
}

export interface VerbQuizQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export interface VerbFormsCurriculumData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  part1: {
    title: string;
    hindiTitle: string;
    definitionEnglish: string[];
    definitionHindi: string[];
    examples: VerbExampleSentence[];
    teacherPrompts: Array<{ english: string; hindi: string }>;
  };
  part2: {
    title: string;
    hindiTitle: string;
    introEnglish: string;
    introHindi: string;
    introSample: Array<{ verb: string; hindi: string }>;
    formsSummary: Array<{ form: string; name: string; explanation: string }>;
    detailedForms: VerbFormExplanation[];
  };
  part3: {
    title: string;
    intro: string;
    verbsTable: VerbTableRow[];
    verbTypes: {
      regular: {
        title: string;
        hindiTitle: string;
        description: string;
        examples: string[];
      };
      irregular: {
        title: string;
        hindiTitle: string;
        description: string;
        examples: string[];
      };
      note: string;
    };
  };
  part4: {
    title: string;
    demonstrations: VerbUsageDemonstration[];
  };
  part5: {
    title: string;
    rules: VerbGrammarRule[];
  };
  part6: {
    title: string;
    subtitle: string;
    level: string;
    totalQuestions: number;
    totalMarks: number;
    suggestedMinutes: number;
    questions: VerbQuizQuestion[];
  };
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface VerbFormsDataContent {
  VERB_FORMS_CURRICULUM_DATA: VerbFormsCurriculumData;
}
