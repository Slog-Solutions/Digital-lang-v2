// Types only, copied from apps/web/src/features/student/intonationC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface VideoMasterclass {
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface IntonationPattern {
  id: string;
  symbol: string;
  nameEn: string;
  nameHi: string;
  pitchMovement: string;
  pitchFrequencies: number[]; // For Web Audio tone glide demo: start, mid, end
  descriptionEn: string;
  descriptionHi: string;
  usedIn: {
    en: string;
    hi: string;
  }[];
  examples: {
    id: number;
    en: string;
    hi: string;
    category: string;
  }[];
  practiceSentences: {
    en: string;
    hi: string;
  }[];
}

export interface SentenceTypeRule {
  id: number;
  sentenceType: string;
  hindiType: string;
  example: string;
  intonation: string;
  symbol: string;
  notes: string;
}

export interface DualIntonationComparison {
  id: number;
  sentence: string;
  hindiTranslation: string;
  variants: {
    pattern: string;
    symbol: string;
    explanationEn: string;
    explanationHi: string;
    feeling: string;
  }[];
}

export interface ConversationTurn {
  speaker: string;
  role: string;
  english: string;
  hindi: string;
  intonation: string;
  symbol: string;
}

export interface DailyConversation {
  id: string;
  title: string;
  hindiTitle: string;
  context: string;
  turns: ConversationTurn[];
}

export interface CommonMistake {
  id: number;
  wrongPractice: string;
  betterPractice: string;
  hindiExplanation: string;
  impact: string;
}

export interface Exercise1Item {
  id: number;
  sentence: string;
  hindi: string;
  correctType: 'Rising' | 'Falling';
  explanation: string;
}

export interface QuizQuestionItem {
  id: number;
  questionEn: string;
  questionHi: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface IntonationC1DataContent {
  INTONATION_C1_DATA: { header: { title: string; hindiTitle: string; level: string; overviewEnglish: string; overviewHindi: string; }; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; whatIsIntonation: { definitionEn: string; definitionHi: string; simpleExample: { sentence: string; cases: { pattern: string; feelingEn: string; feelingHi: string; }[]; goldenRuleEn: string; goldenRuleHi: string; }; }; importanceList: { id: number; titleEn: string; titleHi: string; descEn: string; descHi: string; }[]; intonationPatterns: IntonationPattern[]; sentenceRules: SentenceTypeRule[]; ruleDisclaimerEn: string; ruleDisclaimerHi: string; sameSentenceComparisons: DualIntonationComparison[]; dailyConversations: DailyConversation[]; commonMistakes: CommonMistake[]; practiceExercises: { exercise1: Exercise1Item[]; readAloudBank: { falling: string[]; rising: string[]; riseFall: string[]; fallRise: string[]; }; changeTheFeeling: { id: number; sentence: string; way1: string; way2: string; }[]; }; quizQuestions: QuizQuestionItem[]; };
}
