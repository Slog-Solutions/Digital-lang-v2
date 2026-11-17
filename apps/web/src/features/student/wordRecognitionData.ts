export interface CommonWordItem {
  word: string;
  hindiMeaning: string;
  category: 'Fruit' | 'Animal' | 'Object' | 'Nature' | 'Colour' | 'Feeling' | 'Drink';
}

export interface WordMeaningPair {
  hindiMeaning: string;
  correctEnglishWord: string;
}

export interface SimilarWordPair {
  word1: string;
  word2: string;
  hindiMeaning: string;
}

export interface MissingLetterItem {
  incompleteWord: string;
  correctWord: string;
  missingLetter: string;
  hindiMeaning: string;
}

export interface WordRecognitionQuizQuestion {
  id: number;
  section: string;
  question: string;
  hindiQuestion: string;
  options: string[];
  correct: string;
  explanation: string;
}

export const WORD_RECOGNITION_MASTERCLASS_VIDEO = {
  id: 'a1_u02_word_recognition_video',
  title: 'Word Recognition Masterclass Video',
  hindiTitle: 'शब्द पहचान (Word Recognition) मास्टरक्लास',
  description:
    'Learn to quickly recognize, understand, and categorize common English words upon sight or hearing. Master similar-looking word pairs, complete missing letters, and build sight-reading fluency.',
  duration: '17:20 min',
  primarySrc: '/videos/word_recognition.mp4',
  secondarySrc: '/videos/word_recognition_masterclass.mp4',
  fallbackSrc: '/videos/a1_u02_recognition.mp4',
};

// 2. Recognize Common Words (आम शब्दों को पहचानें) - 15 Words
export const COMMON_WORDS_LIST: CommonWordItem[] = [
  { word: 'Apple', hindiMeaning: 'सेब', category: 'Fruit' },
  { word: 'Mango', hindiMeaning: 'आम', category: 'Fruit' },
  { word: 'Dog', hindiMeaning: 'कुत्ता', category: 'Animal' },
  { word: 'Cat', hindiMeaning: 'बिल्ली', category: 'Animal' },
  { word: 'Book', hindiMeaning: 'किताब', category: 'Object' },
  { word: 'Pen', hindiMeaning: 'कलम', category: 'Object' },
  { word: 'Chair', hindiMeaning: 'कुर्सी', category: 'Object' },
  { word: 'Table', hindiMeaning: 'मेज', category: 'Object' },
  { word: 'Sun', hindiMeaning: 'सूरज', category: 'Nature' },
  { word: 'Moon', hindiMeaning: 'चाँद', category: 'Nature' },
  { word: 'Red', hindiMeaning: 'लाल', category: 'Colour' },
  { word: 'Green', hindiMeaning: 'हरा', category: 'Colour' },
  { word: 'Happy', hindiMeaning: 'खुश', category: 'Feeling' },
  { word: 'Sad', hindiMeaning: 'उदास', category: 'Feeling' },
  { word: 'Water', hindiMeaning: 'पानी', category: 'Drink' },
];

// 3. Identify the Correct Word (सही शब्द पहचानें) - 10 Pairs
export const IDENTIFY_CORRECT_WORDS: WordMeaningPair[] = [
  { hindiMeaning: 'सेब', correctEnglishWord: 'Apple' },
  { hindiMeaning: 'पानी', correctEnglishWord: 'Water' },
  { hindiMeaning: 'किताब', correctEnglishWord: 'Book' },
  { hindiMeaning: 'कुत्ता', correctEnglishWord: 'Dog' },
  { hindiMeaning: 'स्कूल', correctEnglishWord: 'School' },
  { hindiMeaning: 'फूल', correctEnglishWord: 'Flower' },
  { hindiMeaning: 'घर', correctEnglishWord: 'House' },
  { hindiMeaning: 'सूरज', correctEnglishWord: 'Sun' },
  { hindiMeaning: 'दूध', correctEnglishWord: 'Milk' },
  { hindiMeaning: 'दोस्त', correctEnglishWord: 'Friend' },
];

// 4. Similar Word Recognition (मिलते-जुलते शब्दों की पहचान) - 8 Pairs
export const SIMILAR_WORD_PAIRS: SimilarWordPair[] = [
  { word1: 'Cat', word2: 'Bat', hindiMeaning: 'बिल्ली – बल्ला' },
  { word1: 'Pen', word2: 'Hen', hindiMeaning: 'कलम – मुर्गी' },
  { word1: 'Bag', word2: 'Big', hindiMeaning: 'थैला – बड़ा' },
  { word1: 'Pin', word2: 'Pan', hindiMeaning: 'पिन – कड़ाही' },
  { word1: 'Bed', word2: 'Bad', hindiMeaning: 'बिस्तर – बुरा' },
  { word1: 'Sit', word2: 'Fit', hindiMeaning: 'बैठना – स्वस्थ/फिट' },
  { word1: 'Hat', word2: 'Hot', hindiMeaning: 'टोपी – गर्म' },
  { word1: 'Man', word2: 'Map', hindiMeaning: 'आदमी – नक्शा' },
];

// 5. Word Recognition Activities
export const ACTIVITY_1_ITEMS = [
  { hindi: 'आम', english: 'Mango' },
  { hindi: 'बिल्ली', english: 'Cat' },
  { hindi: 'पानी', english: 'Water' },
  { hindi: 'किताब', english: 'Book' },
  { hindi: 'फूल', english: 'Flower' },
];

