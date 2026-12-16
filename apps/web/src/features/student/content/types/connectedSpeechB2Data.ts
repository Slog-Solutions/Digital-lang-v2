// Types only, copied from apps/web/src/features/student/connectedSpeechB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ConnectedSpeechTypeItem {
  id: number;
  type: 'Linking' | 'Assimilation' | 'Elision' | 'Weak Forms' | 'Contractions';
  titleEnglish: string;
  titleHindi: string;
  definitionEnglish: string;
  definitionHindi: string;
  summary: string;
  badgeColor: string;
}

export interface LinkingItem {
  id: number;
  subType: 'ConsonantToVowel' | 'VowelToVowel' | 'SameConsonant';
  subTypeLabelEnglish: string;
  subTypeLabelHindi: string;
  words: string;
  naturalGuide: string;
  hindiMeaning: string;
  note?: string;
  noteHindi?: string;
}

export interface AssimilationItem {
  id: number;
  written: string;
  naturalGuide: string;
  hindiMeaning: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface ElisionItem {
  id: number;
  written: string;
  naturalGuide: string;
  droppedSound: string;
  hindiMeaning: string;
}

export interface WeakFormItem {
  id: number;
  word: string;
  strongForm: string;
  weakForm: string;
  hindiMeaning: string;
}

export interface WeakSentenceItem {
  id: number;
  written: string;
  naturalSpeech: string;
  hindiMeaning: string;
  weakNote?: string;
}

export interface ContractionItem {
  id: number;
  fullForm: string;
  contraction: string;
  hindiMeaning: string;
}

export interface DailyConversationItem {
  id: number;
  written: string;
  naturalGuide: string;
  hindiMeaning: string;
  note?: string;
}

export interface IdentifyExerciseItem {
  id: number;
  exampleText: string;
  correctType: 'Linking' | 'Assimilation' | 'Elision' | 'Weak Forms' | 'Contractions';
  explanation: string;
  explanationHindi: string;
}

export interface ReadAloudSentenceItem {
  id: number;
  english: string;
  hindi: string;
  slowGuide: string;
  naturalGuide: string;
  rhythmNote: string;
}

export interface ListeningExerciseItem {
  id: number;
  naturalAudioGuide: string;
  connectedWords: string;
  originalSentence: string;
  hindiMeaning: string;
  typeBadge: string;
}

export interface ConnectedSpeechMCQ {
  id: number;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  explanationHindi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ConnectedSpeechB2DataContent {
  CONNECTED_SPEECH_B2_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; explanation: { english: string; hindi: string; simpleExample: { separate: string; natural: string; naturalSound: string; hindi: string; cautionEnglish: string; cautionHindi: string; }; }; importancePoints: { id: number; english: string; hindi: string; icon: string; }[]; mainTypes: ConnectedSpeechTypeItem[]; linkingData: { definitionEnglish: string; definitionHindi: string; consonantToVowel: { titleEnglish: string; titleHindi: string; descriptionEnglish: string; descriptionHindi: string; items: LinkingItem[]; }; vowelToVowel: { titleEnglish: string; titleHindi: string; descriptionEnglish: string; descriptionHindi: string; noteEnglish: string; noteHindi: string; items: LinkingItem[]; }; sameConsonant: { titleEnglish: string; titleHindi: string; descriptionEnglish: string; descriptionHindi: string; items: LinkingItem[]; }; }; assimilationData: { definitionEnglish: string; definitionHindi: string; items: AssimilationItem[]; notesEnglish: string[]; notesHindi: string[]; }; elisionData: { definitionEnglish: string; definitionHindi: string; explanationEnglish: string; explanationHindi: string; cautionEnglish: string; cautionHindi: string; items: ElisionItem[]; }; weakFormsData: { definitionEnglish: string; definitionHindi: string; words: WeakFormItem[]; sentences: WeakSentenceItem[]; }; contractionsData: { definitionEnglish: string; definitionHindi: string; cautionEnglish: string; cautionHindi: string; items: ContractionItem[]; }; dailyConversations: { instructionEnglish: string; instructionHindi: string; footnoteEnglish: string; footnoteHindi: string; items: DailyConversationItem[]; }; exercises: { ex1: { titleEnglish: string; titleHindi: string; instructionEnglish: string; instructionHindi: string; options: readonly ['Linking', 'Assimilation', 'Elision', 'Weak Forms', 'Contractions']; items: IdentifyExerciseItem[]; }; ex2: { titleEnglish: string; titleHindi: string; instructionEnglish: string; instructionHindi: string; sentences: ReadAloudSentenceItem[]; }; ex3: { titleEnglish: string; titleHindi: string; teacherInstructionsEnglish: string[]; teacherInstructionsHindi: string[]; interactiveItems: ListeningExerciseItem[]; }; }; finalTest: { titleEnglish: string; titleHindi: string; subtitle: string; passingScore: number; totalQuestions: number; questions: ConnectedSpeechMCQ[]; }; };
}
