export interface HelpingVerbRule {
  subject: string;
  helpingVerb: string;
  hindiMeaning: string;
  exampleEn: string;
  exampleHi: string;
}

export interface ExampleGroup {
  verb: string;
  hindiMeaning: string;
  color: string;
  sentences: {
    en: string;
    hi: string;
  }[];
}

export interface SentencePair {
  positive: string;
  negative: string;
  hindi: string;
}

export interface QuestionSentenceItem {
  question: string;
  hindiMeaning: string;
}

export interface AmIsAreQuizQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    text: string;
  }[];
  correctAnswer: string; // 'A' | 'B' | 'C' | 'D'
  explanationEn: string;
  explanationHi: string;
}

export const AM_IS_ARE_VIDEO = {
  title: 'Is, Am, Are (हूँ, है, हैं) Masterclass',
  hindiTitle: 'सहायक क्रियाओं (Helping Verbs) का सही और आसान प्रयोग',
  duration: '16:15',
  instructor: 'Digital Language Lab Expert Masterclass',
  videoUrl: '', // Placeholder for video
  description:
    'Learn how to use Is, Am, and Are with different subjects, construct positive, negative, and question sentences, and solve the 20-question paginated quiz.',
};

export const HELPING_VERB_RULES: HelpingVerbRule[] = [
  { subject: 'I', helpingVerb: 'Am', hindiMeaning: 'हूँ', exampleEn: 'I am a student.', exampleHi: 'मैं एक विद्यार्थी हूँ।' },
  { subject: 'He', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'He is my brother.', exampleHi: 'वह मेरा भाई है।' },
  { subject: 'She', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'She is my sister.', exampleHi: 'वह मेरी बहन है।' },
  { subject: 'It', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'It is a book.', exampleHi: 'यह एक किताब है।' },
  { subject: 'You', helpingVerb: 'Are', hindiMeaning: 'हो / हैं', exampleEn: 'You are intelligent.', exampleHi: 'तुम बुद्धिमान हो।' },
  { subject: 'We', helpingVerb: 'Are', hindiMeaning: 'हैं', exampleEn: 'We are students.', exampleHi: 'हम विद्यार्थी हैं।' },
  { subject: 'They', helpingVerb: 'Are', hindiMeaning: 'हैं', exampleEn: 'They are friends.', exampleHi: 'वे दोस्त हैं।' },
];

export const EASY_RULES = [
  { ruleHi: 'I के साथ Am आता है।', ruleEn: "Always use 'Am' with 'I'." },
  { ruleHi: 'He, She, It और एकवचन संज्ञा (Singular Noun) के साथ Is आता है।', ruleEn: "Use 'Is' with 'He, She, It' and singular nouns." },
  { ruleHi: 'You, We, They और बहुवचन संज्ञा (Plural Noun) के साथ Are आता है।', ruleEn: "Use 'Are' with 'You, We, They' and plural nouns." },
];

export const EXAMPLE_GROUPS: ExampleGroup[] = [
  {
    verb: 'Am',
    hindiMeaning: 'हूँ',
    color: 'from-student-primary to-student-primary-hover',
    sentences: [
      { en: 'I am a student.', hi: 'मैं एक विद्यार्थी हूँ।' },
      { en: 'I am happy.', hi: 'मैं खुश हूँ।' },
      { en: 'I am ready.', hi: 'मैं तैयार हूँ।' },
      { en: 'I am hungry.', hi: 'मुझे भूख लगी है।' },
      { en: 'I am learning English.', hi: 'मैं अंग्रेजी सीख रहा हूँ।' },
    ],
  },
  {
    verb: 'Is',
    hindiMeaning: 'है',
    color: 'from-blue-500 to-cyan-600',
    sentences: [
      { en: 'He is my brother.', hi: 'वह मेरा भाई है।' },
      { en: 'She is my sister.', hi: 'वह मेरी बहन है।' },
      { en: 'It is a book.', hi: 'यह एक किताब है।' },
      { en: 'Rahul is happy.', hi: 'राहुल खुश है।' },
      { en: 'The dog is hungry.', hi: 'कुत्ता भूखा है।' },
    ],
  },
  {
    verb: 'Are',
    hindiMeaning: 'हैं / हो',
    color: 'from-emerald-500 to-teal-600',
    sentences: [
      { en: 'We are students.', hi: 'हम विद्यार्थी हैं।' },
      { en: 'They are friends.', hi: 'वे दोस्त हैं।' },
      { en: 'You are intelligent.', hi: 'तुम बुद्धिमान हो।' },
      { en: 'We are ready.', hi: 'हम तैयार हैं।' },
      { en: 'They are playing.', hi: 'वे खेल रहे हैं।' },
    ],
  },
];