export const ACTIVITY_2_ITEMS = [
  { word: 'Banana', category: 'Fruit', hindiCategory: 'फल' },
  { word: 'Tiger', category: 'Animal', hindiCategory: 'जानवर' },
  { word: 'Blue', category: 'Colour', hindiCategory: 'रंग' },
  { word: 'Pencil', category: 'Object', hindiCategory: 'वस्तु' },
  { word: 'Orange', category: 'Fruit', hindiCategory: 'फल' },
];

export const ACTIVITY_3_ITEMS: MissingLetterItem[] = [
  { incompleteWord: 'A _ ple', correctWord: 'Apple', missingLetter: 'p', hindiMeaning: 'सेब' },
  { incompleteWord: 'B _ ok', correctWord: 'Book', missingLetter: 'o', hindiMeaning: 'किताब' },
  { incompleteWord: 'D _ g', correctWord: 'Dog', missingLetter: 'o', hindiMeaning: 'कुत्ता' },
  { incompleteWord: 'M _ ngo', correctWord: 'Mango', missingLetter: 'a', hindiMeaning: 'आम' },
  { incompleteWord: 'W _ ter', correctWord: 'Water', missingLetter: 'a', hindiMeaning: 'पानी' },
];

// 6. Practice Quiz (10 Questions covering all concepts & activities)
export const WORD_RECOGNITION_QUIZ: WordRecognitionQuizQuestion[] = [
  {
    id: 1,
    section: 'Word Meaning',
    question: 'What is the correct English word for "फूल"?',
    hindiQuestion: '"फूल" का सही अंग्रेजी शब्द क्या है?',
    options: ['Flower', 'Fruit', 'House', 'Friend'],
    correct: 'Flower',
    explanation: 'फूल को अंग्रेजी में "Flower" कहते हैं।',
  },
  {
    id: 2,
    section: 'Category Identification',
    question: 'To which category does the word "Tiger" belong?',
    hindiQuestion: '"Tiger" शब्द किस श्रेणी में आता है?',
    options: ['Animal (जानवर)', 'Fruit (फल)', 'Colour (रंग)', 'Object (वस्तु)'],
    correct: 'Animal (जानवर)',
    explanation: 'Tiger (बाघ) एक Animal (जानवर) है।',
  },
  {
    id: 3,
    section: 'Missing Letter',
    question: 'Complete the missing letter: B _ ok (किताब)',
    hindiQuestion: 'छूटा हुआ अक्षर भरें: B _ ok',
    options: ['o (Book)', 'a (Baok)', 'e (Beok)', 'u (Buok)'],
    correct: 'o (Book)',
    explanation: 'B + o + ok = Book (किताब)।',
  },
  {
    id: 4,
    section: 'Similar Words',
    question: 'In the pair "Pen – Hen", what does "Hen" mean?',
    hindiQuestion: '"Pen – Hen" जोड़ी में "Hen" का क्या अर्थ है?',
    options: ['मुर्गी', 'कलम', 'टोपी', 'बिस्तर'],
    correct: 'मुर्गी',
    explanation: 'Pen का अर्थ कलम है और Hen का अर्थ मुर्गी है।',
  },
  {
    id: 5,
    section: 'Category Identification',
    question: 'What category does the word "Blue" represent?',
    hindiQuestion: '"Blue" शब्द किस श्रेणी को दर्शाता है?',
    options: ['Colour (रंग)', 'Feeling (भावना)', 'Drink (पेय)', 'Fruit (फल)'],
    correct: 'Colour (रंग)',
    explanation: 'Blue (नीला) एक Colour (रंग) है।',
  },
  {
    id: 6,
    section: 'Word Meaning',
    question: 'Which word means "दोस्त"?',
    hindiQuestion: '"दोस्त" का अंग्रेजी शब्द कौन सा है?',
    options: ['Friend', 'Family', 'Father', 'Teacher'],
    correct: 'Friend',
    explanation: 'दोस्त को अंग्रेजी में "Friend" कहते हैं।',
  },
  {
    id: 7,
    section: 'Missing Letter',
    question: 'Complete the missing letter: W _ ter (पानी)',
    hindiQuestion: 'छूटा हुआ अक्षर पूरा करें: W _ ter',
    options: ['a (Water)', 'e (Weter)', 'o (Woter)', 'i (Witer)'],
    correct: 'a (Water)',
    explanation: 'W + a + ter = Water (पानी)।',
  },
  {
    id: 8,
    section: 'Similar Words',
    question: 'What is the Hindi meaning difference between "Bed" and "Bad"?',
    hindiQuestion: '"Bed" और "Bad" में क्या अंतर है?',
    options: ['बिस्तर – बुरा', 'बैठना – खड़ा होना', 'थैला – बड़ा', 'टोपी – गर्म'],
    correct: 'बिस्तर – बुरा',
    explanation: 'Bed का अर्थ बिस्तर (सोने की जगह) है और Bad का अर्थ बुरा/खराब है।',
  },
  {
    id: 9,
    section: 'Category Identification',
    question: 'Which of the following is an Object (वस्तु)?',
    hindiQuestion: 'इनमें से कौन सी एक वस्तु (Object) है?',
    options: ['Chair (कुर्सी)', 'Happy (खुश)', 'Dog (कुत्ता)', 'Water (पानी)'],
    correct: 'Chair (कुर्सी)',
    explanation: 'Chair (कुर्सी) एक Object (वस्तु) है।',
  },
  {
    id: 10,
    section: 'Word Meaning',
    question: 'What is the correct English word for "घर"?',
    hindiQuestion: '"घर" का सही अंग्रेजी शब्द क्या है?',
    options: ['House', 'School', 'Table', 'Milk'],
    correct: 'House',
    explanation: 'घर को अंग्रेजी में "House" कहते हैं।',
  },
];

