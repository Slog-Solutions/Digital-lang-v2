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

export const BASIC_PHONICS_MASTERCLASS_VIDEO = {
  id: 'a1_u01_basic_phonics_video',
  title: 'Basic Phonics Masterclass Video',
  hindiTitle: 'बेसिक फोनिक्स (अक्षरों की आवाज़ें और ब्लेंडिंग) मास्टरक्लास',
  description:
    'Learn how letters make distinct sounds, how to blend individual sounds into 3-letter words (CVC), master the 5 short vowel sounds, and recognize beginning and ending sounds.',
  duration: '16:45 min',
  primarySrc: '/videos/basic_phonics.mp4',
  secondarySrc: '/videos/basic_phonics_masterclass.mp4',
  fallbackSrc: '/videos/a1_u01_phonics.mp4',
};

export const BASIC_LETTER_SOUNDS: LetterSoundItem[] = [
  { letter: 'A', sound: '/æ/', example: 'Apple', hindiMeaning: 'सेब' },
  { letter: 'B', sound: '/b/', example: 'Ball', hindiMeaning: 'गेंद' },
  { letter: 'C', sound: '/k/', example: 'Cat', hindiMeaning: 'बिल्ली' },
  { letter: 'D', sound: '/d/', example: 'Dog', hindiMeaning: 'कुत्ता' },
  { letter: 'E', sound: '/e/', example: 'Egg', hindiMeaning: 'अंडा' },
  { letter: 'F', sound: '/f/', example: 'Fish', hindiMeaning: 'मछली' },
  { letter: 'G', sound: '/g/', example: 'Goat', hindiMeaning: 'बकरी' },
  { letter: 'H', sound: '/h/', example: 'Hat', hindiMeaning: 'टोपी' },
  { letter: 'I', sound: '/ɪ/', example: 'Ink', hindiMeaning: 'स्याही' },
  { letter: 'J', sound: '/dʒ/', example: 'Jug', hindiMeaning: 'जग' },
  { letter: 'K', sound: '/k/', example: 'Kite', hindiMeaning: 'पतंग' },
  { letter: 'L', sound: '/l/', example: 'Lion', hindiMeaning: 'शेर' },
  { letter: 'M', sound: '/m/', example: 'Man', hindiMeaning: 'आदमी' },
  { letter: 'N', sound: '/n/', example: 'Net', hindiMeaning: 'जाल' },
  { letter: 'O', sound: '/ɒ/', example: 'Ox', hindiMeaning: 'बैल' },
  { letter: 'P', sound: '/p/', example: 'Pen', hindiMeaning: 'कलम' },
  { letter: 'Q', sound: '/kw/', example: 'Queen', hindiMeaning: 'रानी' },
  { letter: 'R', sound: '/r/', example: 'Rat', hindiMeaning: 'चूहा' },
  { letter: 'S', sound: '/s/', example: 'Sun', hindiMeaning: 'सूरज' },
  { letter: 'T', sound: '/t/', example: 'Tap', hindiMeaning: 'नल' },
  { letter: 'U', sound: '/ʌ/', example: 'Umbrella', hindiMeaning: 'छाता' },
  { letter: 'V', sound: '/v/', example: 'Van', hindiMeaning: 'वैन' },
  { letter: 'W', sound: '/w/', example: 'Wet', hindiMeaning: 'गीला' },
  { letter: 'X', sound: '/ks/', example: 'Box', hindiMeaning: 'डिब्बा' },
  { letter: 'Y', sound: '/j/', example: 'Yes', hindiMeaning: 'हाँ' },
  { letter: 'Z', sound: '/z/', example: 'Zoo', hindiMeaning: 'चिड़ियाघर' },
];

export const BLENDING_EXAMPLES: BlendingExampleItem[] = [
  {
    word: 'CAT',
    hindiMeaning: 'बिल्ली',
    parts: [
      { letter: 'C', sound: '/k/' },
      { letter: 'A', sound: '/æ/' },
      { letter: 'T', sound: '/t/' },
    ],
    blendingFormula: 'C – A – T = CAT',
  },
  {
    word: 'BAT',
    hindiMeaning: 'चमगादड़',
    parts: [
      { letter: 'B', sound: '/b/' },
      { letter: 'A', sound: '/æ/' },
      { letter: 'T', sound: '/t/' },
    ],
    blendingFormula: 'B – A – T = BAT',
  },
  {
    word: 'PEN',
    hindiMeaning: 'कलम',
    parts: [
      { letter: 'P', sound: '/p/' },
      { letter: 'E', sound: '/e/' },
      { letter: 'N', sound: '/n/' },
    ],
    blendingFormula: 'P – E – N = PEN',
  },
  {
    word: 'DOG',
    hindiMeaning: 'कुत्ता',
    parts: [
      { letter: 'D', sound: '/d/' },
      { letter: 'O', sound: '/ɒ/' },
      { letter: 'G', sound: '/g/' },
    ],
    blendingFormula: 'D – O – G = DOG',
  },
];

