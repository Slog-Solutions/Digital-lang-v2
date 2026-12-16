// Types only, copied from apps/web/src/features/student/haveAndHasA1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface HaveHasUsageRow {
  subject: string;
  hindi: string;
}

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface StructureRow {
  subject: string;
  structure: string;
}

export interface ShortAnswerRow {
  question: string;
  answer: string;
}

export interface FillBlankItem {
  id: number;
  before: string;
  after: string;
  answer: 'Have' | 'Has';
}

export interface HaveHasMcqItem {
  id: number;
  question: string;
  options: Array<{
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
  }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface HaveAndHasA1DataContent {
  HAVE_HAS_VIDEO: { title: string; hindiTitle: string; duration: string; instructor: string; videoUrl: string; description: string; };
  INTRO_EXAMPLES: BilingualExample[];
  HAVE_SUBJECTS: HaveHasUsageRow[];
  HAVE_EXAMPLES: BilingualExample[];
  HAS_SUBJECTS: HaveHasUsageRow[];
  HAS_EXAMPLES: BilingualExample[];
  NEGATIVE_STRUCTURES: StructureRow[];
  NEGATIVE_EXAMPLES: BilingualExample[];
  INTERROGATIVE_STRUCTURES: StructureRow[];
  INTERROGATIVE_EXAMPLES: BilingualExample[];
  SHORT_ANSWERS: ShortAnswerRow[];
  FILL_IN_THE_BLANKS: FillBlankItem[];
  HAVE_HAS_MCQS: HaveHasMcqItem[];
}
