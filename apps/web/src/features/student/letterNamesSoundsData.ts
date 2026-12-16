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

export const LETTER_SOUNDS_MASTERCLASS_VIDEO = {
  id: 'a1_u01_letter_names_sounds_video',
  title: 'Letter Names and Letter Sounds Masterclass Video',
  hindiTitle: 'अक्षरों के नाम और उनकी आवाज़ (Phonics & Pronunciation) मास्टरक्लास',
  description:
    'Learn the crucial distinction between what a letter is called (Letter Name) and the sound it makes inside words (Letter Sound). Master phonics for reading fluency.',
  duration: '16:45 min',
  primarySrc: '/videos/letter_names_and_sounds.mp4',
  secondarySrc: '/videos/phonics_sounds_masterclass.mp4',
  fallbackSrc: '/videos/a1_u01_sounds.mp4',
};

// 26-Letter Complete Comparison Table (Section 3)
export const LETTER_NAMES_AND_SOUNDS_DATA: LetterSoundRow[] = [
  { letter: 'A', name: 'ए', sound: '/ऐ/', word: 'Apple', hindiMeaning: 'सेब', phoneticIpa: '/æ/' },
  { letter: 'B', name: 'बी', sound: '/ब्/', word: 'Ball', hindiMeaning: 'गेंद', phoneticIpa: '/b/' },
  { letter: 'C', name: 'सी', sound: '/क्/', word: 'Cat', hindiMeaning: 'बिल्ली', phoneticIpa: '/k/' },
  { letter: 'D', name: 'डी', sound: '/ड्/', word: 'Dog', hindiMeaning: 'कुत्ता', phoneticIpa: '/d/' },
  { letter: 'E', name: 'ई', sound: '/ए/', word: 'Egg', hindiMeaning: 'अंडा', phoneticIpa: '/ɛ/' },
  { letter: 'F', name: 'एफ', sound: '/फ्/', word: 'Fish', hindiMeaning: 'मछली', phoneticIpa: '/f/' },
  { letter: 'G', name: 'जी', sound: '/ग्/', word: 'Goat', hindiMeaning: 'बकरी', phoneticIpa: '/ɡ/' },
  { letter: 'H', name: 'एच', sound: '/ह्/', word: 'Hat', hindiMeaning: 'टोपी', phoneticIpa: '/h/' },
  { letter: 'I', name: 'आई', sound: '/इ/', word: 'Ink', hindiMeaning: 'स्याही', phoneticIpa: '/ɪ/' },
  { letter: 'J', name: 'जे', sound: '/ज्/', word: 'Jug', hindiMeaning: 'जग', phoneticIpa: '/dʒ/' },
  { letter: 'K', name: 'के', sound: '/क्/', word: 'Kite', hindiMeaning: 'पतंग', phoneticIpa: '/k/' },
  { letter: 'L', name: 'एल', sound: '/ल्/', word: 'Lion', hindiMeaning: 'शेर', phoneticIpa: '/l/' },
  { letter: 'M', name: 'एम', sound: '/म्/', word: 'Mango', hindiMeaning: 'आम', phoneticIpa: '/m/' },
  { letter: 'N', name: 'एन', sound: '/न्/', word: 'Nest', hindiMeaning: 'घोंसला', phoneticIpa: '/n/' },
  { letter: 'O', name: 'ओ', sound: '/ऑ/', word: 'Orange', hindiMeaning: 'संतरा', phoneticIpa: '/ɒ/' },
  { letter: 'P', name: 'पी', sound: '/प्/', word: 'Pen', hindiMeaning: 'कलम', phoneticIpa: '/p/' },
  { letter: 'Q', name: 'क्यू', sound: '/क्व्/', word: 'Queen', hindiMeaning: 'रानी', phoneticIpa: '/kw/' },
  { letter: 'R', name: 'आर', sound: '/र्/', word: 'Rat', hindiMeaning: 'चूहा', phoneticIpa: '/r/' },
  { letter: 'S', name: 'एस', sound: '/स्/', word: 'Sun', hindiMeaning: 'सूरज', phoneticIpa: '/s/' },
  { letter: 'T', name: 'टी', sound: '/ट्/', word: 'Top', hindiMeaning: 'लट्टू', phoneticIpa: '/t/' },
  { letter: 'U', name: 'यू', sound: '/अ/', word: 'Umbrella', hindiMeaning: 'छाता', phoneticIpa: '/ʌ/' },
  { letter: 'V', name: 'वी', sound: '/व्/', word: 'Van', hindiMeaning: 'वैन', phoneticIpa: '/v/' },
  { letter: 'W', name: 'डब्ल्यू', sound: '/व्/', word: 'Watch', hindiMeaning: 'घड़ी', phoneticIpa: '/w/' },
  { letter: 'X', name: 'एक्स', sound: '/क्स/', word: 'Box', hindiMeaning: 'डिब्बा', phoneticIpa: '/ks/' },
  { letter: 'Y', name: 'वाई', sound: '/य्/', word: 'Yes', hindiMeaning: 'हाँ', phoneticIpa: '/j/' },
  { letter: 'Z', name: 'ज़ेड', sound: '/ज़्/', word: 'Zebra', hindiMeaning: 'ज़ेबरा', phoneticIpa: '/z/' },
];

