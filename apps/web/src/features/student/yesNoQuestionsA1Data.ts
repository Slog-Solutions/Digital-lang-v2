export interface BilingualExample {
  en: string;
  hi: string;
}

export interface HelpingVerbRow {
  verb: string;
  hindi: string;
}

export interface GrammarRuleSection {
  number: number;
  title: string;
  structure: string;
  notes?: string[];
  examples: BilingualExample[];
}

export interface ShortAnswerRow {
  question: string;
  yesAnswer: string;
  noAnswer: string;
}

export interface YesNoMcqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const YES_NO_INTRO_EXAMPLES: BilingualExample[] = [
  { en: 'Are you a student?', hi: 'क्या आप विद्यार्थी हैं?' },
  { en: 'Do you like tea?', hi: 'क्या आपको चाय पसंद है?' },
  { en: 'Is he your brother?', hi: 'क्या वह आपका भाई है?' },
  { en: 'Can you swim?', hi: 'क्या आप तैर सकते हैं?' },
];

export const HELPING_VERBS_TABLE: HelpingVerbRow[] = [
  { verb: 'Is', hindi: 'है' },
  { verb: 'Am', hindi: 'हूँ' },
  { verb: 'Are', hindi: 'हैं / हो' },
  { verb: 'Was', hindi: 'था' },
  { verb: 'Were', hindi: 'थे' },
  { verb: 'Do', hindi: 'क्या (सहायक क्रिया)' },
  { verb: 'Does', hindi: 'क्या (सहायक क्रिया)' },
  { verb: 'Did', hindi: 'क्या (सहायक क्रिया)' },
  { verb: 'Has', hindi: 'है / रखा है' },
  { verb: 'Have', hindi: 'है / रखा है' },
  { verb: 'Can', hindi: 'सकता है' },
  { verb: 'Will', hindi: 'करेगा / होगा' },
];

export const YES_NO_STRUCTURE_SECTIONS: GrammarRuleSection[] = [
  {
    number: 3,
    title: 'Questions with Is, Am, Are',
    structure: 'Is / Am / Are + Subject + Other Words + ?',
    examples: [
      { en: 'Are you happy?', hi: 'क्या आप खुश हैं?' },
      { en: 'Is he a teacher?', hi: 'क्या वह शिक्षक है?' },
      { en: 'Are they students?', hi: 'क्या वे विद्यार्थी हैं?' },
      { en: 'Am I right?', hi: 'क्या मैं सही हूँ?' },
      { en: 'Is she your sister?', hi: 'क्या वह आपकी बहन है?' },
    ],
  },
  {
    number: 4,
    title: 'Questions with Do and Does',
    structure: 'Do / Does + Subject + Verb (First Form) + Other Words + ?',
    notes: [
      'Do: I, We, You, They and plural subjects.',
      'Does: He, She, It and singular subjects.',
    ],
    examples: [
      { en: 'Do you play cricket?', hi: 'क्या आप क्रिकेट खेलते हैं?' },
      { en: 'Do they speak English?', hi: 'क्या वे अंग्रेज़ी बोलते हैं?' },
      { en: 'Does he go to school?', hi: 'क्या वह स्कूल जाता है?' },
      { en: 'Does she cook food?', hi: 'क्या वह खाना बनाती है?' },
      { en: 'Do we need water?', hi: 'क्या हमें पानी चाहिए?' },
    ],
  },
  {
    number: 5,
    title: 'Questions with Did',
    structure: 'Did + Subject + Verb (First Form) + Other Words + ?',
    examples: [
      { en: 'Did you eat food?', hi: 'क्या आपने खाना खाया?' },
      { en: 'Did he call you?', hi: 'क्या उसने आपको फोन किया?' },
      { en: 'Did she go to school?', hi: 'क्या वह स्कूल गई?' },
      { en: 'Did they play cricket?', hi: 'क्या उन्होंने क्रिकेट खेला?' },
      { en: 'Did you watch the movie?', hi: 'क्या आपने फिल्म देखी?' },
    ],
  },
  {
    number: 6,
    title: 'Questions with Can and Will',
    structure: 'Can / Will + Subject + Verb (First Form) + Other Words + ?',
    examples: [
      { en: 'Can you speak English?', hi: 'क्या आप अंग्रेज़ी बोल सकते हैं?' },
      { en: 'Can he drive a car?', hi: 'क्या वह कार चला सकता है?' },
      { en: 'Can she dance?', hi: 'क्या वह नाच सकती है?' },
      { en: 'Will you come tomorrow?', hi: 'क्या आप कल आएँगे?' },
      { en: 'Will they help us?', hi: 'क्या वे हमारी मदद करेंगे?' },
    ],
  },
];

export const SHORT_ANSWER_TABLE: ShortAnswerRow[] = [
  { question: 'Are you happy?', yesAnswer: 'Yes, I am.', noAnswer: 'No, I am not.' },
  { question: 'Is he a teacher?', yesAnswer: 'Yes, he is.', noAnswer: "No, he isn't." },
  { question: 'Do you play cricket?', yesAnswer: 'Yes, I do.', noAnswer: "No, I don't." },
  { question: 'Does she sing?', yesAnswer: 'Yes, she does.', noAnswer: "No, she doesn't." },
  { question: 'Did you eat?', yesAnswer: 'Yes, I did.', noAnswer: "No, I didn't." },
  { question: 'Can you swim?', yesAnswer: 'Yes, I can.', noAnswer: "No, I can't." },
];