export const THREE_LETTER_WORDS: ThreeLetterWordItem[] = [
  { word: 'CAT', soundCombination: 'C-A-T', hindiMeaning: 'बिल्ली' },
  { word: 'BAT', soundCombination: 'B-A-T', hindiMeaning: 'चमगादड़' },
  { word: 'MAT', soundCombination: 'M-A-T', hindiMeaning: 'चटाई' },
  { word: 'HAT', soundCombination: 'H-A-T', hindiMeaning: 'टोपी' },
  { word: 'RAT', soundCombination: 'R-A-T', hindiMeaning: 'चूहा' },
  { word: 'PEN', soundCombination: 'P-E-N', hindiMeaning: 'कलम' },
  { word: 'TEN', soundCombination: 'T-E-N', hindiMeaning: 'दस' },
  { word: 'MEN', soundCombination: 'M-E-N', hindiMeaning: 'पुरुष' },
  { word: 'PIN', soundCombination: 'P-I-N', hindiMeaning: 'पिन' },
  { word: 'SIT', soundCombination: 'S-I-T', hindiMeaning: 'बैठना' },
  { word: 'BIG', soundCombination: 'B-I-G', hindiMeaning: 'बड़ा' },
  { word: 'DOG', soundCombination: 'D-O-G', hindiMeaning: 'कुत्ता' },
  { word: 'HOT', soundCombination: 'H-O-T', hindiMeaning: 'गर्म' },
  { word: 'POT', soundCombination: 'P-O-T', hindiMeaning: 'बर्तन' },
  { word: 'SUN', soundCombination: 'S-U-N', hindiMeaning: 'सूरज' },
  { word: 'BUS', soundCombination: 'B-U-S', hindiMeaning: 'बस' },
  { word: 'CUP', soundCombination: 'C-U-P', hindiMeaning: 'कप' },
  { word: 'RUN', soundCombination: 'R-U-N', hindiMeaning: 'दौड़ना' },
];

export const SHORT_VOWEL_SOUNDS: ShortVowelSoundItem[] = [
  {
    vowel: 'A',
    sound: '/æ/',
    example: 'Cat',
    hindiMeaning: 'बिल्ली',
    rememberPhrase: 'A as in Cat (Cat में A की आवाज़)',
  },
  {
    vowel: 'E',
    sound: '/e/',
    example: 'Pen',
    hindiMeaning: 'कलम',
    rememberPhrase: 'E as in Pen (Pen में E की आवाज़)',
  },
  {
    vowel: 'I',
    sound: '/ɪ/',
    example: 'Sit',
    hindiMeaning: 'बैठना',
    rememberPhrase: 'I as in Sit (Sit में I की आवाज़)',
  },
  {
    vowel: 'O',
    sound: '/ɒ/',
    example: 'Hot',
    hindiMeaning: 'गर्म',
    rememberPhrase: 'O as in Hot (Hot में O की आवाज़)',
  },
  {
    vowel: 'U',
    sound: '/ʌ/',
    example: 'Sun',
    hindiMeaning: 'सूरज',
    rememberPhrase: 'U as in Sun (Sun में U की आवाज़)',
  },
];

export const BEGINNING_SOUNDS_DATA: SoundPositionItem[] = [
  { word: 'Ball', letter: 'B', sound: '/b/', hindiMeaning: 'गेंद' },
  { word: 'Cat', letter: 'C', sound: '/k/', hindiMeaning: 'बिल्ली' },
  { word: 'Fish', letter: 'F', sound: '/f/', hindiMeaning: 'मछली' },
  { word: 'Goat', letter: 'G', sound: '/g/', hindiMeaning: 'बकरी' },
  { word: 'Mango', letter: 'M', sound: '/m/', hindiMeaning: 'आम' },
  { word: 'Sun', letter: 'S', sound: '/s/', hindiMeaning: 'सूरज' },
  { word: 'Pen', letter: 'P', sound: '/p/', hindiMeaning: 'कलम' },
  { word: 'Van', letter: 'V', sound: '/v/', hindiMeaning: 'वैन' },
];

export const ENDING_SOUNDS_DATA: SoundPositionItem[] = [
  { word: 'Cat', letter: 'T', sound: '/t/', hindiMeaning: 'बिल्ली' },
  { word: 'Pen', letter: 'N', sound: '/n/', hindiMeaning: 'कलम' },
  { word: 'Bus', letter: 'S', sound: '/s/', hindiMeaning: 'बस' },
  { word: 'Dog', letter: 'G', sound: '/g/', hindiMeaning: 'कुत्ता' },
  { word: 'Cup', letter: 'P', sound: '/p/', hindiMeaning: 'कप' },
  { word: 'Bed', letter: 'D', sound: '/d/', hindiMeaning: 'बिस्तर' },
];

