// Types only, copied from apps/web/src/features/student/paragraphWritingData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ParagraphStructurePart {
  id: string;
  partNumber: number;
  name: string;
  hindiName: string;
  stage: string;
  roleEnglish: string;
  roleHindi: string;
  exampleEnglish: string;
  exampleHindi: string;
  colorClass: string;
}

export interface WritingRule {
  id: number;
  rule: string;
  englishExplanation: string;
  hindiExplanation: string;
}

export interface WritingStep {
  stepNumber: number;
  titleEnglish: string;
  titleHindi: string;
  descEnglish: string;
  descHindi: string;
  iconName: string;
}

export interface ConnectingWord {
  word: string;
  hindiMeaning: string;
  exampleSentence?: string;
  category: 'order' | 'addition' | 'cause' | 'contrast' | 'conclusion';
}

export interface ModelParagraph {
  id: string;
  exampleNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  badgeColor: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
  approxWords: number;
}

export interface WritingTaskTopic {
  id: string;
  number: number;
  titleEnglish: string;
  titleHindi: string;
  guidingQuestions: string[];
}

export interface WritingTaskTier {
  id: string;
  tierNumber: number;
  level: string;
  hindiLevel: string;
  targetWordRange: string;
  badgeColor: string;
  topics: WritingTaskTopic[];
}

export interface ParagraphEvaluationResult {
  totalScore: number; // out of 20
  wordCount: number;
  targetMet: boolean;
  scoreBreakdown: {
    wordCountScore: number; // max 5
    structureScore: number; // max 5
    connectingWordsScore: number; // max 4
    topicRelevanceScore: number; // max 3
    mechanicsScore: number; // max 3
  };
  detectedConnectingWords: string[];
  connectingWordsCount: number;
  sentenceCount: number;
  feedback: {
    strengths: string[];
    improvements: string[];
    hindiSummary: string;
  };
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  gradeLabel: string;
}

export interface ParagraphEvaluationOptions {
  topicTitle?: string;
  guidingQuestions?: string[];
  minWords?: number;
  maxWords?: number;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ParagraphWritingDataContent {
  PARAGRAPH_WRITING_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; section1Definition: { headingEnglish: string; headingHindi: string; english: string; hindi: string; example: { topicEnglish: string; topicHindi: string; englishText: string; hindiText: string; }; }; section2Structure: { headingEnglish: string; headingHindi: string; summaryEnglish: string; summaryHindi: string; parts: ParagraphStructurePart[]; }; section3Rules: { headingEnglish: string; headingHindi: string; rules: WritingRule[]; }; section4Steps: { headingEnglish: string; headingHindi: string; summaryEnglish: string; summaryHindi: string; steps: WritingStep[]; }; section5ConnectingWords: { headingEnglish: string; headingHindi: string; summaryEnglish: string; summaryHindi: string; words: ConnectingWord[]; example: { titleEnglish: string; titleHindi: string; englishText: string; hindiText: string; }; }; section6Examples: ModelParagraph[]; section7Tasks: WritingTaskTier[]; section8Test: { headingEnglish: string; headingHindi: string; badge: string; totalMarks: number; timeLimitMinutes: number; questionEnglish: string; questionHindi: string; instructions: string[]; instructionsHindi: string[]; minWords: number; maxWords: number; sampleModelAnswer: { title: string; paragraphText: string; breakdown: { intro: string; body: string; conclusion: string; connectorsUsed: string[]; }; }; }; };
}