// Section 5: One Letter Can Make Different Sounds
export const MULTI_SOUND_DATA: MultiSoundItem[] = [
  { letter: 'A', word: 'Apple', hindiMeaning: 'सेब', sound: '/ऐ/', soundExplanation: 'Short vowel sound /æ/' },
  { letter: 'A', word: 'Cake', hindiMeaning: 'केक', sound: '/एइ/', soundExplanation: 'Long vowel sound /eɪ/' },
  { letter: 'C', word: 'Cat', hindiMeaning: 'बिल्ली', sound: '/क्/', soundExplanation: 'Hard C sound /k/' },
  { letter: 'C', word: 'City', hindiMeaning: 'शहर', sound: '/स्/', soundExplanation: 'Soft C sound /s/ before -i-' },
  { letter: 'G', word: 'Goat', hindiMeaning: 'बकरी', sound: '/ग्/', soundExplanation: 'Hard G sound /ɡ/' },
  { letter: 'G', word: 'Giant', hindiMeaning: 'विशालकाय', sound: '/ज्/', soundExplanation: 'Soft G sound /dʒ/ before -i-' },
  { letter: 'S', word: 'Sun', hindiMeaning: 'सूरज', sound: '/स्/', soundExplanation: 'Voiceless /s/ sound' },
  { letter: 'S', word: 'Rose', hindiMeaning: 'गुलाब', sound: '/ज़्/', soundExplanation: 'Voiced /z/ sound between vowels' },
];

// Section 6: Practice Read Aloud Items
export const PRACTICE_SOUND_ITEMS: PracticeSoundItem[] = [
  { letter: 'B', name: 'बी', sound: '/ब्/', word: 'Ball', hindiMeaning: 'गेंद' },
  { letter: 'D', name: 'डी', sound: '/ड्/', word: 'Dog', hindiMeaning: 'कुत्ता' },
  { letter: 'F', name: 'एफ', sound: '/फ्/', word: 'Fish', hindiMeaning: 'मछली' },
  { letter: 'M', name: 'एम', sound: '/म्/', word: 'Mango', hindiMeaning: 'आम' },
  { letter: 'P', name: 'पी', sound: '/प्/', word: 'Pen', hindiMeaning: 'कलम' },
  { letter: 'S', name: 'एस', sound: '/स्/', word: 'Sun', hindiMeaning: 'सूरज' },
  { letter: 'T', name: 'टी', sound: '/ट्/', word: 'Tiger', hindiMeaning: 'बाघ' },
];

