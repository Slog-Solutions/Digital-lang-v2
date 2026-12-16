export interface PictureWordItem {
  id: number;
  picture: string;
  englishWord: string;
  hindiMeaning: string;
}

export interface ColumnAPictureItem {
  no: number;
  picture: string;
  correctOption: string;
  word: string;
  hindi: string;
}

export interface MatchingOption {
  optionLetter: string;
  englishWord: string;
  hindiMeaning: string;
}

export interface PictureQuizQuestion {
  id: number;
  questionNumber: number;
  picture: string;
  hindiPrompt: string;
  options: string[];
  correct: string;
  explanation: string;
}

export const PICTURE_WORD_MATCHING_VIDEO = {
  id: 'a1_u02_picture_word_matching_video',
  title: 'Picture and Word Matching Masterclass Video',
  hindiTitle: 'चित्र और शब्द मिलान (Picture and Word Matching) मास्टरक्लास',
  description:
    'Learn how to visually recognize objects, animals, fruits, vehicles, and everyday items in pictures and match them with their accurate English names, spellings, and pronunciation.',
  duration: '15:45 min',
  primarySrc: '/videos/picture_word_matching.mp4',
  secondarySrc: '/videos/picture_word_matching_masterclass.mp4',
  fallbackSrc: '/videos/a1_u02_picture_matching.mp4',
};

// Section 2: Match the Pictures with Words (15 Items)
export const PICTURE_WORD_LIST: PictureWordItem[] = [
  { id: 1, picture: '🐱', englishWord: 'Cat', hindiMeaning: 'बिल्ली' },
  { id: 2, picture: '🐶', englishWord: 'Dog', hindiMeaning: 'कुत्ता' },
  { id: 3, picture: '🍎', englishWord: 'Apple', hindiMeaning: 'सेब' },
  { id: 4, picture: '🥭', englishWord: 'Mango', hindiMeaning: 'आम' },
  { id: 5, picture: '🏠', englishWord: 'House', hindiMeaning: 'घर' },
  { id: 6, picture: '📚', englishWord: 'Book', hindiMeaning: 'किताब' },
  { id: 7, picture: '⚽', englishWord: 'Ball', hindiMeaning: 'गेंद' },
  { id: 8, picture: '🐟', englishWord: 'Fish', hindiMeaning: 'मछली' },
  { id: 9, picture: '🌳', englishWord: 'Tree', hindiMeaning: 'पेड़' },
  { id: 10, picture: '☀️', englishWord: 'Sun', hindiMeaning: 'सूरज' },
  { id: 11, picture: '🚗', englishWord: 'Car', hindiMeaning: 'कार' },
  { id: 12, picture: '🌸', englishWord: 'Flower', hindiMeaning: 'फूल' },
  { id: 13, picture: '🥛', englishWord: 'Milk', hindiMeaning: 'दूध' },
  { id: 14, picture: '🪑', englishWord: 'Chair', hindiMeaning: 'कुर्सी' },
  { id: 15, picture: '✏️', englishWord: 'Pencil', hindiMeaning: 'पेंसिल' },
];

// Section 3: Column A - Pictures (8 items)
export const COLUMN_A_PICTURES: ColumnAPictureItem[] = [
  { no: 1, picture: '🐘', correctOption: 'F', word: 'Elephant', hindi: 'हाथी' },
  { no: 2, picture: '🍌', correctOption: 'H', word: 'Banana', hindi: 'केला' },
  { no: 3, picture: '🦁', correctOption: 'D', word: 'Lion', hindi: 'शेर' },
  { no: 4, picture: '🚌', correctOption: 'G', word: 'Bus', hindi: 'बस' },
  { no: 5, picture: '🥚', correctOption: 'C', word: 'Egg', hindi: 'अंडा' },
  { no: 6, picture: '🐦', correctOption: 'B', word: 'Bird', hindi: 'पक्षी' },
  { no: 7, picture: '⏰', correctOption: 'E', word: 'Clock', hindi: 'घड़ी' },
  { no: 8, picture: '🌙', correctOption: 'A', word: 'Moon', hindi: 'चाँद' },
];

// Section 3: Column B - Words (8 items)
export const COLUMN_B_WORDS: MatchingOption[] = [
  { optionLetter: 'A', englishWord: 'Moon', hindiMeaning: 'चाँद' },
  { optionLetter: 'B', englishWord: 'Bird', hindiMeaning: 'पक्षी' },
  { optionLetter: 'C', englishWord: 'Egg', hindiMeaning: 'अंडा' },
  { optionLetter: 'D', englishWord: 'Lion', hindiMeaning: 'शेर' },
  { optionLetter: 'E', englishWord: 'Clock', hindiMeaning: 'घड़ी' },
  { optionLetter: 'F', englishWord: 'Elephant', hindiMeaning: 'हाथी' },
  { optionLetter: 'G', englishWord: 'Bus', hindiMeaning: 'बस' },
  { optionLetter: 'H', englishWord: 'Banana', hindiMeaning: 'केला' },
];

