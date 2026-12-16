// Types only, copied from apps/web/src/features/student/describingPeoplePlacesData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface DescribingVisualCard {
  id: string;
  word: string;
  hindiMeaning: string;
  sentence: string;
  sentenceHindi: string;
  imageUrl: string;
  alt: string;
  category: 'appearance' | 'place';
}

export interface VocabWord {
  english: string;
  hindi: string;
  category: 'appearance' | 'personality' | 'behaviour' | 'place';
  exampleEn?: string;
  exampleHi?: string;
}

export interface DescribingParagraph {
  id: string;
  title: string;
  hindiTitle: string;
  icon: string;
  textEn: string;
  textHi: string;
}

export interface SentenceStructureRule {
  structure: string;
  example: string;
  hindi: string;
  note?: string;
}

export interface DescribingMCQQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface DescribingPeoplePlacesDataContent {
  DESCRIBING_PEOPLE_PLACES_DATA: { header: { level: string; unitName: string; displayName: string; badge: string; }; learningObjectives: string; video: { id: string; title: string; filename: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; definition: { title: string; english: string; hindi: string; examples: { en: string; hi: string; }[]; adjectiveNoteEn: string; adjectiveNoteHi: string; adjectiveExamples: string[]; }; people: { title: string; subtitle: string; dimensions: { id: string; nameEn: string; nameHi: string; desc: string; }[]; appearanceCards: DescribingVisualCard[]; appearanceVocab: VocabWord[]; personalityVocab: VocabWord[]; personalityExamples: { en: string; hi: string; }[]; behaviourVocab: VocabWord[]; behaviourExamples: { en: string; hi: string; }[]; }; places: { title: string; subtitle: string; dimensions: { id: string; nameEn: string; nameHi: string; }[]; placeCards: DescribingVisualCard[]; placeVocab: VocabWord[]; paragraphs: DescribingParagraph[]; }; sentenceStructures: { title: string; subtitle: string; rules: SentenceStructureRule[]; rememberBox: { word: string; hindi: string; }[]; }; practiceWriting: { title: string; subtitle: string; placeholder: string; prompts: string[]; }; quiz: { title: string; subtitle: string; totalQuestions: number; totalMarks: number; passingScore: number; questions: DescribingMCQQuestion[]; }; };
}
