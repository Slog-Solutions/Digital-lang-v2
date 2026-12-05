// Types only, copied from apps/web/src/features/student/formalWritingB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface FormalVsInformalPair {
  id: number;
  formal: string;
  informal: string;
}

export interface ContractionPair {
  informal: string;
  formal: string;
}

export interface SlangPair {
  informal: string;
  formal: string;
}

export interface FormalWritingTypeSample {
  id: string;
  typeNumber: string;
  titleEnglish: string;
  titleHindi: string;
  purposeEnglish: string;
  purposeHindi: string;
  structure?: string[];
  sampleTitle: string;
  sampleEnglish: string;
  sampleHindi: string;
  keyTakeaways: string[];
}

export interface FormalPhraseItem {
  id: number;
  phrase: string;
  hindi: string;
  context: string;
}

export interface WritingPracticeTask {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  taskPromptEnglish: string;
  taskPromptHindi: string;
  suggestedWordCount: string;
  placeholderText: string;
  modelAnswer: string;
  modelAnswerHindi: string;
  checklist: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface FormalWritingB2DataContent {
  FORMAL_WRITING_B2_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; explanation: { english: string; hindi: string; examples: { id: number; english: string; hindi: string; }[]; }; formalVsInformal: FormalVsInformalPair[]; rememberNotes: { term: string; definition: string; }[]; rules: { rule1: { titleEnglish: string; titleHindi: string; incorrect: string; correct: string; hindiCorrect: string; }; rule2: { titleEnglish: string; titleHindi: string; contractions: ContractionPair[]; }; rule3: { titleEnglish: string; titleHindi: string; slangList: SlangPair[]; }; rule4: { titleEnglish: string; titleHindi: string; incorrect: string; correct: string; hindiCorrect: string; }; rule5: { titleEnglish: string; titleHindi: string; guidance: string; incorrect: string; correct: string; hindiCorrect: string; }; }; writingTypes: FormalWritingTypeSample[]; phrases: FormalPhraseItem[]; practiceTasks: WritingPracticeTask[]; };
}
