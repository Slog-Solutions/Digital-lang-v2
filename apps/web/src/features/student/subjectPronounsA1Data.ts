export interface SubjectPronounType {
  pronoun: string;
  hindiMeaning: string;
  usageEn: string;
  usageHi: string;
  examples: {
    en: string;
    hi: string;
  }[];
}

export interface SubjectPronounRule {
  pronoun: string;
  helpingVerb: string;
  hindiMeaning: string;
  exampleEn: string;
  exampleHi: string;
}

export interface PaginatedQuizQuestion {
  id: number;
  questionEn: string;
  questionHi: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    textEn: string;
    textHi?: string;
  }[];
  correctAnswers: string[]; // e.g. ['C'] or ['A', 'B']
  isMultiSelect: boolean;
  explanationEn: string;
  explanationHi: string;
}

export const SUBJECT_PRONOUNS_VIDEO = {
  title: 'Subject Pronouns (कर्ता सर्वनाम) Masterclass',
  hindiTitle: 'विषय सर्वनाम (Subject Pronouns) की पूरी समझ और सही प्रयोग',
  duration: '15:30',
  instructor: 'Digital Language Lab Expert Masterclass',
  videoUrl: '', // Placeholder for video
  description:
    'Learn what Subject Pronouns are, master all 7 pronouns (I, We, You, He, She, It, They), their rules with Helping Verbs (Am, Is, Are), noun substitution, and solve the 20-question paginated quiz.',
};

export const WHAT_IS_SUBJECT_PRONOUN = {
  titleEn: 'What is a Subject Pronoun?',
  titleHi: 'Subject Pronoun क्या होता है?',
  explanationEn:
    "A Subject Pronoun is a word that we use instead of a person's or thing's name when it does an action in a sentence.",
  explanationHi:
    'Subject Pronoun वह शब्द होता है जिसका प्रयोग किसी व्यक्ति या वस्तु के नाम की जगह किया जाता है, जो वाक्य में काम करता है।',
  example: {
    sentence1: 'Rahul is a boy.',
    sentence1Hi: 'राहुल एक लड़का है।',
    sentence2: 'Rahul is happy.',
    sentence2Hi: 'राहुल खुश है।',
    replacementRule: 'We can replace Rahul with He.',
    replacementRuleHi: 'हम Rahul की जगह He लिख सकते हैं।',
    resultSentence: 'He is happy.',
    resultSentenceHi: 'वह खुश है।',
    conclusionEn: 'Here, He is a Subject Pronoun.',
    conclusionHi: 'यहाँ He एक Subject Pronoun है क्योंकि यह Rahul के नाम की जगह आया है।',
  },
};

