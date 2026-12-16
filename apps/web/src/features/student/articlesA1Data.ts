export interface ArticleExample {
  en: string;
  hi: string;
}

export interface ArticleCategory {
  article: string;
  hindiMeaning: string;
  badgeColor: string;
  explanationHi: string;
  words: {
    en: string;
    hi: string;
  }[];
  sentences: {
    en: string;
    hi: string;
  }[];
}

export interface SoundRuleItem {
  phrase: string;
  hindiMeaning: string;
  soundType: 'consonant' | 'vowel';
  ruleHi: string;
}

export interface ArticleComparisonItem {
  article: string;
  whenToUse: string;
  example: string;
  hindiMeaning: string;
}

export interface ArticleQuizQuestion {
  id: number;
  questionEn: string;
  questionHi?: string;
  options: {
    id: string; // 'A' | 'B' | 'C' | 'D'
    text: string;
  }[];
  correctAnswer: string; // 'A' | 'B' | 'C' | 'D'
  explanationEn: string;
  explanationHi: string;
}

export const ARTICLES_VIDEO = {
  title: 'Articles – A, An, The (आर्टिकल्स – एक, एक, वह/विशेष) Masterclass',
  hindiTitle: 'A, An और The का सही प्रयोग, नियम एवं अपवाद',
  duration: '16:30',
  instructor: 'Digital Language Lab Expert Masterclass',
  videoUrl: '', // Placeholder for video
  description:
    'Master the 3 English articles (A, An, The), understand vowel sounds vs consonant sounds, learn special exceptions like University and Hour, and solve the 20-question paginated quiz.',
};

export const ARTICLE_CATEGORIES: ArticleCategory[] = [
  {
    article: 'A',
    hindiMeaning: 'एक',
    badgeColor: 'from-student-primary to-brand-muted',
    explanationHi:
      'A का प्रयोग किसी एक व्यक्ति, वस्तु या जानवर के लिए करते हैं, जब उसके नाम की शुरुआत consonant sound (व्यंजन ध्वनि) से होती है।',
    words: [
      { en: 'A boy', hi: 'एक लड़का' },
      { en: 'A girl', hi: 'एक लड़की' },
      { en: 'A book', hi: 'एक किताब' },
      { en: 'A pen', hi: 'एक पेन' },
      { en: 'A dog', hi: 'एक कुत्ता' },
      { en: 'A car', hi: 'एक कार' },
      { en: 'A teacher', hi: 'एक शिक्षक' },
      { en: 'A student', hi: 'एक विद्यार्थी' },
    ],
    sentences: [
      { en: 'I have a pen.', hi: 'मेरे पास एक पेन है।' },
      { en: 'He is a boy.', hi: 'वह एक लड़का है।' },
      { en: 'This is a book.', hi: 'यह एक किताब है।' },
      { en: 'She has a dog.', hi: 'उसके पास एक कुत्ता है।' },
    ],
  },
  {
    article: 'An',
    hindiMeaning: 'एक',
    badgeColor: 'from-teal-700 to-student-primary',
    explanationHi:
      'An का प्रयोग किसी एक व्यक्ति, वस्तु या जानवर के लिए करते हैं, जब उसके नाम की शुरुआत vowel sound (स्वर ध्वनि: A, E, I, O, U) से होती है।',
    words: [
      { en: 'An apple', hi: 'एक सेब' },
      { en: 'An egg', hi: 'एक अंडा' },
      { en: 'An elephant', hi: 'एक हाथी' },
      { en: 'An umbrella', hi: 'एक छाता' },
      { en: 'An orange', hi: 'एक संतरा' },
      { en: 'An ice cream', hi: 'एक आइसक्रीम' },
      { en: 'An owl', hi: 'एक उल्लू' },
      { en: 'An engineer', hi: 'एक इंजीनियर' },
    ],
    sentences: [
      { en: 'I eat an apple.', hi: 'मैं एक सेब खाता हूँ।' },
      { en: 'This is an egg.', hi: 'यह एक अंडा है।' },
      { en: 'He has an umbrella.', hi: 'उसके पास एक छाता है।' },
      { en: 'She is an engineer.', hi: 'वह एक इंजीनियर है।' },
    ],
  },
  {
    article: 'The',
    hindiMeaning: 'वह / वही / विशेष',
    badgeColor: 'from-emerald-600 to-teal-700',
    explanationHi:
      'The का प्रयोग किसी विशेष व्यक्ति, वस्तु या स्थान के लिए किया जाता है, जिसके बारे में सुनने वाला पहले से जानता है या जो अद्वितीय (unique) है।',
    words: [
      { en: 'The sun', hi: 'सूरज' },
      { en: 'The moon', hi: 'चाँद' },
      { en: 'The earth', hi: 'पृथ्वी' },
      { en: 'The sky', hi: 'आकाश' },
      { en: 'The teacher', hi: 'वह शिक्षक' },
      { en: 'The book', hi: 'वह किताब' },
      { en: 'The Taj Mahal', hi: 'ताजमहल' },
      { en: 'The Ganga', hi: 'गंगा नदी' },
    ],
    sentences: [
      { en: 'The sun is hot.', hi: 'सूरज गर्म है।' },
      { en: 'The moon is beautiful.', hi: 'चाँद सुंदर है।' },
      { en: 'The teacher is in the classroom.', hi: 'शिक्षक कक्षा में हैं।' },
      { en: 'The book is on the table.', hi: 'किताब मेज पर है।' },
    ],
  },
];

