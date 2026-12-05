// Types only, copied from apps/web/src/features/student/vowelsConsonantsData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface VowelExampleItem {
  vowel: string;
  word: string;
  hindiMeaning: string;
}

export interface VowelSoundItem {
  letter: string;
  word: string;
  sound: string;
  hindiMeaning: string;
  type: string;
}

export interface ConsonantExampleItem {
  consonant: string;
  word: string;
  hindiMeaning: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface VowelsConsonantsDataContent {
  VOWELS_CONSONANTS_MASTERCLASS_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  FIVE_VOWELS: string[];
  TWENTY_ONE_CONSONANTS: string[];
  VOWEL_BASIC_EXAMPLES: VowelExampleItem[];
  VOWEL_SOUNDS_TABLE: VowelSoundItem[];
  CONSONANT_EXAMPLES: ConsonantExampleItem[];
  WORD_BREAKDOWN_EXAMPLES: { word: string; hindiMeaning: string; letters: { char: string; type: string; hindiType: string; isVowel: boolean; }[]; }[];
}