export const NEGATIVE_SENTENCES: SentencePair[] = [
  { positive: 'I am happy.', negative: 'I am not happy.', hindi: 'मैं खुश नहीं हूँ।' },
  { positive: 'He is ready.', negative: 'He is not ready.', hindi: 'वह तैयार नहीं है।' },
  { positive: 'She is busy.', negative: 'She is not busy.', hindi: 'वह व्यस्त नहीं है।' },
  { positive: 'We are students.', negative: 'We are not students.', hindi: 'हम विद्यार्थी नहीं हैं।' },
  { positive: 'They are happy.', negative: 'They are not happy.', hindi: 'वे खुश नहीं हैं।' },
];

export const QUESTION_SENTENCES: QuestionSentenceItem[] = [
  { question: 'Am I right?', hindiMeaning: 'क्या मैं सही हूँ?' },
  { question: 'Is he a teacher?', hindiMeaning: 'क्या वह शिक्षक है?' },
  { question: 'Is she happy?', hindiMeaning: 'क्या वह खुश है?' },
  { question: 'Are you ready?', hindiMeaning: 'क्या तुम तैयार हो?' },
  { question: 'Are they students?', hindiMeaning: 'क्या वे विद्यार्थी हैं?' },
];

export const AM_IS_ARE_QUIZ_QUESTIONS: AmIsAreQuizQuestion[] = [
  {
    id: 1,
    questionEn: 'I ___ a student.',
    questionHi: 'मैं एक विद्यार्थी हूँ।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'I' always pairs with 'am'.",
    explanationHi: "'I' के साथ हमेशा 'am' आता है।",
  },
  {
    id: 2,
    questionEn: 'She ___ my sister.',
    questionHi: 'वह मेरी बहन है।',
    options: [
      { id: 'A', text: 'am' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "Third person singular 'She' pairs with 'is'.",
    explanationHi: "एकवचन 'She' के साथ 'is' आता है।",
  },
  {
    id: 3,
    questionEn: 'They ___ friends.',
    questionHi: 'वे दोस्त हैं।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "Plural subject 'They' pairs with 'are'.",
    explanationHi: "बहुवचन 'They' के साथ 'are' का प्रयोग होता है।",
  },
  {
    id: 4,
    questionEn: 'He ___ a doctor.',
    questionHi: 'वह डॉक्टर है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "Singular subject 'He' takes 'is'.",
    explanationHi: "'He' एकवचन है, इसलिए 'is' आता है।",
  },
  {
    id: 5,
    questionEn: 'We ___ happy.',
    questionHi: 'हम खुश हैं।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "Plural subject 'We' takes 'are'.",
    explanationHi: "बहुवचन 'We' के साथ 'are' आता है।",
  },
  {
    id: 6,
    questionEn: 'You ___ intelligent.',
    questionHi: 'तुम बुद्धिमान हो।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'You' always takes the verb 'are'.",
    explanationHi: "'You' के साथ हमेशा 'are' का प्रयोग होता है।",
  },
  {
    id: 7,
    questionEn: 'It ___ a beautiful flower.',
    questionHi: 'यह एक सुंदर फूल है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "Singular pronoun 'It' takes 'is'.",
    explanationHi: "'It' के साथ 'is' आता है।",
  },
  {
    id: 8,
    questionEn: 'I ___ ready.',
    questionHi: 'मैं तैयार हूँ।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'I' pairs with 'am'.",
    explanationHi: "'I' के साथ 'am' आता है।",
  },
  {
    id: 9,
    questionEn: 'Rahul and Amit ___ brothers.',
    questionHi: 'राहुल और अमित भाई हैं।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "Two people ('Rahul and Amit') make a plural subject, taking 'are'.",
    explanationHi: "दो व्यक्तियों के नाम मिलकर बहुवचन बनते हैं, अतः 'are' आएगा।",
  },
  {
    id: 10,
    questionEn: 'The cat ___ hungry.',
    questionHi: 'बिल्ली भूखी है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "A singular animal ('The cat') takes 'is'.",
    explanationHi: "'The cat' एकवचन है, इसलिए 'is' आता है।",
  },
  {
    id: 11,
    questionEn: 'My parents ___ at home.',
    questionHi: 'मेरे माता-पिता घर पर हैं।',
    options: [
      { id: 'A', text: 'am' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Parents' is plural, so we use 'are'.",
    explanationHi: "'Parents' बहुवचन शब्द है, अतः 'are' आएगा।",
  },
  {
    id: 12,
    questionEn: 'My mother ___ a teacher.',
    questionHi: 'मेरी माँ एक शिक्षिका हैं।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'My mother' is singular third-person, taking 'is'.",
    explanationHi: "'My mother' एकवचन हैं, इसलिए 'is' आएगा।",
  },
  {
    id: 13,
    questionEn: 'The books ___ on the table.',
    questionHi: 'किताबें मेज पर हैं।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'The books' is plural, so it takes 'are'.",
    explanationHi: "'The books' बहुवचन है, इसलिए 'are' का प्रयोग होगा।",
  },
  {
    id: 14,
    questionEn: 'You ___ my best friend.',
    questionHi: 'तुम मेरे सबसे अच्छे दोस्त हो।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'You' is always followed by 'are'.",
    explanationHi: "'You' के साथ हमेशा 'are' का प्रयोग किया जाता है।",
  },
  {
    id: 15,
    questionEn: 'The sky ___ blue.',
    questionHi: 'आसमान नीला है।',
    options: [
      { id: 'A', text: 'am' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'The sky' is a singular non-count subject, taking 'is'.",
    explanationHi: "'The sky' एकवचन है, अतः 'is' आएगा।",
  },
  {
    id: 16,
    questionEn: 'I ___ not tired.',
    questionHi: 'मैं थका हुआ नहीं हूँ।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'I' takes 'am' in negative sentences as well ('I am not').",
    explanationHi: "'I' के साथ हमेशा 'am' आता है: 'I am not tired.'",
  },
  {
    id: 17,
    questionEn: 'She ___ not angry.',
    questionHi: 'वह नाराज़ नहीं है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'She' takes 'is' in negative sentences ('She is not').",
    explanationHi: "'She' के साथ 'is' आता है: 'She is not angry.'",
  },
  {
    id: 18,
    questionEn: 'We ___ not late.',
    questionHi: 'हम देर से नहीं हैं।',
    options: [
      { id: 'A', text: 'am' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'We' takes 'are' in negative sentences ('We are not').",
    explanationHi: "'We' बहुवचन है, अतः 'are' आएगा: 'We are not late.'",
  },
  {
    id: 19,
    questionEn: '___ he your brother?',
    questionHi: 'क्या वह तुम्हारा भाई है?',
    options: [
      { id: 'A', text: 'Are' },
      { id: 'B', text: 'Am' },
      { id: 'C', text: 'Is' },
      { id: 'D', text: 'Be' },
    ],
    correctAnswer: 'C',
    explanationEn: "In questions with singular subject 'he', 'Is' comes at the beginning.",
    explanationHi: "'he' के लिए प्रश्न बनाते समय वाक्य की शुरुआत में 'Is' आता है।",
  },
  {
    id: 20,
    questionEn: '___ you ready?',
    questionHi: 'क्या तुम तैयार हो?',
    options: [
      { id: 'A', text: 'Is' },
      { id: 'B', text: 'Are' },
      { id: 'C', text: 'Am' },
      { id: 'D', text: 'Be' },
    ],
    correctAnswer: 'B',
    explanationEn: "In questions with 'you', 'Are' comes at the beginning.",
    explanationHi: "'you' के लिए प्रश्नवाचक वाक्य बनाते समय 'Are' शुरुआत में आता है।",
  },
];

