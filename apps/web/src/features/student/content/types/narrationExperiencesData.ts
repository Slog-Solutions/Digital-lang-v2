// Types only, copied from apps/web/src/features/student/narrationExperiencesData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface NarrationStructurePart {
  partNumber: number;
  name: string;
  hindiName: string;
  roleEnglish: string;
  roleHindi: string;
  exampleEnglish: string;
  colorClass: string;
}

export interface NarrationTenseRule {
  id: number;
  tense: string;
  whenToUse: string;
  example: string;
  hindiExplanation: string;
}

export interface NarrationVocabularyWord {
  english: string;
  hindi: string;
  category: 'transition' | 'emotion' | 'reflection' | 'time';
}

export interface ModelNarration {
  id: string;
  exampleNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  badgeColor: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
  approxWords: number;
}

export interface SpeakingTopic {
  id: string;
  number: number;
  titleEnglish: string;
  titleHindi: string;
}

export interface SequencingEvent {
  id: string;
  text: string;
  correctOrderIndex: number; // 0-based
}

export interface NarrationQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface NarrationExperiencesDataContent {
  NARRATION_EXPERIENCES_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; section1NarrationDef: { headingEnglish: string; headingHindi: string; english: string; hindi: string; example: { titleEnglish: string; titleHindi: string; englishText: string; hindiText: string; }; }; section2ExperiencesDef: { headingEnglish: string; headingHindi: string; english: string; hindi: string; examples: { english: string; hindi: string; }[]; }; section3Structure: { headingEnglish: string; headingHindi: string; summaryEnglish: string; summaryHindi: string; parts: NarrationStructurePart[]; }; section4Tenses: { headingEnglish: string; headingHindi: string; summaryHindi: string; importantRuleEnglish: string; importantRuleHindi: string; tenses: NarrationTenseRule[]; }; section5Vocabulary: { headingEnglish: string; headingHindi: string; summaryHindi: string; words: NarrationVocabularyWord[]; }; section6Examples: ModelNarration[]; section7SpeakingPractice: { headingEnglish: string; headingHindi: string; summaryHindi: string; instructions: string[]; instructionsHindi: string[]; topics: SpeakingTopic[]; }; section8Tasks: { task1CompleteStory: { titleEnglish: string; titleHindi: string; difficulty: string; topic: string; templateLeading: string; blanks: { id: string; label: string; hint: string; }[]; sampleCompleted: string; }; task2Arranging: { titleEnglish: string; titleHindi: string; difficulty: string; instructionHindi: string; events: SequencingEvent[]; }; task3WriteExperience: { titleEnglish: string; titleHindi: string; difficulty: string; wordRange: string; topics: string[]; }; task4Situational: { titleEnglish: string; titleHindi: string; difficulty: string; scenarios: { id: string; prompt: string; }[]; }; }; section9Quiz: { title: string; subtitle: string; totalQuestions: number; passingScore: number; questions: NarrationQuizQuestion[]; }; };
}
