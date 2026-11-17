export interface DemonstrativeMeaning {
  word: string;
  hindiMeaning: string;
  distance: string;
  distanceHi: string;
  count: string;
  countHi: string;
  descriptionHi: string;
  exampleEn: string;
  exampleHi: string;
  helpingVerb: string;
}

export interface DemonstrativeRule {
  word: string;
  distance: string;
  distanceHi: string;
  number: string;
  numberHi: string;
  helpingVerb: string;
}

export interface DemonstrativeExample {
  en: string;
  hi: string;
}

export interface DemonstrativeQuizQuestion {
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

export const DEMONSTRATIVES_VIDEO = {
  title: 'This, That, These, Those (यह, वह, ये, वे) Masterclass',
  hindiTitle: 'संकेतवाचक सर्वनाम (Demonstrative Pronouns) का सही और आसान प्रयोग',
  duration: '15:40',
  instructor: 'Digital Language Lab Expert Masterclass',
  videoUrl: '', // Placeholder for video
  description:
    'Learn how to use This, That, These, and Those based on distance (Near vs Far) and number (One vs Many), master sentence structures with Is and Are, and solve the 20-question paginated quiz.',
};

export const DEMONSTRATIVE_MEANINGS: DemonstrativeMeaning[] = [
  {
    word: 'This',
    hindiMeaning: 'यह',
    distance: 'Near',
    distanceHi: 'पास',
    count: 'One (Singular)',
    countHi: 'एक',
    descriptionHi: 'पास में मौजूद एक व्यक्ति या वस्तु के लिए।',
    exampleEn: 'This is a book.',
    exampleHi: 'यह एक किताब है।',
    helpingVerb: 'Is',
  },
  {
    word: 'That',
    hindiMeaning: 'वह',
    distance: 'Far',
    distanceHi: 'दूर',
    count: 'One (Singular)',
    countHi: 'एक',
    descriptionHi: 'दूर मौजूद एक व्यक्ति या वस्तु के लिए।',
    exampleEn: 'That is a tree.',
    exampleHi: 'वह एक पेड़ है।',
    helpingVerb: 'Is',
  },
  {
    word: 'These',
    hindiMeaning: 'ये',
    distance: 'Near',
    distanceHi: 'पास',
    count: 'Many (Plural)',
    countHi: 'एक से अधिक',
    descriptionHi: 'पास में मौजूद एक से अधिक व्यक्तियों या वस्तुओं के लिए।',
    exampleEn: 'These are pencils.',
    exampleHi: 'ये पेंसिलें हैं।',
    helpingVerb: 'Are',
  },
  {
    word: 'Those',
    hindiMeaning: 'वे',
    distance: 'Far',
    distanceHi: 'दूर',
    count: 'Many (Plural)',
    countHi: 'एक से अधिक',
    descriptionHi: 'दूर मौजूद एक से अधिक व्यक्तियों या वस्तुओं के लिए।',
    exampleEn: 'Those are houses.',
    exampleHi: 'वे घर हैं।',
    helpingVerb: 'Are',
  },
];

export const EASY_RULES: DemonstrativeRule[] = [
  { word: 'This', distance: 'Near', distanceHi: 'पास', number: 'One', numberHi: 'एक', helpingVerb: 'Is' },
  { word: 'That', distance: 'Far', distanceHi: 'दूर', number: 'One', numberHi: 'एक', helpingVerb: 'Is' },
  { word: 'These', distance: 'Near', distanceHi: 'पास', number: 'Many', numberHi: 'एक से अधिक', helpingVerb: 'Are' },
  { word: 'Those', distance: 'Far', distanceHi: 'दूर', number: 'Many', numberHi: 'एक से अधिक', helpingVerb: 'Are' },
];

export const REMEMBER_PAIRS = [
  { pair: 'This + Is', en: 'Singular · Near (यह + है)' },
  { pair: 'That + Is', en: 'Singular · Far (वह + है)' },
  { pair: 'These + Are', en: 'Plural · Near (ये + हैं)' },
  { pair: 'Those + Are', en: 'Plural · Far (वे + हैं)' },
];

export const DEMONSTRATIVE_EXAMPLES: DemonstrativeExample[] = [
  { en: 'This is my pen.', hi: 'यह मेरा पेन है।' },
  { en: 'This is my bag.', hi: 'यह मेरा बैग है।' },
  { en: 'That is your house.', hi: 'वह तुम्हारा घर है।' },
  { en: 'That is a car.', hi: 'वह एक कार है।' },
  { en: 'These are my books.', hi: 'ये मेरी किताबें हैं।' },
  { en: 'These are flowers.', hi: 'ये फूल हैं।' },
  { en: 'Those are birds.', hi: 'वे पक्षी हैं।' },
  { en: 'Those are my friends.', hi: 'वे मेरे दोस्त हैं।' },
];

export const DEMONSTRATIVE_QUIZ_QUESTIONS: DemonstrativeQuizQuestion[] = [
  {
    id: 1,
    questionEn: '___ is my pen.',
    questionHi: 'यह मेरा पेन है।',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'That' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'Those' },
    ],
    correctAnswer: 'A',
    explanationEn: "'This' is used for a single object near the speaker ('यह').",
    explanationHi: "पास में रखी एक वस्तु ('यह') के लिए 'This' आता है।",
  },
  {
    id: 2,
    questionEn: '___ are my shoes.',
    questionHi: 'ये मेरे जूते हैं।',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'That' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'It' },
    ],
    correctAnswer: 'C',
    explanationEn: "'These' is used for plural objects near the speaker ('ये').",
    explanationHi: "पास में रखी बहुवचन वस्तुओं ('ये') के लिए 'These' आता है।",
  },
  {
    id: 3,
    questionEn: '___ is a big building over there.',
    questionHi: 'वहाँ वह एक बड़ी इमारत है।',
    options: [
      { id: 'A', text: 'These' },
      { id: 'B', text: 'Those' },
      { id: 'C', text: 'That' },
      { id: 'D', text: 'This' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Over there' indicates a distant single object ('वह'), so we use 'That'.",
    explanationHi: "दूर स्थित एक वस्तु ('वह') के लिए 'That' का प्रयोग होता है।",
  },
  {
    id: 4,
    questionEn: '___ are stars in the sky.',
    questionHi: 'वे आसमान में तारे हैं।',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'That' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'Those' },
    ],
    correctAnswer: 'D',
    explanationEn: "'Stars in the sky' are far away and plural ('वे'), so we use 'Those'.",
    explanationHi: "दूर स्थित अनेक वस्तुओं ('वे') के लिए 'Those' का प्रयोग होता है।",
  },
  {
    id: 5,
    questionEn: '___ is my mobile phone.',
    questionHi: 'यह मेरा मोबाइल फोन है।',
    options: [
      { id: 'A', text: 'These' },
      { id: 'B', text: 'This' },
      { id: 'C', text: 'Those' },
      { id: 'D', text: 'They' },
    ],
    correctAnswer: 'B',
    explanationEn: "'This' is used for one object held nearby ('यह').",
    explanationHi: "पास की एक वस्तु ('यह') के लिए 'This' का प्रयोग किया जाता है।",
  },
  {
    id: 6,
    questionEn: '___ are beautiful flowers near me.',
    questionHi: 'ये मेरे पास सुंदर फूल हैं।',
    options: [
      { id: 'A', text: 'That' },
      { id: 'B', text: 'Those' },
      { id: 'C', text: 'This' },
      { id: 'D', text: 'These' },
    ],
    correctAnswer: 'D',
    explanationEn: "'Flowers near me' are plural and nearby ('ये'), so we use 'These'.",
    explanationHi: "पास में स्थित एक से अधिक वस्तुओं ('ये') के लिए 'These' आता है।",
  },
  {
    id: 7,
    questionEn: '___ is your school over there.',
    questionHi: 'वहाँ वह तुम्हारा स्कूल है।',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'These' },
      { id: 'C', text: 'That' },
      { id: 'D', text: 'Those' },
    ],
    correctAnswer: 'C',
    explanationEn: "'School over there' is singular and far away ('वह'), so we use 'That'.",
    explanationHi: "दूर की एक वस्तु/स्थान ('वह') के लिए 'That' का प्रयोग होता है।",
  },
  {
    id: 8,
    questionEn: '___ are my friends standing far away.',
    questionHi: 'वे दूर खड़े मेरे दोस्त हैं।',
    options: [
      { id: 'A', text: 'These' },
      { id: 'B', text: 'This' },
      { id: 'C', text: 'Those' },
      { id: 'D', text: 'That' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Friends far away' is plural and distant ('वे'), so we use 'Those'.",
    explanationHi: "दूर स्थित एक से अधिक व्यक्तियों ('वे') के लिए 'Those' का प्रयोग होता है।",
  },
  {
    id: 9,
    questionEn: 'This ___ a book.',
    questionHi: 'यह एक किताब है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'This' is singular, so it takes 'is'.",
    explanationHi: "'This' एकवचन है, इसलिए इसके साथ 'is' आता है।",
  },
  {
    id: 10,
    questionEn: 'These ___ apples.',
    questionHi: 'ये सेब हैं।',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'These' is plural, so it takes 'are'.",
    explanationHi: "'These' बहुवचन है, इसलिए इसके साथ 'are' आता है।",
  },
  {
    id: 11,
    questionEn: 'That ___ my house.',
    questionHi: 'वह मेरा घर है।',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'B',
    explanationEn: "'That' is singular, so it takes 'is'.",
    explanationHi: "'That' एकवचन है, अतः 'is' आएगा।",
  },
  {
    id: 12,
    questionEn: 'Those ___ birds.',
    questionHi: 'वे पक्षी हैं।',
    options: [
      { id: 'A', text: 'am' },
      { id: 'B', text: 'is' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Those' is plural, so it takes 'are'.",
    explanationHi: "'Those' बहुवचन है, इसलिए इसके साथ 'are' का प्रयोग होता है।",
  },
  {
    id: 13,
    questionEn: 'Which word is used for one thing nearby?',
    questionHi: 'पास की एक वस्तु के लिए कौन-सा शब्द है?',
    options: [
      { id: 'A', text: 'That' },
      { id: 'B', text: 'Those' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'This' },
    ],
    correctAnswer: 'D',
    explanationEn: "'This' represents one thing located near you.",
    explanationHi: "पास की एक वस्तु के लिए 'This' का प्रयोग किया जाता है।",
  },
  {
    id: 14,
    questionEn: 'Which word is used for many things far away?',
    questionHi: 'दूर की कई वस्तुओं के लिए कौन-सा शब्द है?',
    options: [
      { id: 'A', text: 'These' },
      { id: 'B', text: 'Those' },
      { id: 'C', text: 'This' },
      { id: 'D', text: 'That' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Those' represents multiple things located far from you.",
    explanationHi: "दूर की अनेक वस्तुओं के लिए 'Those' का प्रयोग किया जाता है।",
  },
  {
    id: 15,
    questionEn: 'Choose the correct sentence.',
    questionHi: 'सही वाक्य चुनें।',
    options: [
      { id: 'A', text: 'These is books.' },
      { id: 'B', text: 'This are a pen.' },
      { id: 'C', text: 'Those are cars.' },
      { id: 'D', text: 'That are bags.' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Those are cars' is grammatically correct ('Those + are + plural noun').",
    explanationHi: "'Those are cars' व्याकरण के अनुसार सही वाक्य है।",
  },
  {
    id: 16,
    questionEn: 'Choose the correct sentence.',
    questionHi: 'सही वाक्य चुनें।',
    options: [
      { id: 'A', text: 'This is a chair.' },
      { id: 'B', text: 'These is chairs.' },
      { id: 'C', text: 'Those is chairs.' },
      { id: 'D', text: 'That are a chair.' },
    ],
    correctAnswer: 'A',
    explanationEn: "'This is a chair' is grammatically correct ('This + is + singular noun').",
    explanationHi: "'This is a chair' व्याकरण की दृष्टि से सही वाक्य है।",
  },
  {
    id: 17,
    questionEn: '___ are my hands.',
    questionHi: 'ये मेरे हाथ हैं।',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'That' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'It' },
    ],
    correctAnswer: 'C',
    explanationEn: "'Hands' are plural and close to one's body ('ये'), so 'These' is used.",
    explanationHi: "हाथ पास और बहुवचन हैं, अतः 'These' का प्रयोग होगा।",
  },
  {
    id: 18,
    questionEn: '___ is a mountain far away.',
    questionHi: 'दूर वह एक पहाड़ है।',
    options: [
      { id: 'A', text: 'These' },
      { id: 'B', text: 'Those' },
      { id: 'C', text: 'This' },
      { id: 'D', text: 'That' },
    ],
    correctAnswer: 'D',
    explanationEn: "'Mountain far away' is single and distant ('वह'), so 'That' is used.",
    explanationHi: "दूर का एक पहाड़ ('वह') दर्शाने के लिए 'That' आएगा।",
  },
  {
    id: 19,
    questionEn: "Which word means 'ये'?",
    questionHi: "कौन-सा शब्द 'ये' का अर्थ बताता है?",
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'That' },
      { id: 'C', text: 'These' },
      { id: 'D', text: 'Those' },
    ],
    correctAnswer: 'C',
    explanationEn: "'These' translates to 'ये' (plural, near).",
    explanationHi: "'These' का हिंदी अर्थ 'ये' होता है।",
  },
  {
    id: 20,
    questionEn: "Which word means 'वह'?",
    questionHi: "कौन-सा शब्द 'वह' का अर्थ बताता है?",
    options: [
      { id: 'A', text: 'Those' },
      { id: 'B', text: 'These' },
      { id: 'C', text: 'That' },
      { id: 'D', text: 'We' },
    ],
    correctAnswer: 'C',
    explanationEn: "'That' translates to 'वह' (singular, far).",
    explanationHi: "'That' का हिंदी अर्थ 'वह' होता है।",
  },
];

