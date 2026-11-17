export interface BilingualExample {
  en: string;
  hi: string;
}

export interface SentenceTypeGroup {
  number: number;
  title: string;
  examples: BilingualExample[];
}

export interface CorrectnessExample {
  incorrect: string;
  correct: string;
}

export interface ArrangeWordItem {
  id: number;
  jumbled: string;
  answer: string;
  acceptedAnswers: string[];
}

export interface OwnSentenceWord {
  word: string;
  hindi: string;
}

export interface SentenceMcqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C'; text: string }>;
  correctOption: 'A' | 'B' | 'C';
}

export const SENTENCE_INTRO_EXAMPLES: BilingualExample[] = [
  { en: 'I am a student.', hi: 'मैं एक विद्यार्थी हूँ।' },
  { en: 'She is happy.', hi: 'वह खुश है।' },
  { en: 'He plays cricket.', hi: 'वह क्रिकेट खेलता है।' },
  { en: 'We go to school.', hi: 'हम स्कूल जाते हैं।' },
];

export const SENTENCE_STRUCTURE_PARTS = [
  {
    part: 'Subject',
    descEn: 'Who is doing the action?',
    descHi: 'काम कौन कर रहा है?',
  },
  {
    part: 'Verb',
    descEn: 'What is the action?',
    descHi: 'काम क्या हो रहा है?',
  },
  {
    part: 'Object',
    descEn: 'What receives the action?',
    descHi: 'काम किस पर हो रहा है?',
  },
];

export const SENTENCE_TYPES: SentenceTypeGroup[] = [
  {
    number: 1,
    title: 'Positive Sentences (सकारात्मक वाक्य)',
    examples: [
      { en: 'I like tea.', hi: 'मुझे चाय पसंद है।' },
      { en: 'She is a teacher.', hi: 'वह एक शिक्षिका है।' },
      { en: 'They play football.', hi: 'वे फुटबॉल खेलते हैं।' },
    ],
  },
  {
    number: 2,
    title: 'Negative Sentences (नकारात्मक वाक्य)',
    examples: [
      { en: 'I do not like tea.', hi: 'मुझे चाय पसंद नहीं है।' },
      { en: 'She is not a teacher.', hi: 'वह शिक्षिका नहीं है।' },
      { en: 'They do not play football.', hi: 'वे फुटबॉल नहीं खेलते हैं।' },
    ],
  },
  {
    number: 3,
    title: 'Interrogative Sentences (प्रश्नवाचक वाक्य)',
    examples: [
      { en: 'Do you like tea?', hi: 'क्या आपको चाय पसंद है?' },
      { en: 'Is she a teacher?', hi: 'क्या वह शिक्षिका है?' },
      { en: 'Where do you live?', hi: 'आप कहाँ रहते हैं?' },
    ],
  },
  {
    number: 4,
    title: 'Imperative Sentences (आज्ञासूचक वाक्य)',
    examples: [
      { en: 'Open the door.', hi: 'दरवाजा खोलो।' },
      { en: 'Please sit down.', hi: 'कृपया बैठ जाइए।' },
      { en: "Don't make noise.", hi: 'शोर मत करो।' },
    ],
  },
];

export const SENTENCE_WRITING_RULES: string[] = [
  'Start every sentence with a capital letter.',
  'Use words in the correct order.',
  'Every sentence should have a complete meaning.',
  'Use the correct verb.',
  'End a statement with a full stop (.).',
  'Use a question mark (?) for questions.',
];

export const RULE_COMPARISON_EXAMPLES: CorrectnessExample[] = [
  { incorrect: 'i am student', correct: 'I am a student.' },
  { incorrect: 'She go to school.', correct: 'She goes to school.' },
  { incorrect: 'Playing I cricket.', correct: 'I am playing cricket.' },
];

export const ARRANGE_WORDS_ITEMS: ArrangeWordItem[] = [
  {
    id: 1,
    jumbled: 'student / am / I / a',
    answer: 'I am a student.',
    acceptedAnswers: ['i am a student'],
  },
  {
    id: 2,
    jumbled: 'school / goes / she / to',
    answer: 'She goes to school.',
    acceptedAnswers: ['she goes to school'],
  },
  {
    id: 3,
    jumbled: 'cricket / playing / are / they',
    answer: 'They are playing cricket.',
    acceptedAnswers: ['they are playing cricket'],
  },
  {
    id: 4,
    jumbled: 'is / my / this / book',
    answer: 'This is my book.',
    acceptedAnswers: ['this is my book'],
  },
  {
    id: 5,
    jumbled: 'like / I / English',
    answer: 'I like English.',
    acceptedAnswers: ['i like english'],
  },
  {
    id: 6,
    jumbled: 'mother / cooking / is / my',
    answer: 'My mother is cooking.',
    acceptedAnswers: ['my mother is cooking'],
  },
  {
    id: 7,
    jumbled: 'every day / exercise / I',
    answer: 'I exercise every day.',
    acceptedAnswers: ['i exercise every day', 'every day i exercise'],
  },
  {
    id: 8,
    jumbled: 'lives / Dehradun / in / Rahul',
    answer: 'Rahul lives in Dehradun.',
    acceptedAnswers: ['rahul lives in dehradun'],
  },
];

export const OWN_SENTENCE_WORDS: OwnSentenceWord[] = [
  { word: 'School', hindi: 'विद्यालय' },
  { word: 'Teacher', hindi: 'शिक्षक' },
  { word: 'Family', hindi: 'परिवार' },
  { word: 'Beautiful', hindi: 'सुंदर' },
  { word: 'Happy', hindi: 'खुश' },
  { word: 'Computer', hindi: 'कंप्यूटर' },
  { word: 'Friend', hindi: 'मित्र' },
  { word: 'Morning', hindi: 'सुबह' },
  { word: 'Food', hindi: 'भोजन' },
  { word: 'Learning', hindi: 'सीखना' },
];

export const SENTENCE_ASSESSMENT_MCQS: SentenceMcqItem[] = [
  {
    id: 1,
    question: 'Which sentence is correct?',
    options: [
      { id: 'A', text: 'i am happy.' },
      { id: 'B', text: 'I am happy.' },
      { id: 'C', text: 'I Happy am.' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: 'Choose the correct sentence.',
    options: [
      { id: 'A', text: 'She go to school.' },
      { id: 'B', text: 'She goes to school.' },
      { id: 'C', text: 'She going school.' },
    ],
    correctOption: 'B',
  },
  {
    id: 3,
    question: 'Which punctuation mark ends a question?',
    options: [
      { id: 'A', text: 'Full stop (.)' },
      { id: 'B', text: 'Comma (,)' },
      { id: 'C', text: 'Question mark (?)' },
    ],
    correctOption: 'C',
  },
  {
    id: 4,
    question: 'Choose the correct negative sentence.',
    options: [
      { id: 'A', text: 'I not like tea.' },
      { id: 'B', text: 'I do not like tea.' },
      { id: 'C', text: 'I no like tea.' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: "Arrange the words: 'is / he / playing / football'",
    options: [
      { id: 'A', text: 'He is playing football.' },
      { id: 'B', text: 'Playing he football is.' },
      { id: 'C', text: 'Football playing is he.' },
    ],
    correctOption: 'A',
  },
];