export const SOUND_RULES: SoundRuleItem[] = [
  {
    phrase: 'A university',
    hindiMeaning: 'एक विश्वविद्यालय',
    soundType: 'consonant',
    ruleHi: "Spelling 'U' से शुरू होती है, लेकिन उच्चारण 'यू' (consonant sound /y/) से होता है, इसलिए 'A' आता है।",
  },
  {
    phrase: 'An hour',
    hindiMeaning: 'एक घंटा',
    soundType: 'vowel',
    ruleHi: "Spelling 'H' से शुरू होती है, लेकिन 'H' silent रहता है और उच्चारण 'आवर' (vowel sound /aʊ/) होता है, इसलिए 'An' आता है।",
  },
  {
    phrase: 'An honest girl',
    hindiMeaning: 'एक ईमानदार लड़की',
    soundType: 'vowel',
    ruleHi: "'H' मूक (silent) होता है और उच्चारण 'ऑनेस्ट' स्वर ध्वनि से होता है, इसलिए 'An' आता है।",
  },
];

export const ARTICLE_COMPARISONS: ArticleComparisonItem[] = [
  { article: 'A', whenToUse: 'Consonant sound (व्यंजन ध्वनि)', example: 'A boy', hindiMeaning: 'एक (सामान्य)' },
  { article: 'An', whenToUse: 'Vowel sound (स्वर ध्वनि)', example: 'An apple', hindiMeaning: 'एक (स्वर ध्वनि)' },
  { article: 'The', whenToUse: 'किसी विशेष चीज़ / व्यक्ति के लिए', example: 'The boy', hindiMeaning: 'वही / विशेष' },
];

export const EASY_TRICK = [
  { article: 'A', meaning: 'एक', condition: 'व्यंजन ध्वनि (Consonant Sound) से शुरुआत' },
  { article: 'An', meaning: 'एक', condition: 'स्वर ध्वनि (Vowel Sound: अ, आ, इ, ई, उ, ऊ, ए, ऐ, ओ, औ) से शुरुआत' },
  { article: 'The', meaning: 'वही / विशेष', condition: 'निश्चित, अद्वितीय (Unique) या पूर्व-परिचित व्यक्ति/वस्तु' },
];

