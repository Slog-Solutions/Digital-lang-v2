export interface HaveHasUsageRow {
  subject: string;
  hindi: string;
}

export interface BilingualExample {
  en: string;
  hi: string;
}

export interface StructureRow {
  subject: string;
  structure: string;
}

export interface ShortAnswerRow {
  question: string;
  answer: string;
}

export interface FillBlankItem {
  id: number;
  before: string;
  after: string;
  answer: 'Have' | 'Has';
}

export interface HaveHasMcqItem {
  id: number;
  question: string;
  options: Array<{
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
  }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const HAVE_HAS_VIDEO = {
  title: 'Have and Has Masterclass',
  hindiTitle: 'Have और Has का सही प्रयोग (Possession & Helping Verbs)',
  duration: '15:00',
  instructor: 'Digital Language Lab Masterclass',
  videoUrl: '', // Placeholder for uploaded or streamed video URL
  description:
    'Watch this masterclass to understand Have and Has for possession, affirmative, negative, and interrogative sentences with English-Hindi examples.',
};

export const INTRO_EXAMPLES: BilingualExample[] = [
  { en: 'I have a book.', hi: 'मेरे पास एक किताब है।' },
  { en: 'She has a pen.', hi: 'उसके पास एक पेन है।' },
  { en: 'They have a car.', hi: 'उनके पास एक कार है।' },
];

export const HAVE_SUBJECTS: HaveHasUsageRow[] = [
  { subject: 'I', hindi: 'मैं' },
  { subject: 'We', hindi: 'हम' },
  { subject: 'You', hindi: 'तुम / आप' },
  { subject: 'They', hindi: 'वे' },
  { subject: 'He and I', hindi: 'वह और मैं' },
  { subject: 'Plural nouns', hindi: 'बहुवचन' },
];

export const HAVE_EXAMPLES: BilingualExample[] = [
  { en: 'I have a mobile.', hi: 'मेरे पास मोबाइल है।' },
  { en: 'We have a house.', hi: 'हमारे पास एक घर है।' },
  { en: 'You have a beautiful bag.', hi: 'तुम्हारे पास एक सुंदर बैग है।' },
  { en: 'They have two dogs.', hi: 'उनके पास दो कुत्ते हैं।' },
  { en: 'My friends have bicycles.', hi: 'मेरे दोस्तों के पास साइकिलें हैं।' },
];

export const HAS_SUBJECTS: HaveHasUsageRow[] = [
  { subject: 'He', hindi: 'वह (लड़का)' },
  { subject: 'She', hindi: 'वह (लड़की)' },
  { subject: 'It', hindi: 'यह / वह (वस्तु या जानवर)' },
  { subject: 'Singular name', hindi: 'एक व्यक्ति का नाम' },
  { subject: 'Singular noun', hindi: 'एकवचन संज्ञा' },
];

export const HAS_EXAMPLES: BilingualExample[] = [
  { en: 'He has a laptop.', hi: 'उसके पास एक लैपटॉप है।' },
  { en: 'She has a new dress.', hi: 'उसके पास एक नई ड्रेस है।' },
  { en: 'It has four legs.', hi: 'इसके चार पैर हैं।' },
  { en: 'Rahul has a bicycle.', hi: 'राहुल के पास एक साइकिल है।' },
  { en: 'My brother has a car.', hi: 'मेरे भाई के पास एक कार है।' },
];

export const NEGATIVE_STRUCTURES: StructureRow[] = [
  { subject: 'I, We, You, They', structure: 'Do not have' },
  { subject: 'He, She, It', structure: 'Does not have' },
];

export const NEGATIVE_EXAMPLES: BilingualExample[] = [
  { en: 'I do not have a car.', hi: 'मेरे पास कार नहीं है।' },
  { en: 'We do not have money.', hi: 'हमारे पास पैसे नहीं हैं।' },
  { en: 'They do not have books.', hi: 'उनके पास किताबें नहीं हैं।' },
  { en: 'He does not have a bike.', hi: 'उसके पास बाइक नहीं है।' },
  { en: 'She does not have a phone.', hi: 'उसके पास फोन नहीं है।' },
];

export const INTERROGATIVE_STRUCTURES: StructureRow[] = [
  { subject: 'I, We, You, They', structure: 'Do + subject + have?' },
  { subject: 'He, She, It', structure: 'Does + subject + have?' },
];

export const INTERROGATIVE_EXAMPLES: BilingualExample[] = [
  { en: 'Do you have a pen?', hi: 'क्या तुम्हारे पास पेन है?' },
  { en: 'Do they have a car?', hi: 'क्या उनके पास कार है?' },
  { en: 'Does he have a laptop?', hi: 'क्या उसके पास लैपटॉप है?' },
  { en: 'Does she have a sister?', hi: 'क्या उसकी बहन है?' },
  { en: 'Does Rahul have a mobile?', hi: 'क्या राहुल के पास मोबाइल है?' },
];

export const SHORT_ANSWERS: ShortAnswerRow[] = [
  { question: 'Do you have a pen?', answer: 'Yes, I do.' },
  { question: 'Do they have a car?', answer: "No, they don't." },
  { question: 'Does he have a bike?', answer: 'Yes, he does.' },
  { question: 'Does she have a book?', answer: "No, she doesn't." },
];

export const FILL_IN_THE_BLANKS: FillBlankItem[] = [
  { id: 1, before: 'I', after: 'a book.', answer: 'Have' },
  { id: 2, before: 'She', after: 'a beautiful dress.', answer: 'Has' },
  { id: 3, before: 'They', after: 'a big house.', answer: 'Have' },
  { id: 4, before: 'He', after: 'a new phone.', answer: 'Has' },
  { id: 5, before: 'We', after: 'two computers.', answer: 'Have' },
  { id: 6, before: 'Rahul', after: 'a bicycle.', answer: 'Has' },
  { id: 7, before: 'You', after: 'a good friend.', answer: 'Have' },
  { id: 8, before: 'My mother', after: 'a car.', answer: 'Has' },
  { id: 9, before: 'The dog', after: 'a long tail.', answer: 'Has' },
  { id: 10, before: 'My friends', after: 'footballs.', answer: 'Have' },
];

export const HAVE_HAS_MCQS: HaveHasMcqItem[] = [
  {
    id: 1,
    question: 'I _____ a pen.',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Have' },
      { id: 'C', text: 'Having' },
      { id: 'D', text: 'Had' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: 'She _____ a new phone.',
    options: [
      { id: 'A', text: 'Have' },
      { id: 'B', text: 'Having' },
      { id: 'C', text: 'Has' },
      { id: 'D', text: 'Had' },
    ],
    correctOption: 'C',
  },
  {
    id: 3,
    question: 'They _____ two houses.',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Have' },
      { id: 'C', text: 'Having' },
      { id: 'D', text: 'Is' },
    ],
    correctOption: 'B',
  },
  {
    id: 4,
    question: 'He _____ a brother.',
    options: [
      { id: 'A', text: 'Have' },
      { id: 'B', text: 'Has' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Am' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: 'We _____ a classroom.',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Is' },
      { id: 'C', text: 'Have' },
      { id: 'D', text: 'Does' },
    ],
    correctOption: 'C',
  },
  {
    id: 6,
    question: 'My father _____ a car.',
    options: [
      { id: 'A', text: 'Have' },
      { id: 'B', text: 'Has' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Do' },
    ],
    correctOption: 'B',
  },
  {
    id: 7,
    question: 'Does she _____ a laptop?',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Have' },
      { id: 'C', text: 'Having' },
      { id: 'D', text: 'Had' },
    ],
    correctOption: 'B',
  },
  {
    id: 8,
    question: 'He does not _____ a bike.',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Have' },
      { id: 'C', text: 'Having' },
      { id: 'D', text: 'Is' },
    ],
    correctOption: 'B',
  },
  {
    id: 9,
    question: '_____ you have a mobile?',
    options: [
      { id: 'A', text: 'Does' },
      { id: 'B', text: 'Has' },
      { id: 'C', text: 'Do' },
      { id: 'D', text: 'Is' },
    ],
    correctOption: 'C',
  },
  {
    id: 10,
    question: 'My friends _____ many books.',
    options: [
      { id: 'A', text: 'Has' },
      { id: 'B', text: 'Have' },
      { id: 'C', text: 'Does' },
      { id: 'D', text: 'Is' },
    ],
    correctOption: 'B',
  },
];

