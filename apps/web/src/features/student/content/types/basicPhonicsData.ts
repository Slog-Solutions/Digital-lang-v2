// Types only, copied from apps/web/src/features/student/basicPhonicsData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface LetterSoundItem {
  letter: string;
  sound: string;
  example: string;
  hindiMeaning: string;
}

export interface BlendingExampleItem {
  word: string;
  hindiMeaning: string;
  parts: { letter: string; sound: string }[];
  blendingFormula: string;
}

export interface ThreeLetterWordItem {
  word: string;
  soundCombination: string;
  hindiMeaning: string;
}

export interface ShortVowelSoundItem {
  vowel: string;
  sound: string;
  example: string;
  hindiMeaning: string;
  rememberPhrase: string;
}

export interface SoundPositionItem {
  word: string;
  letter: string;
  sound: string;
  hindiMeaning: string;
}

export interface PhonicsQuizQuestion {
  id: number;
  section: string;
  question: string;
  hindiQuestion: string;
  word?: string;
  options: string[];
  correct: string;
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface BasicPhonicsDataContent {
  BASIC_PHONICS_MASTERCLASS_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  BASIC_LETTER_SOUNDS: LetterSoundItem[];
  BLENDING_EXAMPLES: BlendingExampleItem[];
  THREE_LETTER_WORDS: ThreeLetterWordItem[];
  SHORT_VOWEL_SOUNDS: ShortVowelSoundItem[];
  BEGINNING_SOUNDS_DATA: SoundPositionItem[];
  ENDING_SOUNDS_DATA: SoundPositionItem[];
  PHONICS_PRACTICE_QUESTIONS: PhonicsQuizQuestion[];
}