export const ARTICLES_QUIZ_QUESTIONS: ArticleQuizQuestion[] = [
  {
    id: 1,
    questionEn: 'I have ___ apple.',
    questionHi: 'मेरे पास एक सेब है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Apple' begins with the vowel sound /æ/, so 'An' is used.",
    explanationHi: "'Apple' स्वर ध्वनि (vowel sound) से शुरू होता है, इसलिए 'An' आएगा।",
  },
  {
    id: 2,
    questionEn: 'She is ___ teacher.',
    questionHi: 'वह एक शिक्षिका है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'Teacher' begins with the consonant sound /t/, so 'A' is used.",
    explanationHi: "'Teacher' व्यंजन ध्वनि (consonant sound) से शुरू होता है, इसलिए 'A' आएगा।",
  },
  {
    id: 3,
    questionEn: 'He is eating ___ orange.',
    questionHi: 'वह एक संतरा खा रहा है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Orange' starts with a vowel sound /ɒ/, so 'An' is used.",
    explanationHi: "'Orange' स्वर ध्वनि से शुरू होता है, अतः 'An' का प्रयोग होगा।",
  },
  {
    id: 4,
    questionEn: '___ sun rises in the east.',
    questionHi: 'सूरज पूर्व में उगता है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'C',
    explanationEn: "The sun is unique (only one in existence), so definite article 'The' is used.",
    explanationHi: "सूरज एक अद्वितीय (unique) खगोलीय पिंड है, इसलिए 'The' आएगा।",
  },
  {
    id: 5,
    questionEn: 'I saw ___ elephant in the zoo.',
    questionHi: 'मैंने चिड़ियाघर में एक हाथी देखा।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Elephant' begins with vowel sound /e/, so 'An' is used.",
    explanationHi: "'Elephant' स्वर ध्वनि से शुरू होता है, अतः 'An' आएगा।",
  },
  {
    id: 6,
    questionEn: 'Rahul has ___ blue pen.',
    questionHi: 'राहुल के पास एक नीला पेन है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'Blue' begins with consonant sound /b/, so 'A' is used.",
    explanationHi: "'Blue' व्यंजन ध्वनि 'ब' से शुरू होता है, इसलिए 'A' आएगा।",
  },
  {
    id: 7,
    questionEn: 'She is ___ honest girl.',
    questionHi: 'वह एक ईमानदार लड़की है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Honest' has a silent 'H' and starts with the vowel sound /ɒ/, so 'An' is used.",
    explanationHi: "'Honest' में 'H' साइलेंट रहता है और 'ऑ' स्वर ध्वनि आती है, इसलिए 'An' आएगा।",
  },
  {
    id: 8,
    questionEn: 'This is ___ book I bought yesterday.',
    questionHi: 'यह वही किताब है जो मैंने कल खरीदी थी।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'C',
    explanationEn: "This refers to a specific book already known to the speaker/listener, taking 'The'.",
    explanationHi: "यहाँ एक विशेष (specific) किताब की बात हो रही है, इसलिए 'The' आएगा।",
  },
  {
    id: 9,
    questionEn: 'My father is ___ doctor.',
    questionHi: 'मेरे पिता एक डॉक्टर हैं।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'Doctor' starts with the consonant sound /d/, so 'A' is used.",
    explanationHi: "'Doctor' व्यंजन ध्वनि 'ड' से शुरू होता है, इसलिए 'A' आएगा।",
  },
  {
    id: 10,
    questionEn: 'He wants to become ___ engineer.',
    questionHi: 'वह एक इंजीनियर बनना चाहता है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Engineer' begins with the vowel sound /e/, so 'An' is used.",
    explanationHi: "'Engineer' स्वर ध्वनि 'इ' से शुरू होता है, इसलिए 'An' आएगा।",
  },
  {
    id: 11,
    questionEn: 'I saw ___ bird sitting on a tree.',
    questionHi: 'मैंने पेड़ पर एक पक्षी बैठा देखा।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'Bird' begins with consonant sound /b/, so 'A' is used.",
    explanationHi: "'Bird' व्यंजन ध्वनि 'ब' से शुरू होता है, अतः 'A' आएगा।",
  },
  {
    id: 12,
    questionEn: '___ moon looks beautiful tonight.',
    questionHi: 'आज रात चाँद सुंदर दिख रहा है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'C',
    explanationEn: "The moon is a unique celestial body, so we use 'The'.",
    explanationHi: "चाँद अद्वितीय (unique) है, इसलिए इसके आगे 'The' लगता है।",
  },
  {
    id: 13,
    questionEn: 'She bought ___ umbrella.',
    questionHi: 'उसने एक छाता खरीदा।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Umbrella' begins with the vowel sound /ʌ/, so 'An' is used.",
    explanationHi: "'Umbrella' स्वर ध्वनि 'अ' से शुरू होता है, इसलिए 'An' आएगा।",
  },
  {
    id: 14,
    questionEn: 'He is reading ___ interesting story.',
    questionHi: 'वह एक दिलचस्प कहानी पढ़ रहा है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Interesting' begins with the vowel sound /ɪ/, so 'An' is used.",
    explanationHi: "'Interesting' स्वर ध्वनि 'इ' से शुरू होता है, इसलिए 'An' आएगा।",
  },
  {
    id: 15,
    questionEn: 'Please close ___ door.',
    questionHi: 'कृपया दरवाज़ा बंद कर दीजिए।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'C',
    explanationEn: "Both speaker and listener know which specific door is being referred to, taking 'The'.",
    explanationHi: "यहाँ कमरे के उस निश्चित दरवाज़े की बात हो रही है, इसलिए 'The' आएगा।",
  },
  {
    id: 16,
    questionEn: 'I live in ___ small house.',
    questionHi: 'मैं एक छोटे घर में रहता हूँ।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'Small' starts with the consonant sound /s/, so 'A' is used.",
    explanationHi: "'Small' व्यंजन ध्वनि 'स' से शुरू होता है, अतः 'A' आएगा।",
  },
  {
    id: 17,
    questionEn: 'He is ___ university student.',
    questionHi: 'वह एक विश्वविद्यालय का छात्र है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'A',
    explanationEn: "'University' begins with a consonant sound /juː/ (like 'you'), so 'A' is used, not 'An'.",
    explanationHi: "'University' 'U' से शुरू होने पर भी 'यू' (व्यंजन ध्वनि) से बोला जाता है, इसलिए 'A' आता है।",
  },
  {
    id: 18,
    questionEn: 'She waited for ___ hour.',
    questionHi: 'उसने एक घंटे तक इंतज़ार किया।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Hour' has a silent 'H' and is pronounced with the vowel sound /aʊər/, taking 'An'.",
    explanationHi: "'Hour' में 'H' साइलेंट है और उच्चारण 'आवर' स्वर से होता है, इसलिए 'An' आएगा।",
  },
  {
    id: 19,
    questionEn: '___ Ganga is a holy river.',
    questionHi: 'गंगा एक पवित्र नदी है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'C',
    explanationEn: "Names of famous holy rivers take the definite article 'The'.",
    explanationHi: "नदियों और पवित्र नदियों के नाम के आगे हमेशा 'The' का प्रयोग होता है।",
  },
  {
    id: 20,
    questionEn: 'I have ___ idea.',
    questionHi: 'मेरे पास एक विचार है।',
    options: [
      { id: 'A', text: 'A' },
      { id: 'B', text: 'An' },
      { id: 'C', text: 'The' },
      { id: 'D', text: 'No article' },
    ],
    correctAnswer: 'B',
    explanationEn: "'Idea' starts with the vowel sound /aɪ/, so 'An' is used.",
    explanationHi: "'Idea' स्वर ध्वनि 'आ' से शुरू होता है, इसलिए 'An' आएगा।",
  },
];

