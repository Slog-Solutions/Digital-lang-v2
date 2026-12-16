export interface WordItem {
  englishWord: string;
  howToRead: string;
  hindiMeaning: string;
}

export interface SentenceItem {
  englishSentence: string;
  hindiMeaning: string;
}

export interface ReadingPracticeItem {
  id: string;
  title: string;
  hindiTitle: string;
  englishText: string;
  hindiText: string;
}

export interface SimpleWordQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct: string;
  explanation: string;
}

export const SIMPLE_WORD_READING_MASTERCLASS_VIDEO = {
  id: 'a1_u02_simple_word_reading_video',
  title: 'Simple Word Reading Masterclass Video',
  hindiTitle: 'सरल शब्द पठन (Simple Word Reading) मास्टरक्लास',
  description:
    'Master reading two-letter, three-letter, four-letter, and five-letter everyday English words, practice sentence fluency, and build reading comprehension.',
  duration: '18:30 min',
  primarySrc: '/videos/simple_word_reading.mp4',
  secondarySrc: '/videos/simple_words_masterclass.mp4',
  fallbackSrc: '/videos/a1_u02_words.mp4',
};

// 1. Two-Letter Words (दो अक्षरों वाले शब्द)
export const TWO_LETTER_WORDS: WordItem[] = [
  { englishWord: 'Am', howToRead: 'ऐम', hindiMeaning: 'हूँ' },
  { englishWord: 'An', howToRead: 'ऐन', hindiMeaning: 'एक' },
  { englishWord: 'At', howToRead: 'ऐट', hindiMeaning: 'पर' },
  { englishWord: 'In', howToRead: 'इन', hindiMeaning: 'में' },
  { englishWord: 'Is', howToRead: 'इज़', hindiMeaning: 'है' },
  { englishWord: 'It', howToRead: 'इट', hindiMeaning: 'यह' },
  { englishWord: 'On', howToRead: 'ऑन', hindiMeaning: 'पर' },
  { englishWord: 'Up', howToRead: 'अप', hindiMeaning: 'ऊपर' },
  { englishWord: 'Us', howToRead: 'अस', hindiMeaning: 'हमें' },
  { englishWord: 'My', howToRead: 'माई', hindiMeaning: 'मेरा' },
  { englishWord: 'Me', howToRead: 'मी', hindiMeaning: 'मुझे' },
  { englishWord: 'No', howToRead: 'नो', hindiMeaning: 'नहीं' },
];

// 2. Three-Letter Words (तीन अक्षरों वाले शब्द)
export const THREE_LETTER_WORDS: WordItem[] = [
  { englishWord: 'Cat', howToRead: 'कैट', hindiMeaning: 'बिल्ली' },
  { englishWord: 'Bat', howToRead: 'बैट', hindiMeaning: 'बल्ला' },
  { englishWord: 'Rat', howToRead: 'रैट', hindiMeaning: 'चूहा' },
  { englishWord: 'Sun', howToRead: 'सन', hindiMeaning: 'सूरज' },
  { englishWord: 'Run', howToRead: 'रन', hindiMeaning: 'दौड़ना' },
  { englishWord: 'Pen', howToRead: 'पेन', hindiMeaning: 'कलम' },
  { englishWord: 'Hen', howToRead: 'हेन', hindiMeaning: 'मुर्गी' },
  { englishWord: 'Ten', howToRead: 'टेन', hindiMeaning: 'दस' },
  { englishWord: 'Dog', howToRead: 'डॉग', hindiMeaning: 'कुत्ता' },
  { englishWord: 'Bag', howToRead: 'बैग', hindiMeaning: 'थैला' },
  { englishWord: 'Cup', howToRead: 'कप', hindiMeaning: 'प्याला' },
  { englishWord: 'Bus', howToRead: 'बस', hindiMeaning: 'बस' },
  { englishWord: 'Hat', howToRead: 'हैट', hindiMeaning: 'टोपी' },
  { englishWord: 'Fan', howToRead: 'फैन', hindiMeaning: 'पंखा' },
  { englishWord: 'Bed', howToRead: 'बेड', hindiMeaning: 'बिस्तर' },
  { englishWord: 'Red', howToRead: 'रेड', hindiMeaning: 'लाल' },
  { englishWord: 'Box', howToRead: 'बॉक्स', hindiMeaning: 'डिब्बा' },
  { englishWord: 'Map', howToRead: 'मैप', hindiMeaning: 'नक्शा' },
  { englishWord: 'Fox', howToRead: 'फॉक्स', hindiMeaning: 'लोमड़ी' },
  { englishWord: 'Leg', howToRead: 'लेग', hindiMeaning: 'पैर' },
];