export const PHONICS_PRACTICE_QUESTIONS: PhonicsQuizQuestion[] = [
  {
    id: 1,
    section: 'Beginning Sound',
    question: 'What is the beginning sound of the word "Fish"?',
    hindiQuestion: '"Fish" शब्द की शुरुआती आवाज़ कौन सी है?',
    word: 'Fish',
    options: ['/f/ (Letter F)', '/b/ (Letter B)', '/s/ (Letter S)', '/m/ (Letter M)'],
    correct: '/f/ (Letter F)',
    explanation: 'Fish starts with the letter F, which makes the /f/ sound.',
  },
  {
    id: 2,
    section: 'Ending Sound',
    question: 'What is the ending sound of the word "Cup"?',
    hindiQuestion: '"Cup" शब्द की अंतिम आवाज़ कौन सी है?',
    word: 'Cup',
    options: ['/p/ (Letter P)', '/k/ (Letter C)', '/t/ (Letter T)', '/d/ (Letter D)'],
    correct: '/p/ (Letter P)',
    explanation: 'Cup ends with the letter P, which makes the /p/ sound.',
  },
  {
    id: 3,
    section: 'Blending',
    question: 'Join the sounds: /b/ + /æ/ + /t/. What word does it make?',
    hindiQuestion: 'आवाज़ों को जोड़ें: B + A + T. कौन सा शब्द बनेगा?',
    word: 'B - A - T',
    options: ['BAT', 'CAT', 'HAT', 'MAT'],
    correct: 'BAT',
    explanation: 'B (/b/) + A (/æ/) + T (/t/) = BAT (चमगादड़).',
  },
  {
    id: 4,
    section: 'Short Vowels',
    question: 'Which short vowel sound is present in the word "Sun"?',
    hindiQuestion: '"Sun" शब्द में कौन सा छोटा स्वर सुनाई देता है?',
    word: 'Sun',
    options: ['/ʌ/ (Vowel U)', '/æ/ (Vowel A)', '/e/ (Vowel E)', '/ɒ/ (Vowel O)'],
    correct: '/ʌ/ (Vowel U)',
    explanation: 'In the word Sun, the vowel U makes the short /ʌ/ sound.',
  },
  {
    id: 5,
    section: 'Beginning Sound',
    question: 'What is the beginning sound of the word "Mango"?',
    hindiQuestion: '"Mango" शब्द की पहली आवाज़ क्या है?',
    word: 'Mango',
    options: ['/m/ (Letter M)', '/n/ (Letter N)', '/p/ (Letter P)', '/g/ (Letter G)'],
    correct: '/m/ (Letter M)',
    explanation: 'Mango starts with M, producing the /m/ sound.',
  },
  {
    id: 6,
    section: 'Ending Sound',
    question: 'What is the ending sound of the word "Cat"?',
    hindiQuestion: '"Cat" शब्द की अंतिम आवाज़ कौन सी है?',
    word: 'Cat',
    options: ['/t/ (Letter T)', '/k/ (Letter C)', '/s/ (Letter S)', '/n/ (Letter N)'],
    correct: '/t/ (Letter T)',
    explanation: 'Cat ends with T, which makes the /t/ sound.',
  },
  {
    id: 7,
    section: 'Three-Letter Words',
    question: 'What is the sound combination of the word "PEN"?',
    hindiQuestion: '"PEN" शब्द का ध्वनि संयोजन क्या है?',
    word: 'PEN',
    options: ['P-E-N', 'P-A-N', 'P-I-N', 'B-E-N'],
    correct: 'P-E-N',
    explanation: 'PEN is formed by joining P (/p/) + E (/e/) + N (/n/).',
  },
  {
    id: 8,
    section: 'Short Vowels',
    question: 'Which word contains the short vowel sound /e/?',
    hindiQuestion: 'किस शब्द में छोटा स्वर /e/ है?',
    word: '/e/ sound',
    options: ['Pen', 'Cat', 'Sit', 'Hot'],
    correct: 'Pen',
    explanation: 'Pen contains the short vowel E pronounced as /e/.',
  },
  {
    id: 9,
    section: 'Ending Sound',
    question: 'What is the ending sound of the word "Dog"?',
    hindiQuestion: '"Dog" शब्द की अंतिम आवाज़ क्या है?',
    word: 'Dog',
    options: ['/g/ (Letter G)', '/d/ (Letter D)', '/b/ (Letter B)', '/t/ (Letter T)'],
    correct: '/g/ (Letter G)',
    explanation: 'Dog ends with the letter G, making the /g/ sound.',
  },
  {
    id: 10,
    section: 'Phonics Concept',
    question: 'What does "Blending" mean in phonics?',
    hindiQuestion: 'फोनिक्स में "Blending" का क्या मतलब है?',
    options: [
      'Joining individual letter sounds to make a complete word',
      'Writing capital letters only',
      'Speaking without vowels',
      'Translating words into Hindi',
    ],
    correct: 'Joining individual letter sounds to make a complete word',
    explanation:
      'Blending means joining individual letter sounds together to read a whole word (जैसे C + A + T = CAT).',
  },
];