export const SUBJECT_PRONOUN_TYPES: SubjectPronounType[] = [
  {
    pronoun: 'I',
    hindiMeaning: 'मैं',
    usageEn: 'We use I when we talk about ourselves.',
    usageHi: 'जब हम अपने बारे में बात करते हैं, तो I का प्रयोग करते हैं।',
    examples: [
      { en: 'I am Rahul.', hi: 'मैं राहुल हूँ।' },
      { en: 'I am happy.', hi: 'मैं खुश हूँ।' },
      { en: 'I play cricket.', hi: 'मैं क्रिकेट खेलता हूँ।' },
    ],
  },
  {
    pronoun: 'We',
    hindiMeaning: 'हम',
    usageEn: 'We use We when we talk about ourselves and other people together.',
    usageHi: 'जब हम अपने साथ दूसरे लोगों के बारे में बात करते हैं, तो We का प्रयोग करते हैं।',
    examples: [
      { en: 'We are friends.', hi: 'हम दोस्त हैं।' },
      { en: 'We are students.', hi: 'हम विद्यार्थी हैं।' },
      { en: 'We play football.', hi: 'हम फुटबॉल खेलते हैं।' },
    ],
  },
  {
    pronoun: 'You',
    hindiMeaning: 'तुम / आप',
    usageEn: 'We use You when we talk to another person or people.',
    usageHi: 'जब हम किसी दूसरे व्यक्ति या व्यक्तियों से बात करते हैं, तो You का प्रयोग करते हैं।',
    examples: [
      { en: 'You are good.', hi: 'तुम अच्छे हो।' },
      { en: 'You are my friend.', hi: 'तुम मेरे दोस्त हो।' },
      { en: 'You are intelligent.', hi: 'आप बुद्धिमान हैं।' },
    ],
  },
  {
    pronoun: 'He',
    hindiMeaning: 'वह (लड़का)',
    usageEn: 'We use He for a boy or man.',
    usageHi: 'किसी लड़के या पुरुष के लिए He का प्रयोग करते हैं।',
    examples: [
      { en: 'He is my brother.', hi: 'वह मेरा भाई है।' },
      { en: 'He is playing.', hi: 'वह खेल रहा है।' },
      { en: 'He is a teacher.', hi: 'वह एक अध्यापक है।' },
    ],
  },
  {
    pronoun: 'She',
    hindiMeaning: 'वह (लड़की)',
    usageEn: 'We use She for a girl or woman.',
    usageHi: 'किसी लड़की या महिला के लिए She का प्रयोग करते हैं।',
    examples: [
      { en: 'She is my sister.', hi: 'वह मेरी बहन है।' },
      { en: 'She is cooking.', hi: 'वह खाना बना रही है।' },
      { en: 'She is a doctor.', hi: 'वह एक डॉक्टर है।' },
    ],
  },
  {
    pronoun: 'It',
    hindiMeaning: 'यह / वह (वस्तु या जानवर)',
    usageEn: 'We use It for a thing, an animal, or something that is not a person.',
    usageHi: 'किसी वस्तु, जानवर या चीज के लिए It का प्रयोग करते हैं।',
    examples: [
      { en: 'It is a book.', hi: 'यह एक किताब है।' },
      { en: 'It is a dog.', hi: 'यह एक कुत्ता है।' },
      { en: 'It is beautiful.', hi: 'यह सुंदर है।' },
    ],
  },
  {
    pronoun: 'They',
    hindiMeaning: 'वे / वो लोग',
    usageEn: 'We use They when we talk about two or more people, animals, or things.',
    usageHi: 'जब हम दो या दो से अधिक लोगों, जानवरों या वस्तुओं के बारे में बात करते हैं, तो They का प्रयोग करते हैं।',
    examples: [
      { en: 'They are students.', hi: 'वे विद्यार्थी हैं।' },
      { en: 'They are playing.', hi: 'वे खेल रहे हैं।' },
      { en: 'They are my friends.', hi: 'वे मेरे दोस्त हैं।' },
    ],
  },
];

export const SUBJECT_PRONOUN_RULES: SubjectPronounRule[] = [
  { pronoun: 'I', helpingVerb: 'Am', hindiMeaning: 'हूँ', exampleEn: 'I am happy.', exampleHi: 'मैं खुश हूँ।' },
  { pronoun: 'We', helpingVerb: 'Are', hindiMeaning: 'हैं', exampleEn: 'We are friends.', exampleHi: 'हम दोस्त हैं।' },
  { pronoun: 'You', helpingVerb: 'Are', hindiMeaning: 'हो / हैं', exampleEn: 'You are intelligent.', exampleHi: 'आप बुद्धिमान हैं।' },
  { pronoun: 'He', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'He is my brother.', exampleHi: 'वह मेरा भाई है।' },
  { pronoun: 'She', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'She is beautiful.', exampleHi: 'वह सुंदर है।' },
  { pronoun: 'It', helpingVerb: 'Is', hindiMeaning: 'है', exampleEn: 'It is a dog.', exampleHi: 'यह एक कुत्ता है।' },
  { pronoun: 'They', helpingVerb: 'Are', hindiMeaning: 'हैं', exampleEn: 'They are students.', exampleHi: 'वे विद्यार्थी हैं।' },
];

