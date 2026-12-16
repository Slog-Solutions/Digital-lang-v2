// Types only, copied from apps/web/src/features/student/hollywoodReadingC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface HollywoodTFNGItem {
  id: number;
  statement: string;
  correctAnswer: 'True' | 'False' | 'Not Given';
  explanation: string;
}

export interface HollywoodMCQItem {
  id: number;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface HollywoodMatchItem {
  id: number;
  word: string;
  correctKey: 'A' | 'B' | 'C' | 'D' | 'E';
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface HollywoodReadingC1DataContent {
  HOLLYWOOD_READING_C1_DATA: { title: string; paragraphs: string[]; vocabularyGuide: { term: string; meaning: string; }[]; exercise1TFNG: HollywoodTFNGItem[]; exercise2MCQs: HollywoodMCQItem[]; exercise3MatchingOptions: ReadonlyArray<{ readonly key: string; readonly text: string }>; exercise3MatchingItems: HollywoodMatchItem[]; grammarPoints: { title: string; bullets: string[]; }[]; };
  LIMITS_TO_GROWTH_C1_DATA: { title: string; paragraphs: string[]; tfngQuestions: HollywoodTFNGItem[]; grammarSections: { title: string; bullets: string[]; }[]; };
  GLOBAL_INTERNET_COLLAPSE_C1_DATA: { title: string; paragraphs: string[]; vocabularyGuide: { term: string; meaning: string; }[]; mcqs: HollywoodMCQItem[]; };
}