// Section 4: Picture Recognition Practice (5 Questions)
export const PICTURE_PRACTICE_QUESTIONS: PictureQuizQuestion[] = [
  {
    id: 1,
    questionNumber: 1,
    picture: '🐘',
    hindiPrompt: 'हाथी',
    options: ['Elephant', 'Horse', 'Cow', 'Lion'],
    correct: 'Elephant',
    explanation: '🐘 represents an Elephant (हाथी).',
  },
  {
    id: 2,
    questionNumber: 2,
    picture: '🍇',
    hindiPrompt: 'अंगूर',
    options: ['Apple', 'Grapes', 'Mango', 'Banana'],
    correct: 'Grapes',
    explanation: '🍇 represents Grapes (अंगूर).',
  },
  {
    id: 3,
    questionNumber: 3,
    picture: '🦋',
    hindiPrompt: 'तितली',
    options: ['Bee', 'Bird', 'Butterfly', 'Ant'],
    correct: 'Butterfly',
    explanation: '🦋 represents a Butterfly (तितली).',
  },
  {
    id: 4,
    questionNumber: 4,
    picture: '🚲',
    hindiPrompt: 'साइकिल',
    options: ['Car', 'Bus', 'Train', 'Bicycle'],
    correct: 'Bicycle',
    explanation: '🚲 represents a Bicycle (साइकिल).',
  },
  {
    id: 5,
    questionNumber: 5,
    picture: '🐢',
    hindiPrompt: 'कछुआ',
    options: ['Rabbit', 'Turtle', 'Tiger', 'Frog'],
    correct: 'Turtle',
    explanation: '🐢 represents a Turtle (कछुआ).',
  },
  {
    id: 6,
    questionNumber: 6,
    picture: '🦒',
    hindiPrompt: 'जिराफ',
    options: ['Deer', 'Giraffe', 'Horse', 'Camel'],
    correct: 'Giraffe',
    explanation: '🦒 represents a Giraffe (जिराफ).',
  },
  {
    id: 7,
    questionNumber: 7,
    picture: '🐬',
    hindiPrompt: 'डॉल्फिन',
    options: ['Shark', 'Whale', 'Dolphin', 'Fish'],
    correct: 'Dolphin',
    explanation: '🐬 represents a Dolphin (डॉल्फिन).',
  },
  {
    id: 8,
    questionNumber: 8,
    picture: '🍍',
    hindiPrompt: 'अनानास',
    options: ['Pineapple', 'Mango', 'Papaya', 'Coconut'],
    correct: 'Pineapple',
    explanation: '🍍 represents a Pineapple (अनानास).',
  },
  {
    id: 9,
    questionNumber: 9,
    picture: '🥕',
    hindiPrompt: 'गाजर',
    options: ['Potato', 'Radish', 'Tomato', 'Carrot'],
    correct: 'Carrot',
    explanation: '🥕 represents a Carrot (गाजर).',
  },
  {
    id: 10,
    questionNumber: 10,
    picture: '🦚',
    hindiPrompt: 'मोर',
    options: ['Parrot', 'Peacock', 'Pigeon', 'Crow'],
    correct: 'Peacock',
    explanation: '🦚 represents a Peacock (मोर).',
  },
  {
    id: 11,
    questionNumber: 11,
    picture: '🐪',
    hindiPrompt: 'ऊँट',
    options: ['Horse', 'Donkey', 'Camel', 'Elephant'],
    correct: 'Camel',
    explanation: '🐪 represents a Camel (ऊँट).',
  },
  {
    id: 12,
    questionNumber: 12,
    picture: '🍉',
    hindiPrompt: 'तरबूज',
    options: ['Watermelon', 'Papaya', 'Melon', 'Apple'],
    correct: 'Watermelon',
    explanation: '🍉 represents a Watermelon (तरबूज).',
  },
  {
    id: 13,
    questionNumber: 13,
    picture: '🐸',
    hindiPrompt: 'मेंढक',
    options: ['Lizard', 'Snake', 'Frog', 'Turtle'],
    correct: 'Frog',
    explanation: '🐸 represents a Frog (मेंढक).',
  },
  {
    id: 14,
    questionNumber: 14,
    picture: '🦉',
    hindiPrompt: 'उल्लू',
    options: ['Eagle', 'Owl', 'Parrot', 'Duck'],
    correct: 'Owl',
    explanation: '🦉 represents an Owl (उल्लू).',
  },
  {
    id: 15,
    questionNumber: 15,
    picture: '🍓',
    hindiPrompt: 'स्ट्रॉबेरी',
    options: ['Cherry', 'Apple', 'Strawberry', 'Grapes'],
    correct: 'Strawberry',
    explanation: '🍓 represents a Strawberry (स्ट्रॉबेरी).',
  },
  {
    id: 16,
    questionNumber: 16,
    picture: '🐝',
    hindiPrompt: 'मधुमक्खी',
    options: ['Butterfly', 'Ant', 'Fly', 'Bee'],
    correct: 'Bee',
    explanation: '🐝 represents a Bee (मधुमक्खी).',
  },
  {
    id: 17,
    questionNumber: 17,
    picture: '🚂',
    hindiPrompt: 'रेलगाड़ी',
    options: ['Bus', 'Train', 'Car', 'Truck'],
    correct: 'Train',
    explanation: '🚂 represents a Train (रेलगाड़ी).',
  },
  {
    id: 18,
    questionNumber: 18,
    picture: '🥥',
    hindiPrompt: 'नारियल',
    options: ['Coconut', 'Pineapple', 'Orange', 'Lemon'],
    correct: 'Coconut',
    explanation: '🥥 represents a Coconut (नारियल).',
  },
  {
    id: 19,
    questionNumber: 19,
    picture: '🦓',
    hindiPrompt: 'ज़ेब्रा',
    options: ['Tiger', 'Horse', 'Zebra', 'Donkey'],
    correct: 'Zebra',
    explanation: '🦓 represents a Zebra (ज़ेब्रा).',
  },
  {
    id: 20,
    questionNumber: 20,
    picture: '🍄',
    hindiPrompt: 'मशरूम',
    options: ['Flower', 'Mushroom', 'Cabbage', 'Onion'],
    correct: 'Mushroom',
    explanation: '🍄 represents a Mushroom (मशरूम).',
  },
];

