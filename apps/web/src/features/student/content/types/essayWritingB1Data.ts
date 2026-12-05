// Types only, copied from apps/web/src/features/student/essayWritingB1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface EssayRule {
  id: number;
  ruleEnglish: string;
  ruleHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface LinkingPhrase {
  phrase: string;
  hindiMeaning: string;
  usageCategory: 'beginning' | 'addition' | 'contrast' | 'cause_effect' | 'opinion' | 'conclusion';
}

export interface ModelEssay {
  id: string;
  titleEnglish: string;
  titleHindi: string;
  level: 'Easy Level / आसान स्तर' | 'Medium Level / मध्यम स्तर' | 'Advanced Level / उन्नत स्तर';
  wordCount: number;
  introductionEnglish: string;
  introductionHindi: string;
  bodyEnglish: string;
  bodyHindi: string;
  conclusionEnglish: string;
  conclusionHindi: string;
}

export interface CommonMistake {
  id: number;
  incorrect: string;
  correct: string;
  hindiMeaning: string;
  explanation: string;
}

export interface PracticeTaskTier {
  tierName: string;
  tierHindi: string;
  wordCountRange: string;
  topics: {
    id: number;
    titleEnglish: string;
    titleHindi: string;
  }[];
}

export interface EssayEvaluationResult {
  totalScore: number; // max 30
  percentage: number;
  // The lesson screen sets 'Not an Essay (Needs Practice)' when the text is not an essay.
  grade: 'Outstanding (A+)' | 'Proficient (A)' | 'Good Effort (B)' | 'Needs Development (C)' | 'Not an Essay (Needs Practice)';
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  targetMet: boolean;
  scores: {
    wordCountScore: number; // max 6
    structureScore: number; // max 8
    vocabularyScore: number; // max 8
    grammarScore: number; // max 8
  };
  strengths: string[];
  suggestions: string[];
  detectedLinkingWords: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface EssayWritingB1DataContent {
  ESSAY_WRITING_B1_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; definition: { titleEnglish: string; titleHindi: string; explanationEnglish: string; explanationHindi: string; example: { topicEnglish: string; topicHindi: string; sentences: { en: string; hi: string; }[]; closingNoteEnglish: string; closingNoteHindi: string; }; }; structure: { titleEnglish: string; titleHindi: string; overviewEnglish: string; overviewHindi: string; parts: { partNumber: number; nameEnglish: string; nameHindi: string; summaryEnglish: string; summaryHindi: string; explanationEnglish: string; explanationHindi: string; sampleTopic: string; sampleTextEnglish: string; sampleTextHindi: string; }[]; }; rules: EssayRule[]; linkingPhrases: LinkingPhrase[]; linkingWordsExample: { withoutLinking: { sentencesEnglish: string[]; sentencesHindi: string[]; }; withLinking: { english: string; hindi: string; }; }; modelEssays: ModelEssay[]; commonMistakes: CommonMistake[]; reminders: string[]; practiceTiers: PracticeTaskTier[]; testSpec: { titleEnglish: string; titleHindi: string; subtitleEnglish: string; subtitleHindi: string; maxMarks: number; timeLimitMinutes: number; topicEnglish: string; topicHindi: string; targetWordCountMin: number; targetWordCountMax: number; instructions: string[]; }; };
}
