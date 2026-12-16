// Types only, copied from apps/web/src/features/student/shoppingTravelData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ShoppingTravelVocabWord {
  english: string;
  hindi: string;
  category: 'shopping' | 'travel';
}

export interface BilingualSentence {
  english: string;
  hindi: string;
  situation?: string;
}

export interface ConversationTurn {
  id: string;
  speaker: string;
  speakerRole: 'shopkeeper' | 'customer' | 'clerk' | 'passenger';
  speakerHindi: string;
  avatarUrl: string;
  englishText: string;
  hindiText: string;
}

export interface TransportCard {
  id: string;
  nameEn: string;
  nameHi: string;
  sentenceEn: string;
  sentenceHi: string;
  imageUrl: string;
  alt: string;
}

export interface ComparisonItem {
  shopping: {
    en: string;
    hi?: string;
  };
  travel: {
    en: string;
    hi?: string;
  };
}

export interface ShoppingTravelMCQQuestion {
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

export interface SpeakingActivityPrompt {
  id: string;
  title: string;
  roleA: string;
  roleB: string;
  situation: string;
  timeLimitSec: number;
  samplePhrasesA: string[];
  samplePhrasesB: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ShoppingTravelDataContent {
  SHOPPING_TRAVEL_DATA: { header: { level: string; unitName: string; displayName: string; badge: string; }; learningObjectives: string; video: { id: string; title: string; filename: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; part1Shopping: { title: string; definition: { title: string; english: string; hindi: string; examples: { english: string; hindi: string; }[]; }; vocabulary: ShoppingTravelVocabWord[]; usefulSentences: { askingForSomething: BilingualSentence[]; askingAboutPrice: BilingualSentence[]; duringPayment: BilingualSentence[]; returningOrExchanging: BilingualSentence[]; }; conversation: { title: string; situation: string; turns: ConversationTurn[]; }; dailySituations: { grocery: BilingualSentence[]; shoes: BilingualSentence[]; mall: BilingualSentence[]; }; }; part2Travel: { title: string; definition: { title: string; english: string; hindi: string; examples: { english: string; hindi: string; }[]; }; typesOfTransport: TransportCard[]; vocabulary: ShoppingTravelVocabWord[]; usefulSentences: { directions: BilingualSentence[]; railway: BilingualSentence[]; airport: BilingualSentence[]; hotel: BilingualSentence[]; }; conversation: { title: string; situation: string; turns: ConversationTurn[]; }; dailySituations: { bus: BilingualSentence[]; whileTravelling: BilingualSentence[]; holiday: BilingualSentence[]; }; }; part3Difference: { title: string; subtitle: string; comparisons: ComparisonItem[]; }; part4Quiz: { title: string; subtitle: string; totalQuestions: number; totalMarks: number; passingScore: number; questions: ShoppingTravelMCQQuestion[]; }; part5SpeakingLab: { title: string; subtitle: string; activities: SpeakingActivityPrompt[]; extemporeTopics: string[]; }; };
}