// 3. Four-Letter Words (चार अक्षरों वाले शब्द)
export const FOUR_LETTER_WORDS: WordItem[] = [
  { englishWord: 'Book', howToRead: 'बुक', hindiMeaning: 'किताब' },
  { englishWord: 'Ball', howToRead: 'बॉल', hindiMeaning: 'गेंद' },
  { englishWord: 'Fish', howToRead: 'फिश', hindiMeaning: 'मछली' },
  { englishWord: 'Milk', howToRead: 'मिल्क', hindiMeaning: 'दूध' },
  { englishWord: 'Hand', howToRead: 'हैंड', hindiMeaning: 'हाथ' },
  { englishWord: 'Land', howToRead: 'लैंड', hindiMeaning: 'जमीन' },
  { englishWord: 'Door', howToRead: 'डोर', hindiMeaning: 'दरवाजा' },
  { englishWord: 'Tree', howToRead: 'ट्री', hindiMeaning: 'पेड़' },
  { englishWord: 'Moon', howToRead: 'मून', hindiMeaning: 'चाँद' },
  { englishWord: 'Star', howToRead: 'स्टार', hindiMeaning: 'तारा' },
  { englishWord: 'Bird', howToRead: 'बर्ड', hindiMeaning: 'पक्षी' },
  { englishWord: 'Cake', howToRead: 'केक', hindiMeaning: 'केक' },
  { englishWord: 'King', howToRead: 'किंग', hindiMeaning: 'राजा' },
  { englishWord: 'Name', howToRead: 'नेम', hindiMeaning: 'नाम' },
  { englishWord: 'Face', howToRead: 'फेस', hindiMeaning: 'चेहरा' },
  { englishWord: 'Road', howToRead: 'रोड', hindiMeaning: 'सड़क' },
  { englishWord: 'Rain', howToRead: 'रेन', hindiMeaning: 'बारिश' },
  { englishWord: 'Chair', howToRead: 'चेयर', hindiMeaning: 'कुर्सी' },
];

// 4. Five-Letter Words (पाँच अक्षरों वाले शब्द)
export const FIVE_LETTER_WORDS: WordItem[] = [
  { englishWord: 'Apple', howToRead: 'ऐपल', hindiMeaning: 'सेब' },
  { englishWord: 'Mango', howToRead: 'मैंगो', hindiMeaning: 'आम' },
  { englishWord: 'Chair', howToRead: 'चेयर', hindiMeaning: 'कुर्सी' },
  { englishWord: 'Table', howToRead: 'टेबल', hindiMeaning: 'मेज' },
  { englishWord: 'Water', howToRead: 'वॉटर', hindiMeaning: 'पानी' },
  { englishWord: 'House', howToRead: 'हाउस', hindiMeaning: 'घर' },
  { englishWord: 'Smile', howToRead: 'स्माइल', hindiMeaning: 'मुस्कान' },
  { englishWord: 'Happy', howToRead: 'हैप्पी', hindiMeaning: 'खुश' },
  { englishWord: 'Green', howToRead: 'ग्रीन', hindiMeaning: 'हरा' },
  { englishWord: 'Black', howToRead: 'ब्लैक', hindiMeaning: 'काला' },
  { englishWord: 'White', howToRead: 'व्हाइट', hindiMeaning: 'सफेद' },
  { englishWord: 'Bread', howToRead: 'ब्रेड', hindiMeaning: 'डबल रोटी' },
  { englishWord: 'Night', howToRead: 'नाइट', hindiMeaning: 'रात' },
  { englishWord: 'Light', howToRead: 'लाइट', hindiMeaning: 'रोशनी' },
  { englishWord: 'Plant', howToRead: 'प्लांट', hindiMeaning: 'पौधा' },
];

// 5. Read Simple English Sentences (आसान अंग्रेजी वाक्य पढ़ें)
export const SIMPLE_ENGLISH_SENTENCES: SentenceItem[] = [
  { englishSentence: 'I am a boy.', hindiMeaning: 'मैं एक लड़का हूँ।' },
  { englishSentence: 'I am a girl.', hindiMeaning: 'मैं एक लड़की हूँ।' },
  { englishSentence: 'This is a cat.', hindiMeaning: 'यह एक बिल्ली है।' },
  { englishSentence: 'That is a dog.', hindiMeaning: 'वह एक कुत्ता है।' },
  { englishSentence: 'I have a pen.', hindiMeaning: 'मेरे पास एक कलम है।' },
  { englishSentence: 'This is my bag.', hindiMeaning: 'यह मेरा बैग है।' },
  { englishSentence: 'The sun is hot.', hindiMeaning: 'सूरज गर्म है।' },
  { englishSentence: 'The sky is blue.', hindiMeaning: 'आसमान नीला है।' },
  { englishSentence: 'I like milk.', hindiMeaning: 'मुझे दूध पसंद है।' },
  { englishSentence: 'I eat an apple.', hindiMeaning: 'मैं एक सेब खाता/खाती हूँ।' },
  { englishSentence: 'The bird can fly.', hindiMeaning: 'पक्षी उड़ सकता है।' },
  { englishSentence: 'The fish can swim.', hindiMeaning: 'मछली तैर सकती है।' },
  { englishSentence: 'I go to school.', hindiMeaning: 'मैं स्कूल जाता/जाती हूँ।' },
  { englishSentence: 'My name is Rahul.', hindiMeaning: 'मेरा नाम राहुल है।' },
  { englishSentence: 'I am happy.', hindiMeaning: 'मैं खुश हूँ।' },
];

