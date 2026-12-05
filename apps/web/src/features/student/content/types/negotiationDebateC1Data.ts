// Types only, copied from apps/web/src/features/student/negotiationDebateC1Data.ts.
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

export interface NegotiationType {
  id: number;
  title: string;
  hindiTitle: string;
  englishExplanation: string;
  hindiExplanation: string;
  dialogue: {
    speaker1: string;
    speaker1Role: string;
    speaker1En: string;
    speaker1Hi: string;
    speaker2: string;
    speaker2Role: string;
    speaker2En: string;
    speaker2Hi: string;
  };
}

export interface NegotiationStep {
  stepNumber: number;
  title: string;
  hindiTitle: string;
  englishExplanation: string;
  hindiExplanation: string;
  exampleEn: string;
  exampleHi: string;
}

export interface NegotiationSkill {
  id: number;
  skill: string;
  englishExplanation: string;
  hindiMeaning: string;
  keyBehavior: string;
}

export interface PhraseCategory {
  categoryKey: 'starting' | 'making_offer' | 'disagreeing' | 'reaching_agreement' | 'ending';
  title: string;
  hindiTitle: string;
  phrases: {
    id: number;
    english: string;
    hindi: string;
  }[];
}

export interface NegotiationCaseStudy {
  id: string;
  title: string;
  hindiTitle: string;
  situationEn: string;
  situationHi: string;
  dialogue: {
    speaker: string;
    role: string;
    english: string;
    hindi: string;
  }[];
}

export interface RolePlayScenario {
  id: number;
  situation: string;
  hindiSituation: string;
  student1: string;
  student1Hindi: string;
  student2: string;
  student2Hindi: string;
  contextHint: string;
}

export interface WritingTaskItem {
  id: number;
  title: string;
  hindiTitle: string;
  instructionEn: string;
  instructionHi: string;
  targetExchanges: string;
  starterHint: string;
}

export interface SituationQuestionItem {
  id: number;
  questionEn: string;
  questionHi: string;
  modelAnswerEn: string;
  modelAnswerHi: string;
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
export interface NegotiationDebateC1DataContent {
  NEGOTIATION_DEBATE_C1_DATA: { header: { title: string; hindiTitle: string; level: string; overviewEnglish: string; overviewHindi: string; }; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; whatIsNegotiation: { definitionEn: string; definitionHi: string; simpleExamples: { id: number; en: string; hi: string; category: string; }[]; }; importanceList: { id: number; titleEn: string; titleHi: string; descEn: string; descHi: string; }[]; negotiationTypes: NegotiationType[]; negotiationSteps: NegotiationStep[]; negotiationSkills: NegotiationSkill[]; usefulPhrases: PhraseCategory[]; caseStudies: NegotiationCaseStudy[]; negotiationTips: { id: number; tipEn: string; tipHi: string; }[]; practiceTasks: { rolePlayScenarios: RolePlayScenario[]; conversationWritingTasks: WritingTaskItem[]; situationQuestions: SituationQuestionItem[]; }; quizQuestions: QuizQuestionItem[]; };
}
