export interface WordBuilderPuzzleItem {
  id: number;
  jumbled: string;
  letters: string[];
  correctWord: string;
  hindiMeaning: string;
  options: string[];
}

export interface TimedSpellingItem {
  id: number;
  questionNumber: number;
  hindiMeaning: string;
  pictureEmoji: string;
  correctWord: string;
  hint: string;
}

export const INTERACTIVE_EXERCISES_VIDEO = {
  id: 'a1_u02_interactive_exercises_video',
  title: 'Interactive Exercises Masterclass: Word Builder & Timed Spelling Challenge',
  hindiTitle: 'इंटरैक्टिव अभ्यास (Word Builder & Spelling Race) मास्टरक्लास',
  description:
    'Gamified spelling and vocabulary builder. Learn how to reconstruct scrambled letter tiles into accurate English words and master high-speed timed spelling challenges.',
  duration: '16:40 min',
  primarySrc: '/videos/interactive_exercises_a1.mp4',
  secondarySrc: '/videos/interactive_exercises_masterclass.mp4',
  fallbackSrc: '/videos/a1_u02_interactive.mp4',
};

// 20 Word Builder Puzzles (Puzzle 1 to 20 as requested)
export const WORD_BUILDER_PUZZLES: WordBuilderPuzzleItem[] = [
  {
    id: 1,
    jumbled: 'T A C',
    letters: ['T', 'A', 'C'],
    correctWord: 'CAT',
    hindiMeaning: 'बिल्ली',
    options: ['ACT', 'CAT', 'TAC', 'BAT'],
  },
  {
    id: 2,
    jumbled: 'O B K O',
    letters: ['O', 'B', 'K', 'O'],
    correctWord: 'BOOK',
    hindiMeaning: 'किताब',
    options: ['KOOB', 'BOOK', 'BOKO', 'LOOK'],
  },
  {
    id: 3,
    jumbled: 'H S I F',
    letters: ['H', 'S', 'I', 'F'],
    correctWord: 'FISH',
    hindiMeaning: 'मछली',
    options: ['SHIF', 'FISH', 'FSIH', 'WISH'],
  },
  {
    id: 4,
    jumbled: 'R T E A W',
    letters: ['R', 'T', 'E', 'A', 'W'],
    correctWord: 'WATER',
    hindiMeaning: 'पानी',
    options: ['WATER', 'TAWER', 'WETAR', 'WASTE'],
  },
  {
    id: 5,
    jumbled: 'O H S U E',
    letters: ['O', 'H', 'S', 'U', 'E'],
    correctWord: 'HOUSE',
    hindiMeaning: 'घर',
    options: ['SHOE', 'HOUSE', 'HOSE', 'MOUSE'],
  },
  {
    id: 6,
    jumbled: 'L O O C H S',
    letters: ['L', 'O', 'O', 'C', 'H', 'S'],
    correctWord: 'SCHOOL',
    hindiMeaning: 'विद्यालय',
    options: ['CHOLOS', 'SCHOOL', 'SCHLOO', 'SCHOLAR'],
  },
  {
    id: 7,
    jumbled: 'D E N R A G',
    letters: ['D', 'E', 'N', 'R', 'A', 'G'],
    correctWord: 'GARDEN',
    hindiMeaning: 'बगीचा',
    options: ['DANGER', 'GARDEN', 'GARNED', 'GOLDEN'],
  },
  {
    id: 8,
    jumbled: 'N E P H O L E',
    letters: ['N', 'E', 'P', 'H', 'O', 'L', 'E'],
    correctWord: 'TELEPHONE',
    hindiMeaning: 'यह एक गलत अक्षर क्रम है (संशोधित शब्द: TELEPHONE / PHONE)',
    options: ['TELEPHONE', 'ELEPHANT', 'PHONE', 'HELP'],
  },
  {
    id: 9,
    jumbled: 'R E G I T',
    letters: ['R', 'E', 'G', 'I', 'T'],
    correctWord: 'TIGER',
    hindiMeaning: 'बाघ',
    options: ['GRITE', 'TIGER', 'TIREG', 'LION'],
  },
  {
    id: 10,
    jumbled: 'N O M E Y K',
    letters: ['N', 'O', 'M', 'E', 'Y', 'K'],
    correctWord: 'MONKEY',
    hindiMeaning: 'बंदर',
    options: ['MONEY', 'MONKEY', 'MOKNEY', 'DONKEY'],
  },
  {
    id: 11,
    jumbled: 'W O D I N W',
    letters: ['W', 'O', 'D', 'I', 'N', 'W'],
    correctWord: 'WINDOW',
    hindiMeaning: 'खिड़की',
    options: ['WINDWO', 'WINDOW', 'WINODW', 'WINTER'],
  },
  {
    id: 12,
    jumbled: 'L P I E N C',
    letters: ['L', 'P', 'I', 'E', 'N', 'C'],
    correctWord: 'PENCIL',
    hindiMeaning: 'पेंसिल',
    options: ['PENICL', 'PENCIL', 'PICNEL', 'PAPER'],
  },
  {
    id: 13,
    jumbled: 'W F L O E R',
    letters: ['W', 'F', 'L', 'O', 'E', 'R'],
    correctWord: 'FLOWER',
    hindiMeaning: 'फूल',
    options: ['FLOWRE', 'FLOWER', 'FOWLER', 'FLYER'],
  },
  {
    id: 14,
    jumbled: 'A R E T H E C',
    letters: ['A', 'R', 'E', 'T', 'H', 'E', 'C'],
    correctWord: 'TEACHER',
    hindiMeaning: 'शिक्षक',
    options: ['CHEATER', 'TEACHER', 'TECHARE', 'DOCTOR'],
  },
  {
    id: 15,
    jumbled: 'L E B T A',
    letters: ['L', 'E', 'B', 'T', 'A'],
    correctWord: 'TABLE',
    hindiMeaning: 'मेज़',
    options: ['BLEAT', 'TABLE', 'TABEL', 'CHAIR'],
  },
  {
    id: 16,
    jumbled: 'T O M O R R W O',
    letters: ['T', 'O', 'M', 'O', 'R', 'R', 'W', 'O'],
    correctWord: 'TOMORROW',
    hindiMeaning: 'आने वाला कल',
    options: ['TOMORROW', 'TOMOROW', 'TOMRROW', 'YESTERDAY'],
  },
  {
    id: 17,
    jumbled: 'H T O S I P A L',
    letters: ['H', 'T', 'O', 'S', 'I', 'P', 'A', 'L'],
    correctWord: 'HOSPITAL',
    hindiMeaning: 'अस्पताल',
    options: ['HOSTIPAL', 'HOSPITAL', 'HOSPTAIL', 'CLINIC'],
  },
  {
    id: 18,
    jumbled: 'T R B U T E F L Y',
    letters: ['T', 'R', 'B', 'U', 'T', 'E', 'F', 'L', 'Y'],
    correctWord: 'BUTTERFLY',
    hindiMeaning: 'तितली',
    options: ['BUTTERFLY', 'BUTERFLY', 'BUTTRFLY', 'DRAGONFLY'],
  },
  {
    id: 19,
    jumbled: 'L E P H E N A T',
    letters: ['L', 'E', 'P', 'H', 'E', 'N', 'A', 'T'],
    correctWord: 'ELEPHANT',
    hindiMeaning: 'हाथी',
    options: ['ELEPHANT', 'ELEPHNAT', 'ELPHANT', 'GIRAFFE'],
  },
  {
    id: 20,
    jumbled: 'C O H O L C A T E',
    letters: ['C', 'O', 'H', 'O', 'L', 'C', 'A', 'T', 'E'],
    correctWord: 'CHOCOLATE',
    hindiMeaning: 'चॉकलेट',
    options: ['CHOCOLATE', 'CHOCOLT', 'CHOCLATE', 'CANDY'],
  },
];