// 6. Small Reading Practice (छोटा पढ़ने का अभ्यास)
export const READING_PRACTICES: ReadingPracticeItem[] = [
  {
    id: 'my_family',
    title: 'Reading 1: My Family',
    hindiTitle: 'मेरा परिवार',
    englishText:
      'My name is Ravi. I have a small family. I live with my father, mother and sister. My father is a teacher. My mother is a doctor. I love my family.',
    hindiText:
      'मेरा नाम रवि है। मेरा एक छोटा परिवार है। मैं अपने पिता, माता और बहन के साथ रहता हूँ। मेरे पिता एक शिक्षक हैं। मेरी माता एक डॉक्टर हैं। मैं अपने परिवार से प्यार करता हूँ।',
  },
  {
    id: 'my_school',
    title: 'Reading 2: My School',
    hindiTitle: 'मेरा विद्यालय',
    englishText:
      'I go to school every day. My school is big. I have many friends. I read books and write in my notebook. I play with my friends. I love my school.',
    hindiText:
      'मैं रोज़ स्कूल जाता/जाती हूँ। मेरा स्कूल बड़ा है। मेरे कई दोस्त हैं। मैं किताबें पढ़ता हूँ और अपनी कॉपी में लिखता हूँ। मैं अपने दोस्तों के साथ खेलता हूँ। मुझे अपना स्कूल बहुत पसंद है।',
  },
];

// 7. Practice Quiz Questions (10 Questions matching user table exactly)
export const SIMPLE_WORD_QUIZ: SimpleWordQuizQuestion[] = [
  {
    id: 1,
    question: 'What is the Hindi meaning of Cat? (Cat का अर्थ क्या है?)',
    options: ['A. कुत्ता', 'B. बिल्ली', 'C. चूहा', 'D. घोड़ा'],
    correct: 'B. बिल्ली',
    explanation: 'Cat का हिंदी अर्थ "बिल्ली" होता है।',
  },
  {
    id: 2,
    question: 'Which English word means पानी?',
    options: ['A. Milk', 'B. Food', 'C. Water', 'D. Juice'],
    correct: 'C. Water',
    explanation: 'पानी को अंग्रेज़ी में "Water" कहते हैं।',
  },
  {
    id: 3,
    question: 'What is the Hindi meaning of Sun?',
    options: ['A. चाँद', 'B. तारा', 'C. सूरज', 'D. बादल'],
    correct: 'C. सूरज',
    explanation: 'Sun का हिंदी अर्थ "सूरज" होता है।',
  },
  {
    id: 4,
    question: 'Which word means किताब?',
    options: ['A. Book', 'B. Ball', 'C. Bag', 'D. Box'],
    correct: 'A. Book',
    explanation: 'किताब को अंग्रेज़ी में "Book" कहते हैं।',
  },
  {
    id: 5,
    question: 'What is the English word for आम?',
    options: ['A. Apple', 'B. Mango', 'C. Banana', 'D. Orange'],
    correct: 'B. Mango',
    explanation: 'आम को अंग्रेज़ी में "Mango" कहते हैं।',
  },
  {
    id: 6,
    question: 'Which word means कुर्सी?',
    options: ['A. Table', 'B. Door', 'C. Chair', 'D. Window'],
    correct: 'C. Chair',
    explanation: 'कुर्सी को अंग्रेज़ी में "Chair" कहते हैं।',
  },
  {
    id: 7,
    question: 'What is the Hindi meaning of Bird?',
    options: ['A. मछली', 'B. पक्षी', 'C. बिल्ली', 'D. कुत्ता'],
    correct: 'B. पक्षी',
    explanation: 'Bird का हिंदी अर्थ "पक्षी" (चिड़िया) होता है।',
  },
  {
    id: 8,
    question: 'Which word means लाल?',
    options: ['A. Blue', 'B. Green', 'C. Black', 'D. Red'],
    correct: 'D. Red',
    explanation: 'लाल रंग को अंग्रेज़ी में "Red" कहते हैं।',
  },
  {
    id: 9,
    question: 'What is the English word for दूध?',
    options: ['A. Milk', 'B. Water', 'C. Bread', 'D. Rice'],
    correct: 'A. Milk',
    explanation: 'दूध को अंग्रेज़ी में "Milk" कहते हैं।',
  },
  {
    id: 10,
    question: 'What is the Hindi meaning of Happy?',
    options: ['A. दुखी', 'B. खुश', 'C. गुस्सा', 'D. थका हुआ'],
    correct: 'B. खुश',
    explanation: 'Happy का हिंदी अर्थ "खुश" या "प्रसन्न" होता है।',
  },
];

