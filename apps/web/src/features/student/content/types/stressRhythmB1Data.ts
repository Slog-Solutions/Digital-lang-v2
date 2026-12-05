// Types only, copied from apps/web/src/features/student/stressRhythmB1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface WordStressItem {
  id: number;
  word: string;
  stressPattern: string;
  stressedPart: string;
  hindiMeaning: string;
  audioKey?: string;
}

export interface SentenceStressExample {
  id: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  importantWords: { word: string; meaningHindi: string }[];
}

export interface ContentFunctionWordCategory {
  typeEnglish: string;
  typeHindi: string;
  examples: string;
  hindiMeaning: string;
}

export interface SentenceWordBreakdown {
  word: string;
  type: string;
  stress: 'More' | 'Less';
  hindiRole: string;
}

export interface RhythmRule {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
  exampleEnglish?: string;
  exampleHindi?: string;
}

export interface SentenceStressPracticeItem {
  id: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  stressedWords: string[];
}

export interface StressExerciseQuestion {
  id: number;
  questionNumber: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  options: string[];
  correctAnswer: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface StressRhythmData {
  unitId: string;
  title: string;
  hindiTitle: string;
  level: string;
  subtitle: string;
  video: {
    title: string;
    description: string;
    filename: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  wordStressExamples: WordStressItem[];
  practice1WordList: WordStressItem[];
  sentenceStressExamples: SentenceStressExample[];
  contentWords: ContentFunctionWordCategory[];
  functionWords: ContentFunctionWordCategory[];
  sentenceAnalysis: {
    sentenceEnglish: string;
    sentenceHindi: string;
    breakdown: SentenceWordBreakdown[];
  };
  rhythmExamples: {
    id: number;
    title: string;
    withoutRhythm: string;
    withoutRhythmHindi: string;
    withRhythm: string;
    withRhythmHindi: string;
    notes: { strong: string; weak: string };
  }[];
  stressVsRhythm: {
    stressAspect: string;
    rhythmAspect: string;
  }[];
  rhythmRules: RhythmRule[];
  sentencePracticeList: SentenceStressPracticeItem[];
  quizQuestions: StressExerciseQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface StressRhythmB1DataContent {
  STRESS_RHYTHM_B1_DATA: StressRhythmData;
}
