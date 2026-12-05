// Types only, copied from apps/web/src/features/student/presentationB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface PresentationPurpose {
  id: number;
  english: string;
  hindi: string;
}

export interface UsefulPhrase {
  id: number;
  english: string;
  hindi: string;
}

export interface PresentationSkillItem {
  id: number;
  skillName: string;
  englishExplanation: string;
  hindiMeaning: string;
}

export interface DoDontItem {
  id: number;
  doTextEnglish: string;
  doTextHindi: string;
  dontTextEnglish: string;
  dontTextHindi: string;
}

export interface PresentationSampleSection {
  partName: 'Introduction' | 'Main Body' | 'Conclusion';
  partNameHindi: 'परिचय' | 'मुख्य भाग' | 'निष्कर्ष';
  sentences: { en: string; hi: string }[];
}

export interface PresentationQuizMCQ {
  id: number;
  questionNumber: number;
  sentencePrompt: string;
  options: { key: 'A' | 'B' | 'C'; text: string }[];
  correctKey: 'A' | 'B' | 'C';
  explanation: string;
}

export interface ArrangeSentenceItem {
  id: number;
  text: string;
  correctOrder: number;
  labelHindi: string;
}

export interface TranslationPracticeItem {
  id: number;
  hindi: string;
  englishModel: string;
  usefulTip: string;
}

export interface PresentationTopicOption {
  id: number;
  level: 'Easy' | 'Medium' | 'Advanced';
  titleEnglish: string;
  titleHindi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface PresentationB2DataContent {
  PRESENTATION_B2_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; definition: { english: string; hindi: string; examples: { english: string; hindi: string; }[]; }; purposes: PresentationPurpose[]; structure: { overviewEnglish: string; overviewHindi: string; intro: { nameEnglish: string; nameHindi: string; instructionsEnglish: string; instructionsHindi: string; phrases: { id: number; english: string; hindi: string; }[]; }; body: { nameEnglish: string; nameHindi: string; instructionsEnglish: string; instructionsHindi: string; phrases: { id: number; english: string; hindi: string; }[]; }; conclusion: { nameEnglish: string; nameHindi: string; instructionsEnglish: string; instructionsHindi: string; phrases: { id: number; english: string; hindi: string; }[]; }; }; skills: PresentationSkillItem[]; dosAndDonts: DoDontItem[]; handlingQuestions: { noteEnglish: string; noteHindi: string; phrases: { id: number; english: string; hindi: string; }[]; }; samplePresentation: { topicEnglish: string; topicHindi: string; sections: PresentationSampleSection[]; }; exercise1MCQs: PresentationQuizMCQ[]; exercise2Sentences: ArrangeSentenceItem[]; exercise3Translations: TranslationPracticeItem[]; exercise4Topics: PresentationTopicOption[]; };
}
