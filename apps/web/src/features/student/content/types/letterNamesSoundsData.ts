// Types only, copied from apps/web/src/features/student/letterNamesSoundsData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface LetterSoundRow {
  letter: string;
  name: string;
  sound: string;
  word: string;
  hindiMeaning: string;
  phoneticIpa: string;
}

export interface MultiSoundItem {
  letter: string;
  word: string;
  hindiMeaning: string;
  sound: string;
  soundExplanation: string;
}

export interface PracticeSoundItem {
  letter: string;
  name: string;
  sound: string;
  word: string;
  hindiMeaning: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface LetterNamesSoundsDataContent {
  LETTER_SOUNDS_MASTERCLASS_VIDEO: { id: string; title: string; hindiTitle: string; description: string; duration: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; };
  LETTER_NAMES_AND_SOUNDS_DATA: LetterSoundRow[];
  MULTI_SOUND_DATA: MultiSoundItem[];
  PRACTICE_SOUND_ITEMS: PracticeSoundItem[];
}
