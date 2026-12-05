// Types only, copied from apps/web/src/features/student/professionalCommC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface CommTypeItem {
  id: number;
  typeEnglish: string;
  typeHindi: string;
  definitionEnglish: string;
  definitionHindi: string;
  examples: { id: number; english: string; hindi: string }[];
  iconName: string;
  badgeColor: string;
}

export interface RuleItem {
  id: number;
  english: string;
  hindi: string;
  iconName: string;
}

export interface ContrastPair {
  id: number;
  unprofessional: string;
  professional: string;
  contextHindi: string;
}

export interface SentenceCategory {
  id: number;
  categoryEnglish: string;
  categoryHindi: string;
  sentences: { id: number; english: string; hindi: string }[];
}

export interface DialogueLine {
  id: number;
  speaker: string;
  role: 'Employee' | 'Manager' | 'Customer';
  english: string;
  hindi: string;
}

export interface ConversationScenario {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  situationEnglish: string;
  situationHindi: string;
  dialogue: DialogueLine[];
}

export interface SkillItem {
  id: number;
  nameEnglish: string;
  nameHindi: string;
  descEnglish: string;
  descHindi: string;
  iconName: string;
}

export interface FillBlankItem {
  id: number;
  sentenceBefore: string;
  sentenceAfter: string;
  correctAnswer: string;
  acceptableAnswers: string[];
  options: string[];
  hindiTranslation: string;
}

export interface ProfCommMCQ {
  id: number;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  explanationHindi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ProfessionalCommC1DataContent {
  PROFESSIONAL_COMM_C1_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; explanation: { english: string; hindi: string; examples: { id: number; english: string; hindi: string; }[]; }; types: CommTypeItem[]; rules: RuleItem[]; contrastPairs: ContrastPair[]; commonSentences: SentenceCategory[]; scenarios: ConversationScenario[]; skills: SkillItem[]; practiceExercise: { fillBlanks: FillBlankItem[]; mcqs: ProfCommMCQ[]; }; };
}