export const REMEMBER_POINTS = [
  { rule: 'I के साथ Am आता है।', en: "Always pair 'I' with 'am'." },
  { rule: 'He, She, It के साथ Is आता है।', en: "Pair third-person singular 'He', 'She', 'It' with 'is'." },
  { rule: 'We, You, They के साथ Are आता है।', en: "Pair plural & second-person 'We', 'You', 'They' with 'are'." },
];

export const PAGINATED_QUIZ_QUESTIONS: PaginatedQuizQuestion[] = [
  {
    id: 1,
    questionEn: "Which pronoun means 'मैं'?",
    questionHi: "कौन-सा सर्वनाम 'मैं' का अर्थ बताता है?",
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'I' },
      { id: 'D', textEn: 'We' },
    ],
    correctAnswers: ['C'],
    isMultiSelect: false,
    explanationEn: "'I' refers to oneself (मैं).",
    explanationHi: "'I' का अर्थ 'मैं' होता है।",
  },
  {
    id: 2,
    questionEn: "Which pronoun means 'वह' for a boy?",
    questionHi: "लड़के के लिए कौन-सा सर्वनाम प्रयोग होता है?",
    options: [
      { id: 'A', textEn: 'She' },
      { id: 'B', textEn: 'He' },
      { id: 'C', textEn: 'It' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "'He' is used for a male person (boy or man).",
    explanationHi: "लड़के या पुरुष के लिए 'He' का प्रयोग होता है।",
  },
  {
    id: 3,
    questionEn: "Which pronoun means 'हम'?",
    questionHi: "कौन-सा सर्वनाम 'हम' का अर्थ बताता है?",
    options: [
      { id: 'A', textEn: 'We' },
      { id: 'B', textEn: 'I' },
      { id: 'C', textEn: 'He' },
      { id: 'D', textEn: 'It' },
    ],
    correctAnswers: ['A'],
    isMultiSelect: false,
    explanationEn: "'We' refers to oneself and others together (हम).",
    explanationHi: "'We' का अर्थ 'हम' होता है।",
  },
  {
    id: 4,
    questionEn: 'Which pronoun is used for a girl?',
    questionHi: 'लड़की के लिए कौन-सा सर्वनाम प्रयोग होता है?',
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'It' },
      { id: 'C', textEn: 'They' },
      { id: 'D', textEn: 'She' },
    ],
    correctAnswers: ['D'],
    isMultiSelect: false,
    explanationEn: "'She' is used for a female person (girl or woman).",
    explanationHi: "लड़की या महिला के लिए 'She' का प्रयोग किया जाता है।",
  },
  {
    id: 5,
    questionEn: 'Which pronoun is used for animals and things?',
    questionHi: 'जानवरों और वस्तुओं के लिए कौन-सा सर्वनाम प्रयोग होता है?',
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'It' },
      { id: 'D', textEn: 'I' },
    ],
    correctAnswers: ['C'],
    isMultiSelect: false,
    explanationEn: "'It' is used for non-human entities, animals, and objects.",
    explanationHi: "जानवरों और वस्तुओं के लिए 'It' का प्रयोग होता है।",
  },
  {
    id: 6,
    questionEn: "Which pronoun means 'वे'?",
    questionHi: "कौन-सा सर्वनाम 'वे' का अर्थ बताता है?",
    options: [
      { id: 'A', textEn: 'You' },
      { id: 'B', textEn: 'They' },
      { id: 'C', textEn: 'We' },
      { id: 'D', textEn: 'He' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "'They' refers to two or more third-person individuals (वे / वो लोग).",
    explanationHi: "'They' का अर्थ 'वे' या 'वो लोग' होता है।",
  },
  {
    id: 7,
    questionEn: 'Choose the correct pronoun: Rahul is a student. ___ is intelligent.',
    questionHi: 'सही सर्वनाम चुनें: राहुल एक विद्यार्थी है। वह बुद्धिमान है।',
    options: [
      { id: 'A', textEn: 'She' },
      { id: 'B', textEn: 'It' },
      { id: 'C', textEn: 'He' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['C'],
    isMultiSelect: false,
    explanationEn: "Rahul is a boy, so we replace his name with 'He'.",
    explanationHi: "राहुल एक लड़का है, इसलिए उसके नाम की जगह 'He' आएगा।",
  },
  {
    id: 8,
    questionEn: 'Choose the correct pronoun: Riya is my sister. ___ is kind.',
    questionHi: 'सही सर्वनाम चुनें: रिया मेरी बहन है। वह दयालु है।',
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'We' },
      { id: 'D', textEn: 'It' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "Riya is a girl/sister, so we use 'She'.",
    explanationHi: "रिया एक लड़की है, इसलिए उसके लिए 'She' का प्रयोग होगा।",
  },
  {
    id: 9,
    questionEn: 'Choose the correct pronoun: The dog is hungry. ___ wants food.',
    questionHi: 'सही सर्वनाम चुनें: कुत्ता भूखा है। उसे खाना चाहिए।',
    options: [
      { id: 'A', textEn: 'It' },
      { id: 'B', textEn: 'He' },
      { id: 'C', textEn: 'We' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['A'],
    isMultiSelect: false,
    explanationEn: "'The dog' is an animal, which is represented by 'It'.",
    explanationHi: "कुत्ता (dog) एक जानवर है, इसलिए 'It' का प्रयोग होता है।",
  },
  {
    id: 10,
    questionEn: 'Choose the correct pronoun: My friends are playing. ___ are happy.',
    questionHi: 'सही सर्वनाम चुनें: मेरे दोस्त खेल रहे हैं। वे खुश हैं।',
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'It' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['D'],
    isMultiSelect: false,
    explanationEn: "'My friends' is plural, so we use 'They'.",
    explanationHi: "'My friends' बहुवचन (plural) है, इसलिए 'They' आएगा।",
  },
  {
    id: 11,
    questionEn: 'Which pronoun is used when speaking directly to someone?',
    questionHi: 'किसी से सीधे बात करते समय कौन-सा सर्वनाम प्रयोग होता है?',
    options: [
      { id: 'A', textEn: 'You' },
      { id: 'B', textEn: 'He' },
      { id: 'C', textEn: 'She' },
      { id: 'D', textEn: 'It' },
    ],
    correctAnswers: ['A'],
    isMultiSelect: false,
    explanationEn: "'You' is the second-person pronoun used when addressing someone directly.",
    explanationHi: "सामने वाले व्यक्ति से सीधे बात करने के लिए 'You' का प्रयोग होता है।",
  },
  {
    id: 12,
    questionEn: 'Complete the sentence: ___ am a teacher.',
    questionHi: 'वाक्य पूरा करें: मैं एक शिक्षक हूँ।',
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'I' },
      { id: 'C', textEn: 'They' },
      { id: 'D', textEn: 'She' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "'Am' is only used with the subject pronoun 'I'.",
    explanationHi: "'Am' हमेशा केवल 'I' के साथ ही प्रयोग होता है।",
  },
  {
    id: 13,
    questionEn: 'Complete the sentence: We ___ students.',
    questionHi: 'वाक्य पूरा करें: हम विद्यार्थी हैं।',
    options: [
      { id: 'A', textEn: 'is' },
      { id: 'B', textEn: 'am' },
      { id: 'C', textEn: 'are' },
      { id: 'D', textEn: 'be' },
    ],
    correctAnswers: ['C'],
    isMultiSelect: false,
    explanationEn: "The plural subject 'We' takes 'are'.",
    explanationHi: "बहुवचन 'We' के साथ सहायक क्रिया 'are' आती है।",
  },
  {
    id: 14,
    questionEn: 'Complete the sentence: She ___ my friend.',
    questionHi: 'वाक्य पूरा करें: वह मेरी दोस्त है।',
    options: [
      { id: 'A', textEn: 'am' },
      { id: 'B', textEn: 'are' },
      { id: 'C', textEn: 'be' },
      { id: 'D', textEn: 'is' },
    ],
    correctAnswers: ['D'],
    isMultiSelect: false,
    explanationEn: "Third person singular 'She' takes 'is'.",
    explanationHi: "एकवचन 'She' के साथ 'is' का प्रयोग होता है।",
  },
  {
    id: 15,
    questionEn: 'Complete the sentence: They ___ playing cricket.',
    questionHi: 'वाक्य पूरा करें: वे क्रिकेट खेल रहे हैं।',
    options: [
      { id: 'A', textEn: 'is' },
      { id: 'B', textEn: 'are' },
      { id: 'C', textEn: 'am' },
      { id: 'D', textEn: 'be' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "The plural subject 'They' takes 'are'.",
    explanationHi: "बहुवचन 'They' के साथ 'are' का प्रयोग किया जाता है।",
  },
  {
    id: 16,
    questionEn: "Which pronoun can replace 'Amit and Rahul'?",
    questionHi: "अमित और राहुल की जगह कौन-सा सर्वनाम आ सकता है?",
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'They' },
      { id: 'D', textEn: 'It' },
    ],
    correctAnswers: ['C'],
    isMultiSelect: false,
    explanationEn: "'Amit and Rahul' are two people, so the plural pronoun 'They' is used.",
    explanationHi: "'Amit and Rahul' दो लोग हैं, इसलिए बहुवचन 'They' आएगा।",
  },
  {
    id: 17,
    questionEn: "Which pronoun can replace 'My mother'?",
    questionHi: "मेरी माँ की जगह कौन-सा सर्वनाम आ सकता है?",
    options: [
      { id: 'A', textEn: 'He' },
      { id: 'B', textEn: 'She' },
      { id: 'C', textEn: 'It' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['B'],
    isMultiSelect: false,
    explanationEn: "'My mother' is female singular, so we replace it with 'She'.",
    explanationHi: "'My mother' एक महिला हैं, अतः उनके लिए 'She' का प्रयोग होगा।",
  },
  {
    id: 18,
    questionEn: 'Select all pronouns used for more than one person.',
    questionHi: 'एक से अधिक व्यक्तियों के लिए प्रयोग होने वाले सभी सर्वनाम चुनें।',
    options: [
      { id: 'A', textEn: 'We (हम)' },
      { id: 'B', textEn: 'They (वे)' },
      { id: 'C', textEn: 'He (वह)' },
      { id: 'D', textEn: 'She (वह)' },
    ],
    correctAnswers: ['A', 'B'],
    isMultiSelect: true,
    explanationEn: "'We' and 'They' are plural pronouns used for two or more individuals.",
    explanationHi: "'We' और 'They' दोनों बहुवचन सर्वनाम हैं जो एक से अधिक व्यक्तियों के लिए आते हैं।",
  },
  {
    id: 19,
    questionEn: 'Select all correct subject pronouns.',
    questionHi: 'सभी सही Subject Pronouns चुनें।',
    options: [
      { id: 'A', textEn: 'I' },
      { id: 'B', textEn: 'We' },
      { id: 'C', textEn: 'Me (Object pronoun)' },
      { id: 'D', textEn: 'They' },
    ],
    correctAnswers: ['A', 'B', 'D'],
    isMultiSelect: true,
    explanationEn: "'I', 'We', and 'They' are Subject Pronouns. 'Me' is an Object Pronoun.",
    explanationHi: "'I', 'We', और 'They' कर्ता सर्वनाम (Subject Pronouns) हैं। 'Me' एक Object Pronoun है।",
  },
  {
    id: 20,
    questionEn: 'Select all correct sentences.',
    questionHi: 'सभी सही वाक्य चुनें।',
    options: [
      { id: 'A', textEn: 'He is my brother.' },
      { id: 'B', textEn: 'She are happy. (Incorrect)' },
      { id: 'C', textEn: 'They are students.' },
      { id: 'D', textEn: 'I am ready.' },
    ],
    correctAnswers: ['A', 'C', 'D'],
    isMultiSelect: true,
    explanationEn: "A, C, and D have correct Subject-Verb agreement. B is incorrect because 'She' takes 'is', not 'are'.",
    explanationHi: "A, C, और D व्याकरण की दृष्टि से सही हैं। B गलत है क्योंकि 'She' के साथ 'is' आता है, 'are' नहीं।",
  },
];

