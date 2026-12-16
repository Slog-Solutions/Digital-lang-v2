export interface ListeningPracticeQuestion {
  id: number;
  questionNumber: number;
  spokenWord: string;
  hindiMeaning: string;
  options: string[];
  correct: string;
  explanation: string;
}

export const LISTENING_PRACTICE_A1_VIDEO = {
  id: 'a1_u02_listening_practice_video',
  title: 'Listening Practice Masterclass Video: Listen and Identify the Correct Word',
  hindiTitle: 'सुनकर सही शब्द पहचानें (Listening Practice) मास्टरक्लास',
  description:
    'Develop sharp auditory recognition for English phonemes, minimal pairs, and sight words. Hear clear model native pronunciations and learn to distinguish closely sounding English words with precision.',
  duration: '18:10 min',
  primarySrc: '/videos/listening_practice_a1.mp4',
  secondarySrc: '/videos/listening_practice_masterclass.mp4',
  fallbackSrc: '/videos/a1_u02_listening.mp4',
};

export const LISTENING_PRACTICE_QUESTIONS: ListeningPracticeQuestion[] = [
  {
    id: 1,
    questionNumber: 1,
    spokenWord: 'Apple',
    hindiMeaning: 'सेब',
    options: ['Apply', 'Apple', 'April', 'People'],
    correct: 'Apple',
    explanation:
      'The spoken word is "Apple" (/ˈæp.əl/), which means "सेब". Note: "Apply" is /əˈplaɪ/, "April" is /ˈeɪ.prəl/, and "People" is /ˈpiː.pəl/.',
  },
  {
    id: 2,
    questionNumber: 2,
    spokenWord: 'Book',
    hindiMeaning: 'किताब',
    options: ['Look', 'Back', 'Book', 'Cook'],
    correct: 'Book',
    explanation:
      'The spoken word is "Book" (/bʊk/), meaning "किताब". Note: "Look" (/lʊk/), "Cook" (/kʊk/), and "Back" (/bæk/) have different initial consonants or vowel sounds.',
  },
  {
    id: 3,
    questionNumber: 3,
    spokenWord: 'Cat',
    hindiMeaning: 'बिल्ली',
    options: ['Cut', 'Cat', 'Cap', 'Can'],
    correct: 'Cat',
    explanation:
      'The spoken word is "Cat" (/kæt/), meaning "बिल्ली". "Cut" is /kʌt/ with a short "uh" sound, while "Cap" ends with /p/ and "Can" ends with /n/.',
  },
  {
    id: 4,
    questionNumber: 4,
    spokenWord: 'Ship',
    hindiMeaning: 'जहाज',
    options: ['Sheep', 'Shape', 'Ship', 'Shop'],
    correct: 'Ship',
    explanation:
      'The spoken word is "Ship" (/ʃɪp/), meaning "जहाज". Note the short /ɪ/ sound compared to long /iː/ in "Sheep" (/ʃiːp/), diphthong in "Shape" (/ʃeɪp/), and /ɒ/ in "Shop" (/ʃɒp/).',
  },
  {
    id: 5,
    questionNumber: 5,
    spokenWord: 'Pen',
    hindiMeaning: 'कलम',
    options: ['Pan', 'Pin', 'Pen', 'Pain'],
    correct: 'Pen',
    explanation:
      'The spoken word is "Pen" (/pen/), meaning "कलम". "Pan" has /æ/, "Pin" has /ɪ/, and "Pain" has the long diphthong /eɪ/.',
  },
  {
    id: 6,
    questionNumber: 6,
    spokenWord: 'Ball',
    hindiMeaning: 'गेंद',
    options: ['Bell', 'Ball', 'Bull', 'Bill'],
    correct: 'Ball',
    explanation:
      'The spoken word is "Ball" (/bɔːl/), meaning "गेंद". Notice "Bell" (/bel/), "Bull" (/bʊl/), and "Bill" (/bɪl/) all have distinct vowel centers.',
  },
  {
    id: 7,
    questionNumber: 7,
    spokenWord: 'Fish',
    hindiMeaning: 'मछली',
    options: ['Fish', 'Fresh', 'Wish', 'Dish'],
    correct: 'Fish',
    explanation:
      'The spoken word is "Fish" (/fɪʃ/), meaning "मछली". It rhymes with "Wish" and "Dish", but starts with the voiceless labiodental fricative /f/.',
  },
  {
    id: 8,
    questionNumber: 8,
    spokenWord: 'Chair',
    hindiMeaning: 'कुर्सी',
    options: ['Share', 'Cheer', 'Chair', 'Sheer'],
    correct: 'Chair',
    explanation:
      'The spoken word is "Chair" (/tʃeər/), meaning "कुर्सी". Note the affricate /tʃ/ sound (as in chair/cheer) vs fricative /ʃ/ in "Share" and "Sheer".',
  },
  {
    id: 9,
    questionNumber: 9,
    spokenWord: 'Tree',
    hindiMeaning: 'पेड़',
    options: ['Three', 'Free', 'Tree', 'Try'],
    correct: 'Tree',
    explanation:
      'The spoken word is "Tree" (/triː/), meaning "पेड़". Notice the /tr/ blend vs the unvoiced dental fricative /θr/ in "Three" and /fr/ in "Free".',
  },
  {
    id: 10,
    questionNumber: 10,
    spokenWord: 'Milk',
    hindiMeaning: 'दूध',
    options: ['Silk', 'Milk', 'Melt', 'Meal'],
    correct: 'Milk',
    explanation:
      'The spoken word is "Milk" (/mɪlk/), meaning "दूध". "Silk" begins with /s/, "Melt" ends with /lt/, and "Meal" has a long vowel /miːl/.',
  },
  {
    id: 11,
    questionNumber: 11,
    spokenWord: 'Sun',
    hindiMeaning: 'सूरज',
    options: ['Son', 'Soon', 'Sun', 'Sin'],
    correct: 'Sun',
    explanation:
      'The spoken word is "Sun" (/sʌn/), meaning "सूरज". Note: "Son" and "Sun" are homophones (sound identical), but in this context "Sun" is the celestial object (सूरज).',
  },
  {
    id: 12,
    questionNumber: 12,
    spokenWord: 'House',
    hindiMeaning: 'घर',
    options: ['Horse', 'House', 'Mouse', 'Hope'],
    correct: 'House',
    explanation:
      'The spoken word is "House" (/haʊs/), meaning "घर". "Horse" is /hɔːs/, "Mouse" is /maʊs/, and "Hope" is /həʊp/.',
  },
  {
    id: 13,
    questionNumber: 13,
    spokenWord: 'Orange',
    hindiMeaning: 'संतरा',
    options: ['Arrange', 'Orange', 'Origin', 'Engine'],
    correct: 'Orange',
    explanation:
      'The spoken word is "Orange" (/ˈɒr.ɪndʒ/), meaning "संतरा". "Arrange" is /əˈreɪndʒ/, "Origin" is /ˈɒr.ɪ.dʒɪn/, and "Engine" is /ˈen.dʒɪn/.',
  },
  {
    id: 14,
    questionNumber: 14,
    spokenWord: 'Garden',
    hindiMeaning: 'बगीचा',
    options: ['Golden', 'Garden', 'Guardian', 'Gordon'],
    correct: 'Garden',
    explanation:
      'The spoken word is "Garden" (/ˈɡɑː.dən/), meaning "बगीचा". "Golden" is /ˈɡəʊl.dən/, "Guardian" is /ˈɡɑː.di.ən/, and "Gordon" is /ˈɡɔː.dən/.',
  },
  {
    id: 15,
    questionNumber: 15,
    spokenWord: 'School',
    hindiMeaning: 'विद्यालय',
    options: ['Schedule', 'School', 'Scholar', 'Skull'],
    correct: 'School',
    explanation:
      'The spoken word is "School" (/skuːl/), meaning "विद्यालय". "Schedule" is /ˈʃedʒ.uːl/ or /ˈskedʒ.uːl/, "Scholar" is /ˈskɒl.ər/, and "Skull" is /skʌl/.',
  },
];

