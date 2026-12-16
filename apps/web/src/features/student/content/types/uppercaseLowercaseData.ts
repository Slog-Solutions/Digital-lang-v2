// Types only, copied from apps/web/src/features/student/uppercaseLowercaseData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface AlphabetLetterItem {
  num: number;
  capital: string;
  small: string;
  pronunciation: string;
  word: string;
  hindiMeaning: string;
  phoneticSound: string;
  exampleSentence?: string;
  exampleSentenceHindi?: string;
}

export interface MasterclassVideoInfo {
  id: string;
  title: string;
  hindiTitle: string;
  description: string;
  duration: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface UppercaseLowercaseDataContent {
  UPPERCASE_LOWERCASE_MASTERCLASS_VIDEO: MasterclassVideoInfo;
  ALPHABET_DATA: AlphabetLetterItem[];
}
