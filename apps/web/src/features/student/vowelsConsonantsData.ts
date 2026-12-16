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

export const VOWELS_CONSONANTS_MASTERCLASS_VIDEO = {
  id: 'a1_u01_vowels_consonants_video',
  title: 'Vowels and Consonants Masterclass Video',
  hindiTitle: 'स्वर और व्यंजन (Vowels & Consonants) मास्टरक्लास',
  description:
    'Understand the fundamental building blocks of English: the 5 vowels (A, E, I, O, U) and 21 consonants. Learn how mouth shape, airflow, and phonetic rules create every word in English.',
  duration: '15:10 min',
  primarySrc: '/videos/vowels_and_consonants.mp4',
  secondarySrc: '/videos/vowels_consonants_masterclass.mp4',
  fallbackSrc: '/videos/a1_u01_vowels.mp4',
};

export const FIVE_VOWELS = ['A', 'E', 'I', 'O', 'U'];

export const TWENTY_ONE_CONSONANTS = [
  'B', 'C', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N',
  'P', 'Q', 'R', 'S', 'T', 'V', 'W', 'X', 'Y', 'Z',
];

export const VOWEL_BASIC_EXAMPLES: VowelExampleItem[] = [
  { vowel: 'A', word: 'Apple', hindiMeaning: 'सेब' },
  { vowel: 'E', word: 'Egg', hindiMeaning: 'अंडा' },
  { vowel: 'I', word: 'Ink', hindiMeaning: 'स्याही' },
  { vowel: 'O', word: 'Orange', hindiMeaning: 'संतरा' },
  { vowel: 'U', word: 'Umbrella', hindiMeaning: 'छाता' },
];

export const VOWEL_SOUNDS_TABLE: VowelSoundItem[] = [
  { letter: 'A', word: 'Apple', sound: '/æ/', hindiMeaning: 'सेब', type: 'Short Vowel' },
  { letter: 'A', word: 'Cake', sound: '/eɪ/', hindiMeaning: 'केक', type: 'Long Vowel' },
  { letter: 'E', word: 'Egg', sound: '/e/', hindiMeaning: 'अंडा', type: 'Short Vowel' },
  { letter: 'E', word: 'Me', sound: '/iː/', hindiMeaning: 'मैं', type: 'Long Vowel' },
  { letter: 'I', word: 'Ink', sound: '/ɪ/', hindiMeaning: 'स्याही', type: 'Short Vowel' },
  { letter: 'I', word: 'Ice', sound: '/aɪ/', hindiMeaning: 'बर्फ', type: 'Long Vowel' },
  { letter: 'O', word: 'Orange', sound: '/ɒ/', hindiMeaning: 'संतरा', type: 'Short Vowel' },
  { letter: 'O', word: 'Home', sound: '/əʊ/', hindiMeaning: 'घर', type: 'Long Vowel' },
  { letter: 'U', word: 'Umbrella', sound: '/ʌ/', hindiMeaning: 'छाता', type: 'Short Vowel' },
  { letter: 'U', word: 'Use', sound: '/juː/', hindiMeaning: 'उपयोग करना', type: 'Long Vowel' },
];

export const CONSONANT_EXAMPLES: ConsonantExampleItem[] = [
  { consonant: 'B', word: 'Ball', hindiMeaning: 'गेंद' },
  { consonant: 'C', word: 'Cat', hindiMeaning: 'बिल्ली' },
  { consonant: 'D', word: 'Dog', hindiMeaning: 'कुत्ता' },
  { consonant: 'F', word: 'Fish', hindiMeaning: 'मछली' },
  { consonant: 'G', word: 'Goat', hindiMeaning: 'बकरी' },
  { consonant: 'H', word: 'Hat', hindiMeaning: 'टोपी' },
  { consonant: 'K', word: 'Kite', hindiMeaning: 'पतंग' },
  { consonant: 'M', word: 'Mango', hindiMeaning: 'आम' },
  { consonant: 'P', word: 'Pen', hindiMeaning: 'कलम' },
  { consonant: 'S', word: 'Sun', hindiMeaning: 'सूरज' },
  { consonant: 'T', word: 'Tiger', hindiMeaning: 'बाघ' },
];

export const WORD_BREAKDOWN_EXAMPLES = [
  {
    word: 'CAT',
    hindiMeaning: 'बिल्ली',
    letters: [
      { char: 'C', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
      { char: 'A', type: 'Vowel', hindiType: 'स्वर', isVowel: true },
      { char: 'T', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
    ],
  },
  {
    word: 'DOG',
    hindiMeaning: 'कुत्ता',
    letters: [
      { char: 'D', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
      { char: 'O', type: 'Vowel', hindiType: 'स्वर', isVowel: true },
      { char: 'G', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
    ],
  },
  {
    word: 'PEN',
    hindiMeaning: 'कलम',
    letters: [
      { char: 'P', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
      { char: 'E', type: 'Vowel', hindiType: 'स्वर', isVowel: true },
      { char: 'N', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
    ],
  },
  {
    word: 'SUN',
    hindiMeaning: 'सूरज',
    letters: [
      { char: 'S', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
      { char: 'U', type: 'Vowel', hindiType: 'स्वर', isVowel: true },
      { char: 'N', type: 'Consonant', hindiType: 'व्यंजन', isVowel: false },
    ],
  },
];