// Timed Spelling Challenge (10 Words)
export const TIMED_SPELLING_QUESTIONS: TimedSpellingItem[] = [
  {
    id: 1,
    questionNumber: 1,
    hindiMeaning: 'हाथी',
    pictureEmoji: '🐘',
    correctWord: 'ELEPHANT',
    hint: '8 letters: E _ _ _ _ _ _ T',
  },
  {
    id: 2,
    questionNumber: 2,
    hindiMeaning: 'बिल्ली',
    pictureEmoji: '🐱',
    correctWord: 'CAT',
    hint: '3 letters: C _ T',
  },
  {
    id: 3,
    questionNumber: 3,
    hindiMeaning: 'किताब',
    pictureEmoji: '📚',
    correctWord: 'BOOK',
    hint: '4 letters: B _ _ K',
  },
  {
    id: 4,
    questionNumber: 4,
    hindiMeaning: 'पानी',
    pictureEmoji: '💧',
    correctWord: 'WATER',
    hint: '5 letters: W _ _ _ R',
  },
  {
    id: 5,
    questionNumber: 5,
    hindiMeaning: 'मछली',
    pictureEmoji: '🐟',
    correctWord: 'FISH',
    hint: '4 letters: F _ _ H',
  },
  {
    id: 6,
    questionNumber: 6,
    hindiMeaning: 'घर',
    pictureEmoji: '🏠',
    correctWord: 'HOUSE',
    hint: '5 letters: H _ _ _ E',
  },
  {
    id: 7,
    questionNumber: 7,
    hindiMeaning: 'विद्यालय',
    pictureEmoji: '🏫',
    correctWord: 'SCHOOL',
    hint: '6 letters: S _ _ _ _ L',
  },
  {
    id: 8,
    questionNumber: 8,
    hindiMeaning: 'बगीचा',
    pictureEmoji: '🌳',
    correctWord: 'GARDEN',
    hint: '6 letters: G _ _ _ _ N',
  },
  {
    id: 9,
    questionNumber: 9,
    hindiMeaning: 'तितली',
    pictureEmoji: '🦋',
    correctWord: 'BUTTERFLY',
    hint: '9 letters: B _ _ _ _ _ _ _ Y',
  },
  {
    id: 10,
    questionNumber: 10,
    hindiMeaning: 'शिक्षक',
    pictureEmoji: '👨‍🏫',
    correctWord: 'TEACHER',
    hint: '7 letters: T _ _ _ _ _ R',
  },
];