export const YES_NO_MCQS: YesNoMcqItem[] = [
  {
    id: 1,
    question: '______ you a student?',
    options: [
      { id: 'A', text: 'Is' },
      { id: 'B', text: 'Are' },
      { id: 'C', text: 'Am' },
      { id: 'D', text: 'Does' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: '______ he play cricket?',
    options: [
      { id: 'A', text: 'Do' },
      { id: 'B', text: 'Is' },
      { id: 'C', text: 'Does' },
      { id: 'D', text: 'Are' },
    ],
    correctOption: 'C',
  },
  {
    id: 3,
    question: '______ she your sister?',
    options: [
      { id: 'A', text: 'Is' },
      { id: 'B', text: 'Do' },
      { id: 'C', text: 'Does' },
      { id: 'D', text: 'Am' },
    ],
    correctOption: 'A',
  },
  {
    id: 4,
    question: '______ they speak English?',
    options: [
      { id: 'A', text: 'Does' },
      { id: 'B', text: 'Is' },
      { id: 'C', text: 'Do' },
      { id: 'D', text: 'Am' },
    ],
    correctOption: 'C',
  },
  {
    id: 5,
    question: '______ you go to school yesterday?',
    options: [
      { id: 'A', text: 'Do' },
      { id: 'B', text: 'Does' },
      { id: 'C', text: 'Did' },
      { id: 'D', text: 'Are' },
    ],
    correctOption: 'C',
  },
  {
    id: 6,
    question: '______ you swim?',
    options: [
      { id: 'A', text: 'Can' },
      { id: 'B', text: 'Does' },
      { id: 'C', text: 'Is' },
      { id: 'D', text: 'Do' },
    ],
    correctOption: 'A',
  },
  {
    id: 7,
    question: '______ she cook food?',
    options: [
      { id: 'A', text: 'Do' },
      { id: 'B', text: 'Does' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Am' },
    ],
    correctOption: 'B',
  },
  {
    id: 8,
    question: '______ they happy?',
    options: [
      { id: 'A', text: 'Is' },
      { id: 'B', text: 'Am' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Does' },
    ],
    correctOption: 'C',
  },
  {
    id: 9,
    question: '______ he call you yesterday?',
    options: [
      { id: 'A', text: 'Does' },
      { id: 'B', text: 'Did' },
      { id: 'C', text: 'Do' },
      { id: 'D', text: 'Is' },
    ],
    correctOption: 'B',
  },
  {
    id: 10,
    question: '______ you come tomorrow?',
    options: [
      { id: 'A', text: 'Will' },
      { id: 'B', text: 'Does' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Did' },
    ],
    correctOption: 'A',
  },
  {
    id: 11,
    question: 'Choose the correct answer: "Are you hungry?"',
    options: [
      { id: 'A', text: 'Yes, I is.' },
      { id: 'B', text: 'Yes, I am.' },
      { id: 'C', text: 'Yes, I do.' },
      { id: 'D', text: 'Yes, I does.' },
    ],
    correctOption: 'B',
  },
  {
    id: 12,
    question: 'Choose the correct answer: "Does he work here?"',
    options: [
      { id: 'A', text: 'Yes, he do.' },
      { id: 'B', text: 'Yes, he does.' },
      { id: 'C', text: 'Yes, he is.' },
      { id: 'D', text: 'Yes, he did.' },
    ],
    correctOption: 'B',
  },
  {
    id: 13,
    question: 'Which is the correct question?',
    options: [
      { id: 'A', text: 'Does she likes tea?' },
      { id: 'B', text: 'Do she like tea?' },
      { id: 'C', text: 'Does she like tea?' },
      { id: 'D', text: 'Is she like tea?' },
    ],
    correctOption: 'C',
  },
  {
    id: 14,
    question: 'Which is the correct question?',
    options: [
      { id: 'A', text: 'Did you went there?' },
      { id: 'B', text: 'Did you go there?' },
      { id: 'C', text: 'Do you went there?' },
      { id: 'D', text: 'Are you go there?' },
    ],
    correctOption: 'B',
  },
  {
    id: 15,
    question: '______ I late?',
    options: [
      { id: 'A', text: 'Am' },
      { id: 'B', text: 'Is' },
      { id: 'C', text: 'Are' },
      { id: 'D', text: 'Does' },
    ],
    correctOption: 'A',
  },
  {
    id: 16,
    question: '______ your parents work here?',
    options: [
      { id: 'A', text: 'Does' },
      { id: 'B', text: 'Is' },
      { id: 'C', text: 'Do' },
      { id: 'D', text: 'Am' },
    ],
    correctOption: 'C',
  },
  {
    id: 17,
    question: 'Choose the correct answer: "Can you drive?"',
    options: [
      { id: 'A', text: 'Yes, I do.' },
      { id: 'B', text: 'Yes, I can.' },
      { id: 'C', text: 'Yes, I am.' },
      { id: 'D', text: 'Yes, I did.' },
    ],
    correctOption: 'B',
  },
  {
    id: 18,
    question: '______ it raining?',
    options: [
      { id: 'A', text: 'Are' },
      { id: 'B', text: 'Do' },
      { id: 'C', text: 'Is' },
      { id: 'D', text: 'Does' },
    ],
    correctOption: 'C',
  },
  {
    id: 19,
    question: '______ we start the class now?',
    options: [
      { id: 'A', text: 'Can' },
      { id: 'B', text: 'Does' },
      { id: 'C', text: 'Is' },
      { id: 'D', text: 'Did' },
    ],
    correctOption: 'A',
  },
  {
    id: 20,
    question: 'Choose the correct question.',
    options: [
      { id: 'A', text: 'Are he your friend?' },
      { id: 'B', text: 'Do he your friend?' },
      { id: 'C', text: 'Is he your friend?' },
      { id: 'D', text: 'Does he your friend?' },
    ],
    correctOption: 'C',
  },
];

