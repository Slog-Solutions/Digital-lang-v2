export interface WordStressItem {
  id: number;
  word: string;
  stressPattern: string;
  stressedPart: string;
  hindiMeaning: string;
  audioKey?: string;
}

export interface SentenceStressExample {
  id: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  importantWords: { word: string; meaningHindi: string }[];
}

export interface ContentFunctionWordCategory {
  typeEnglish: string;
  typeHindi: string;
  examples: string;
  hindiMeaning: string;
}

export interface SentenceWordBreakdown {
  word: string;
  type: string;
  stress: 'More' | 'Less';
  hindiRole: string;
}

export interface RhythmRule {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
  exampleEnglish?: string;
  exampleHindi?: string;
}

export interface SentenceStressPracticeItem {
  id: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  stressedWords: string[];
}

export interface StressExerciseQuestion {
  id: number;
  questionNumber: number;
  sentenceEnglish: string;
  sentenceHindi: string;
  options: string[];
  correctAnswer: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface StressRhythmData {
  unitId: string;
  title: string;
  hindiTitle: string;
  level: string;
  subtitle: string;
  video: {
    title: string;
    description: string;
    filename: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  wordStressExamples: WordStressItem[];
  practice1WordList: WordStressItem[];
  sentenceStressExamples: SentenceStressExample[];
  contentWords: ContentFunctionWordCategory[];
  functionWords: ContentFunctionWordCategory[];
  sentenceAnalysis: {
    sentenceEnglish: string;
    sentenceHindi: string;
    breakdown: SentenceWordBreakdown[];
  };
  rhythmExamples: {
    id: number;
    title: string;
    withoutRhythm: string;
    withoutRhythmHindi: string;
    withRhythm: string;
    withRhythmHindi: string;
    notes: { strong: string; weak: string };
  }[];
  stressVsRhythm: {
    stressAspect: string;
    rhythmAspect: string;
  }[];
  rhythmRules: RhythmRule[];
  sentencePracticeList: SentenceStressPracticeItem[];
  quizQuestions: StressExerciseQuestion[];
}

export const STRESS_RHYTHM_B1_DATA: StressRhythmData = {
  unitId: 'b1_u07_stress_rhythm',
  title: 'Stress and Rhythm',
  hindiTitle: 'स्ट्रेस और रिदम (स्वर-बल और लय)',
  level: 'Level B1 Intermediate',
  subtitle: 'Master natural spoken English fluency: word stress, sentence emphasis, content vs. function words, rhythm timing, and interactive pronunciation exercises.',

  video: {
    title: 'Stress and Rhythm Masterclass',
    description: 'Learn how native English speakers use syllable stress, sentence emphasis, and rhythmic beats to sound natural, clear, and confident.',
    filename: 'Stress and Rhythm final.mp4',
    primarySrc: '/videos/Stress and Rhythm final.mp4',
    secondarySrc: '/videos/stress_and_rhythm_final.mp4',
    fallbackSrc: '/data/video/Stress and Rhythm final.mp4',
  },

  // ── SECTION 1: WHAT IS STRESS? ──
  wordStressExamples: [
    { id: 1, word: 'TAble', stressPattern: 'TA-ble', stressedPart: 'TA', hindiMeaning: 'मेज' },
    { id: 2, word: 'HAPpy', stressPattern: 'HAP-py', stressedPart: 'HAP', hindiMeaning: 'खुश' },
    { id: 3, word: 'TEAcher', stressPattern: 'TEA-cher', stressedPart: 'TEA', hindiMeaning: 'शिक्षक' },
    { id: 4, word: 'DOCtor', stressPattern: 'DOC-tor', stressedPart: 'DOC', hindiMeaning: 'डॉक्टर' },
    { id: 5, word: 'BEAUtiful', stressPattern: 'BEAU-ti-ful', stressedPart: 'BEAU', hindiMeaning: 'सुंदर' },
    { id: 6, word: 'COMputer', stressPattern: 'com-PU-ter', stressedPart: 'PU', hindiMeaning: 'कंप्यूटर' },
    { id: 7, word: 'imPORtant', stressPattern: 'im-POR-tant', stressedPart: 'POR', hindiMeaning: 'महत्वपूर्ण' },
    { id: 8, word: 'eduCAtion', stressPattern: 'edu-CA-tion', stressedPart: 'CA', hindiMeaning: 'शिक्षा' },
  ],

  practice1WordList: [
    { id: 1, word: 'MOther', stressPattern: 'MO-ther', stressedPart: 'MO', hindiMeaning: 'माँ' },
    { id: 2, word: 'FAther', stressPattern: 'FA-ther', stressedPart: 'FA', hindiMeaning: 'पिता' },
    { id: 3, word: 'WINdow', stressPattern: 'WIN-dow', stressedPart: 'WIN', hindiMeaning: 'खिड़की' },
    { id: 4, word: 'GARden', stressPattern: 'GAR-den', stressedPart: 'GAR', hindiMeaning: 'बगीचा' },
    { id: 5, word: 'MARket', stressPattern: 'MAR-ket', stressedPart: 'MAR', hindiMeaning: 'बाज़ार' },
    { id: 6, word: 'aBOUT', stressPattern: 'a-BOUT', stressedPart: 'BOUT', hindiMeaning: 'के बारे में' },
    { id: 7, word: 'beGIN', stressPattern: 'be-GIN', stressedPart: 'GIN', hindiMeaning: 'शुरू करना' },
    { id: 8, word: 'toDAY', stressPattern: 'to-DAY', stressedPart: 'DAY', hindiMeaning: 'आज' },
    { id: 9, word: 'beCAUSE', stressPattern: 'be-CAUSE', stressedPart: 'CAUSE', hindiMeaning: 'क्योंकि' },
    { id: 10, word: 'poLICE', stressPattern: 'po-LICE', stressedPart: 'LICE', hindiMeaning: 'पुलिस' },
  ],

  // ── SECTION 2: TYPES OF STRESS ──
  sentenceStressExamples: [
    {
      id: 1,
      sentenceEnglish: 'I WANT to BUY a NEW PHONE.',
      sentenceHindi: 'मैं एक नया फोन खरीदना चाहता हूँ।',
      importantWords: [
        { word: 'WANT', meaningHindi: 'चाहता हूँ' },
        { word: 'BUY', meaningHindi: 'खरीदना' },
        { word: 'NEW', meaningHindi: 'नया' },
        { word: 'PHONE', meaningHindi: 'फोन' },
      ],
    },
    {
      id: 2,
      sentenceEnglish: 'She GOES to COLLEGE every DAY.',
      sentenceHindi: 'वह हर दिन कॉलेज जाती है।',
      importantWords: [
        { word: 'GOES', meaningHindi: 'जाती है' },
        { word: 'COLLEGE', meaningHindi: 'कॉलेज' },
        { word: 'DAY', meaningHindi: 'दिन' },
      ],
    },
    {
      id: 3,
      sentenceEnglish: 'We NEED MORE TIME.',
      sentenceHindi: 'हमें और अधिक समय चाहिए।',
      importantWords: [
        { word: 'NEED', meaningHindi: 'आवश्यकता है' },
        { word: 'MORE', meaningHindi: 'अधिक' },
        { word: 'TIME', meaningHindi: 'समय' },
      ],
    },
  ],

  // ── SECTION 3: CONTENT & FUNCTION WORDS ──
  contentWords: [
    { typeEnglish: 'Nouns / संज्ञा', typeHindi: 'संज्ञा', examples: 'BOOK, STUDENT, SCHOOL', hindiMeaning: 'किताब, विद्यार्थी, स्कूल' },
    { typeEnglish: 'Main verbs / मुख्य क्रिया', typeHindi: 'मुख्य क्रिया', examples: 'EAT, PLAY, STUDY', hindiMeaning: 'खाना, खेलना, पढ़ना' },
    { typeEnglish: 'Adjectives / विशेषण', typeHindi: 'विशेषण', examples: 'BEAUTIFUL, HAPPY, BIG', hindiMeaning: 'सुंदर, खुश, बड़ा' },
    { typeEnglish: 'Adverbs / क्रिया विशेषण', typeHindi: 'क्रिया विशेषण', examples: 'QUICKLY, SLOWLY, ALWAYS', hindiMeaning: 'जल्दी, धीरे, हमेशा' },
  ],

  functionWords: [
    { typeEnglish: 'Articles / आर्टिकल', typeHindi: 'आर्टिकल', examples: 'A, AN, THE', hindiMeaning: 'एक / निश्चित संकेत' },
    { typeEnglish: 'Prepositions / संबंध सूचक शब्द', typeHindi: 'संबंध सूचक शब्द', examples: 'IN, ON, AT', hindiMeaning: 'में, पर, पर' },
    { typeEnglish: 'Pronouns / सर्वनाम', typeHindi: 'सर्वनाम', examples: 'HE, SHE, THEY', hindiMeaning: 'वह, वह, वे' },
    { typeEnglish: 'Helping verbs / सहायक क्रिया', typeHindi: 'सहायक क्रिया', examples: 'IS, AM, ARE, HAVE', hindiMeaning: 'है, हूँ, हैं, पास होना' },
    { typeEnglish: 'Conjunctions / संयोजक', typeHindi: 'संयोजक', examples: 'AND, BUT, OR', hindiMeaning: 'और, लेकिन, या' },
  ],

  sentenceAnalysis: {
    sentenceEnglish: 'The BOY is PLAYING in the PARK.',
    sentenceHindi: 'लड़का पार्क में खेल रहा है।',
    breakdown: [
      { word: 'The', type: 'Function word / सहायक शब्द', stress: 'Less', hindiRole: 'निश्चित संकेत' },
      { word: 'BOY', type: 'Content word / मुख्य शब्द', stress: 'More', hindiRole: 'संज्ञा (लड़का)' },
      { word: 'is', type: 'Function word / सहायक शब्द', stress: 'Less', hindiRole: 'सहायक क्रिया' },
      { word: 'PLAYING', type: 'Content word / मुख्य शब्द', stress: 'More', hindiRole: 'मुख्य क्रिया (खेल रहा)' },
      { word: 'in', type: 'Function word / सहायक शब्द', stress: 'Less', hindiRole: 'संबंध सूचक (में)' },
      { word: 'the', type: 'Function word / सहायक शब्द', stress: 'Less', hindiRole: 'निश्चित संकेत' },
      { word: 'PARK', type: 'Content word / मुख्य शब्द', stress: 'More', hindiRole: 'संज्ञा (पार्क)' },
    ],
  },

  // ── SECTION 4: WHAT IS RHYTHM? ──
  rhythmExamples: [
    {
      id: 1,
      title: 'Example 1: Going to Market',
      withoutRhythm: 'I / WANT / TO / GO / TO / THE / MARKET.',
      withoutRhythmHindi: 'मैं / चाहता हूँ / जाना / बाज़ार। (कटा-कटा, रोबोटिक)',
      withRhythm: 'I WANT to GO to the MARket.',
      withRhythmHindi: 'मैं बाज़ार जाना चाहता हूँ। (स्वाभाविक लय)',
      notes: {
        strong: 'WANT, GO, MARKET (Strong / अधिक जोर)',
        weak: 'I, to, the (Weak / कम जोर)',
      },
    },
    {
      id: 2,
      title: 'Example 2: Reading a Book',
      withoutRhythm: 'SHE / IS / READING / A / BOOK.',
      withoutRhythmHindi: 'वह / है / पढ़ रही / एक / किताब।',
      withRhythm: 'She is READING a BOOK.',
      withRhythmHindi: 'वह एक किताब पढ़ रही है।',
      notes: {
        strong: 'READING, BOOK (Carry the key information / मुख्य जानकारी)',
        weak: 'She, is, a (Grammar connectors / हल्के शब्द)',
      },
    },
    {
      id: 3,
      title: 'Example 3: Meeting Tomorrow',
      withoutRhythm: 'I / WILL / MEET / YOU / TO / MOR / ROW.',
      withoutRhythmHindi: 'मैं / करूँगा / मिलना / तुमसे / कल।',
      withRhythm: 'I will MEET you TOmorrow.',
      withRhythmHindi: 'मैं तुमसे कल मिलूँगा।',
      notes: {
        strong: 'MEET, TOMORROW (Strong emphasis / मुख्य अर्थ)',
        weak: 'I, will, you (Spoken quickly and softly / हल्के शब्द)',
      },
    },
  ],

  // ── SECTION 5: DIFFERENCE BETWEEN STRESS AND RHYTHM ──
  stressVsRhythm: [
    {
      stressAspect: 'Giving emphasis to a particular word or part of a word. (किसी शब्द या उसके हिस्से पर जोर देना।)',
      rhythmAspect: 'The flow of strong and weak words in speech. (बोलने में तेज और हल्के शब्दों का प्रवाह।)',
    },
    {
      stressAspect: 'Focuses on emphasis / prominence. (जोर देने पर ध्यान देता है।)',
      rhythmAspect: 'Focuses on speaking flow / musicality. (बोलने की लय और गति पर ध्यान देता है।)',
    },
    {
      stressAspect: 'Example: TAble, COMputer (उदाहरण: मेज, कंप्यूटर)',
      rhythmAspect: 'Example: I WANT to GO HOME. (उदाहरण: मैं घर जाना चाहता हूँ।)',
    },
  ],

  // ── SECTION 6: 6 RULES FOR NATURAL ENGLISH RHYTHM ──
  rhythmRules: [
    {
      id: 1,
      titleEnglish: 'Rule 1: Stress important words',
      titleHindi: 'नियम 1: महत्वपूर्ण शब्दों पर जोर दें',
      explanationEnglish: 'Give more emphasis to nouns, main verbs, adjectives, and adverbs.',
      explanationHindi: 'संज्ञा, मुख्य क्रिया, विशेषण और क्रिया विशेषण पर अधिक जोर दें।',
      exampleEnglish: 'I LOVE ENGLISH.',
      exampleHindi: 'मुझे अंग्रेज़ी पसंद है।',
    },
    {
      id: 2,
      titleEnglish: 'Rule 2: Speak function words lightly',
      titleHindi: 'नियम 2: सहायक शब्दों को हल्के ढंग से बोलें',
      explanationEnglish: 'Do not give equal emphasis to every word.',
      explanationHindi: 'हर शब्द पर समान जोर न दें।',
      exampleEnglish: 'I am GOING to SCHOOL.',
      exampleHindi: 'मैं स्कूल जा रहा हूँ।',
    },
    {
      id: 3,
      titleEnglish: 'Rule 3: Do not speak word by word',
      titleHindi: 'नियम 3: एक-एक शब्द अलग न बोलें',
      explanationEnglish: 'Try to speak in meaningful thought groups.',
      explanationHindi: 'एक-एक शब्द अलग-अलग बोलने के बजाय अर्थपूर्ण समूहों में बोलने का प्रयास करें।',
      exampleEnglish: 'I WANT to LEARN ENGLISH.',
      exampleHindi: 'मैं अंग्रेज़ी सीखना चाहता हूँ।',
    },
    {
      id: 4,
      titleEnglish: 'Rule 4: Maintain a natural speed',
      titleHindi: 'नियम 4: स्वाभाविक गति बनाए रखें',
      explanationEnglish: 'Do not speak too fast or too slowly.',
      explanationHindi: 'न तो बहुत तेज और न ही बहुत धीरे बोलें।',
    },
    {
      id: 5,
      titleEnglish: 'Rule 5: Pause at meaningful places',
      titleHindi: 'नियम 5: अर्थपूर्ण स्थानों पर थोड़ा रुकें',
      explanationEnglish: 'Take short pauses between ideas, not after every word.',
      explanationHindi: 'हर शब्द के बाद रुकने के बजाय विचारों के बीच थोड़ा रुकें।',
      exampleEnglish: 'I wake up early / and go for a walk.',
      exampleHindi: 'मैं जल्दी उठता हूँ / और टहलने जाता हूँ।',
    },
    {
      id: 6,
      titleEnglish: 'Rule 6: Practise listening and repeating',
      titleHindi: 'नियम 6: सुनने और दोहराने का अभ्यास करें',
      explanationEnglish: 'Listen to natural English conversations and repeat the sentences aloud.',
      explanationHindi: 'स्वाभाविक अंग्रेज़ी बातचीत सुनें और वाक्यों को दोहराएँ।',
    },
  ],

  // ── SECTION 7: SENTENCE STRESS PRACTICE ──
  sentencePracticeList: [
    {
      id: 1,
      sentenceEnglish: 'I LOVE MY FAMILY.',
      sentenceHindi: 'मैं अपने परिवार से प्यार करता हूँ।',
      stressedWords: ['LOVE', 'FAMILY'],
    },
    {
      id: 2,
      sentenceEnglish: 'She WORKS in a HOSPITAL.',
      sentenceHindi: 'वह एक अस्पताल में काम करती है।',
      stressedWords: ['WORKS', 'HOSPITAL'],
    },
    {
      id: 3,
      sentenceEnglish: 'We PLAY CRICKET every SUNDAY.',
      sentenceHindi: 'हम हर रविवार क्रिकेट खेलते हैं।',
      stressedWords: ['PLAY', 'CRICKET', 'SUNDAY'],
    },
    {
      id: 4,
      sentenceEnglish: 'He BOUGHT a NEW CAR.',
      sentenceHindi: 'उसने एक नई कार खरीदी।',
      stressedWords: ['BOUGHT', 'NEW', 'CAR'],
    },
    {
      id: 5,
      sentenceEnglish: 'They LIVE in DELHI.',
      sentenceHindi: 'वे दिल्ली में रहते हैं।',
      stressedWords: ['LIVE', 'DELHI'],
    },
    {
      id: 6,
      sentenceEnglish: 'I NEED SOME WATER.',
      sentenceHindi: 'मुझे थोड़ा पानी चाहिए।',
      stressedWords: ['NEED', 'WATER'],
    },
    {
      id: 7,
      sentenceEnglish: 'My BROTHER STUDIES COMPUTER SCIENCE.',
      sentenceHindi: 'मेरा भाई कंप्यूटर साइंस पढ़ता है।',
      stressedWords: ['BROTHER', 'STUDIES', 'COMPUTER', 'SCIENCE'],
    },
    {
      id: 8,
      sentenceEnglish: 'Please OPEN the DOOR.',
      sentenceHindi: 'कृपया दरवाज़ा खोलें।',
      stressedWords: ['OPEN', 'DOOR'],
    },
    {
      id: 9,
      sentenceEnglish: 'She SPEAKS ENGLISH FLUENTLY.',
      sentenceHindi: 'वह धाराप्रवाह अंग्रेज़ी बोलती है।',
      stressedWords: ['SPEAKS', 'ENGLISH', 'FLUENTLY'],
    },
    {
      id: 10,
      sentenceEnglish: 'We SHOULD PROTECT the ENVIRONMENT.',
      sentenceHindi: 'हमें पर्यावरण की रक्षा करनी चाहिए।',
      stressedWords: ['PROTECT', 'ENVIRONMENT'],
    },
  ],

  // ── SECTION 8: PRACTICAL EXERCISES (5 MCQs) ──
  quizQuestions: [
    {
      id: 1,
      questionNumber: 1,
      sentenceEnglish: 'I drink MILK every morning.',
      sentenceHindi: 'मैं हर सुबह दूध पीता हूँ।',
      options: ['I', 'MILK', 'every', 'the'],
      correctAnswer: 'MILK',
      explanationEnglish: '"MILK" is the key content noun in the clause that carries the main meaning and receives prominence.',
      explanationHindi: '"MILK" मुख्य संज्ञा (Content Noun) है जो वाक्य की सबसे महत्वपूर्ण जानकारी देती है।',
    },
    {
      id: 2,
      questionNumber: 2,
      sentenceEnglish: 'She is a DOCTOR.',
      sentenceHindi: 'वह एक डॉक्टर है।',
      options: ['a', 'is', 'DOCTOR', 'she'],
      correctAnswer: 'DOCTOR',
      explanationEnglish: '"DOCTOR" is the essential predicate noun, while "she", "is", and "a" are grammatical function words.',
      explanationHindi: '"DOCTOR" मुख्य संज्ञा है जिस पर जोर दिया जाता है, जबकि "she", "is", "a" सहायक शब्द हैं।',
    },
    {
      id: 3,
      questionNumber: 3,
      sentenceEnglish: 'We PLAY FOOTBALL.',
      sentenceHindi: 'हम फुटबॉल खेलते हैं।',
      options: ['we', 'PLAY', 'the', 'a'],
      correctAnswer: 'PLAY',
      explanationEnglish: '"PLAY" is the main action verb that carries core grammatical and communicative weight.',
      explanationHindi: '"PLAY" मुख्य क्रिया (Main Verb) है जिस पर वाक्य में अधिक जोर दिया जाता है।',
    },
    {
      id: 4,
      questionNumber: 4,
      sentenceEnglish: 'He bought a NEW PHONE.',
      sentenceHindi: 'उसने एक नया फोन खरीदा।',
      options: ['a', 'bought', 'NEW', 'he'],
      correctAnswer: 'NEW',
      explanationEnglish: '"NEW" is the content adjective that highlights the specific quality of the object.',
      explanationHindi: '"NEW" विशेषण (Adjective) है जो वस्तु की विशेषता बताता है और अधिक जोर प्राप्त करता है।',
    },
    {
      id: 5,
      questionNumber: 5,
      sentenceEnglish: 'They LIVE in MUMBAI.',
      sentenceHindi: 'वे मुंबई में रहते हैं।',
      options: ['in', 'they', 'LIVE', 'the'],
      correctAnswer: 'LIVE',
      explanationEnglish: '"LIVE" is the primary lexical verb of the clause, taking stress over pronouns and prepositions.',
      explanationHindi: '"LIVE" मुख्य क्रिया है जिस पर सर्वनाम "they" और प्रीपोजिशन "in" की तुलना में अधिक जोर दिया जाता है।',
    },
  ],
};

