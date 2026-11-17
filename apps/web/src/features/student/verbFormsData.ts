/**
 * verbFormsData.ts
 * Curriculum data for:
 * 03_Level_A2_Elementary -> Verb_And_Its_Forms
 */

export interface VerbExampleSentence {
  english: string;
  hindi: string;
  verb: string;
}

export interface VerbFormExplanation {
  form: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
  name: string;
  hindiName: string;
  englishExplanation: string;
  hindiExplanation: string;
  examples: Array<{ v1?: string; formText: string; hindi?: string }>;
  sentence: { english: string; hindi: string };
}

export interface VerbTableRow {
  v1: string;
  v2: string;
  v3: string;
  v4: string;
  v5: string;
  hindi: string;
  isIrregular?: boolean;
}

export interface VerbUsageExample {
  form: 'V1' | 'V2' | 'V3' | 'V4' | 'V5';
  english: string;
  hindi: string;
}

export interface VerbUsageDemonstration {
  verbName: string;
  items: VerbUsageExample[];
}

export interface VerbGrammarRule {
  ruleNumber: number;
  title: string;
  description: string;
  hindiDescription?: string;
  examples: string[];
}

export interface VerbQuizQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation?: string;
}

export interface VerbFormsCurriculumData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  part1: {
    title: string;
    hindiTitle: string;
    definitionEnglish: string[];
    definitionHindi: string[];
    examples: VerbExampleSentence[];
    teacherPrompts: Array<{ english: string; hindi: string }>;
  };
  part2: {
    title: string;
    hindiTitle: string;
    introEnglish: string;
    introHindi: string;
    introSample: Array<{ verb: string; hindi: string }>;
    formsSummary: Array<{ form: string; name: string; explanation: string }>;
    detailedForms: VerbFormExplanation[];
  };
  part3: {
    title: string;
    intro: string;
    verbsTable: VerbTableRow[];
    verbTypes: {
      regular: {
        title: string;
        hindiTitle: string;
        description: string;
        examples: string[];
      };
      irregular: {
        title: string;
        hindiTitle: string;
        description: string;
        examples: string[];
      };
      note: string;
    };
  };
  part4: {
    title: string;
    demonstrations: VerbUsageDemonstration[];
  };
  part5: {
    title: string;
    rules: VerbGrammarRule[];
  };
  part6: {
    title: string;
    subtitle: string;
    level: string;
    totalQuestions: number;
    totalMarks: number;
    suggestedMinutes: number;
    questions: VerbQuizQuestion[];
  };
}

export const VERB_FORMS_CURRICULUM_DATA: VerbFormsCurriculumData = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Verb_And_Its_Forms',
    displayName: 'Verb and Its Forms',
    badge: 'A2 Elementary • Verb Conjugation & Five Forms',
  },

  part1: {
    title: 'Part 1: What is a Verb?',
    hindiTitle: 'Verb क्या होता है?',
    definitionEnglish: [
      'A verb is an action word.',
      'It tells us what a person, animal, or thing does.',
      'In simple words, a verb tells us about an action.',
    ],
    definitionHindi: [
      'Verb को हिंदी में क्रिया कहते हैं।',
      'क्रिया वह शब्द है जो हमें बताता है कि कोई व्यक्ति, जानवर या वस्तु क्या काम कर रही है।',
      'आसान भाषा में, किसी काम को बताने वाले शब्द को क्रिया कहते हैं।',
    ],
    examples: [
      { english: 'I eat food.', hindi: 'मैं खाना खाता हूँ।', verb: 'Eat' },
      { english: 'She reads a book.', hindi: 'वह किताब पढ़ती है।', verb: 'Reads' },
      { english: 'He plays cricket.', hindi: 'वह क्रिकेट खेलता है।', verb: 'Plays' },
      { english: 'They run fast.', hindi: 'वे तेज दौड़ते हैं।', verb: 'Run' },
      { english: 'We write English.', hindi: 'हम अंग्रेजी लिखते हैं।', verb: 'Write' },
      { english: 'The baby sleeps.', hindi: 'बच्चा सोता है।', verb: 'Sleeps' },
    ],
    teacherPrompts: [
      { english: 'What do you do in the morning?', hindi: 'आप सुबह क्या करते हैं?' },
      { english: 'Do you eat food?', hindi: 'क्या आप खाना खाते हैं?' },
      { english: 'Do you play cricket?', hindi: 'क्या आप क्रिकेट खेलते हैं?' },
    ],
  },

  part2: {
    title: 'Part 2: What are Verb Forms?',
    hindiTitle: 'Verb के रूप क्या होते हैं?',
    introEnglish: 'A verb can change its form depending on the time and the sentence. One action word can have different forms.',
    introHindi: 'एक ही क्रिया के अलग-अलग रूप हो सकते हैं।',
    introSample: [
      { verb: 'Eat', hindi: 'खाना' },
      { verb: 'Ate', hindi: 'खाया' },
      { verb: 'Eaten', hindi: 'खाया हुआ' },
    ],
    formsSummary: [
      { form: 'V1', name: 'Base Form', explanation: 'Verb का पहला रूप' },
      { form: 'V2', name: 'Past Form', explanation: 'बीते हुए समय का रूप' },
      { form: 'V3', name: 'Past Participle', explanation: 'तीसरा रूप, perfect/passive में उपयोग' },
      { form: 'V4', name: '-ing Form', explanation: 'काम जारी होने का रूप' },
      { form: 'V5', name: 's/es Form', explanation: 'He, She, It के साथ simple present में' },
    ],
    detailedForms: [
      {
        form: 'V1',
        name: 'First Form',
        hindiName: 'पहला रूप (Base Form)',
        englishExplanation: 'V1 is the original or basic form of a verb.',
        hindiExplanation: 'यह क्रिया का मूल रूप होता है।',
        examples: [
          { formText: 'Eat', hindi: 'खाना' },
          { formText: 'Go', hindi: 'जाना' },
          { formText: 'Play', hindi: 'खेलना' },
          { formText: 'Write', hindi: 'लिखना' },
        ],
        sentence: {
          english: 'I play cricket.',
          hindi: 'मैं क्रिकेट खेलता हूँ।',
        },
      },
      {
        form: 'V2',
        name: 'Second Form',
        hindiName: 'दूसरा रूप (Past Form)',
        englishExplanation: 'V2 is used to talk about an action that happened in the past, generally in simple past sentences.',
        hindiExplanation: 'जब कोई काम बीते हुए समय में हुआ हो, तब सामान्यतः V2 का प्रयोग करते हैं।',
        examples: [
          { v1: 'Eat', formText: 'Ate' },
          { v1: 'Go', formText: 'Went' },
          { v1: 'Play', formText: 'Played' },
          { v1: 'Write', formText: 'Wrote' },
        ],
        sentence: {
          english: 'I played cricket yesterday.',
          hindi: 'मैंने कल क्रिकेट खेला।',
        },
      },
      {
        form: 'V3',
        name: 'Third Form',
        hindiName: 'तीसरा रूप (Past Participle)',
        englishExplanation: 'V3 is commonly used with has, have and had. It is also used in passive voice.',
        hindiExplanation: 'V3 का प्रयोग सामान्यतः Has, Have और Had के साथ किया जाता है। Passive Voice में भी इसका प्रयोग होता है।',
        examples: [
          { v1: 'Eat', formText: 'Eaten' },
          { v1: 'Go', formText: 'Gone' },
          { v1: 'Play', formText: 'Played' },
          { v1: 'Write', formText: 'Written' },
        ],
        sentence: {
          english: 'I have eaten food.',
          hindi: 'मैं खाना खा चुका हूँ।',
        },
      },
      {
        form: 'V4',
        name: 'Fourth Form',
        hindiName: 'चौथा रूप (-ing Form)',
        englishExplanation: 'V4 is made by adding -ing to a verb (with some spelling changes). It is used for an action that is continuing.',
        hindiExplanation: 'जब कोई काम जारी हो रहा होता है, तब सामान्यतः V4 का प्रयोग करते हैं।',
        examples: [
          { v1: 'Eat', formText: 'Eating' },
          { v1: 'Go', formText: 'Going' },
          { v1: 'Play', formText: 'Playing' },
          { v1: 'Write', formText: 'Writing' },
        ],
        sentence: {
          english: 'I am eating food.',
          hindi: 'मैं खाना खा रहा हूँ।',
        },
      },
      {
        form: 'V5',
        name: 'Fifth Form',
        hindiName: 'पाँचवाँ रूप (s/es Form)',
        englishExplanation: 'V5 is generally used with He, She and It in the Simple Present Tense.',
        hindiExplanation: 'Simple Present Tense में He, She और It के साथ सामान्यतः verb में s या es लगाते हैं।',
        examples: [
          { v1: 'Eat', formText: 'Eats' },
          { v1: 'Go', formText: 'Goes' },
          { v1: 'Play', formText: 'Plays' },
          { v1: 'Write', formText: 'Writes' },
        ],
        sentence: {
          english: 'He plays cricket.',
          hindi: 'वह क्रिकेट खेलता है।',
        },
      },
    ],
  },

  part3: {
    title: 'Part 3: Complete Verb Forms Table',
    intro: 'Teach students these common verbs. They should learn them by reading all five forms together.',
    verbsTable: [
      { v1: 'Go', v2: 'Went', v3: 'Gone', v4: 'Going', v5: 'Goes', hindi: 'जाना', isIrregular: true },
      { v1: 'Eat', v2: 'Ate', v3: 'Eaten', v4: 'Eating', v5: 'Eats', hindi: 'खाना', isIrregular: true },
      { v1: 'Come', v2: 'Came', v3: 'Come', v4: 'Coming', v5: 'Comes', hindi: 'आना', isIrregular: true },
      { v1: 'Write', v2: 'Wrote', v3: 'Written', v4: 'Writing', v5: 'Writes', hindi: 'लिखना', isIrregular: true },
      { v1: 'Read', v2: 'Read', v3: 'Read', v4: 'Reading', v5: 'Reads', hindi: 'पढ़ना', isIrregular: true },
      { v1: 'Play', v2: 'Played', v3: 'Played', v4: 'Playing', v5: 'Plays', hindi: 'खेलना', isIrregular: false },
      { v1: 'Speak', v2: 'Spoke', v3: 'Spoken', v4: 'Speaking', v5: 'Speaks', hindi: 'बोलना', isIrregular: true },
      { v1: 'Drink', v2: 'Drank', v3: 'Drunk', v4: 'Drinking', v5: 'Drinks', hindi: 'पीना', isIrregular: true },
      { v1: 'Sleep', v2: 'Slept', v3: 'Slept', v4: 'Sleeping', v5: 'Sleeps', hindi: 'सोना', isIrregular: true },
      { v1: 'See', v2: 'Saw', v3: 'Seen', v4: 'Seeing', v5: 'Sees', hindi: 'देखना', isIrregular: true },
      { v1: 'Make', v2: 'Made', v3: 'Made', v4: 'Making', v5: 'Makes', hindi: 'बनाना', isIrregular: true },
      { v1: 'Take', v2: 'Took', v3: 'Taken', v4: 'Taking', v5: 'Takes', hindi: 'लेना', isIrregular: true },
      { v1: 'Give', v2: 'Gave', v3: 'Given', v4: 'Giving', v5: 'Gives', hindi: 'देना', isIrregular: true },
      { v1: 'Run', v2: 'Ran', v3: 'Run', v4: 'Running', v5: 'Runs', hindi: 'दौड़ना', isIrregular: true },
      { v1: 'Buy', v2: 'Bought', v3: 'Bought', v4: 'Buying', v5: 'Buys', hindi: 'खरीदना', isIrregular: true },
      { v1: 'Teach', v2: 'Taught', v3: 'Taught', v4: 'Teaching', v5: 'Teaches', hindi: 'पढ़ाना', isIrregular: true },
      { v1: 'Learn', v2: 'Learned', v3: 'Learned', v4: 'Learning', v5: 'Learns', hindi: 'सीखना', isIrregular: false },
      { v1: 'Work', v2: 'Worked', v3: 'Worked', v4: 'Working', v5: 'Works', hindi: 'काम करना', isIrregular: false },
      { v1: 'Sing', v2: 'Sang', v3: 'Sung', v4: 'Singing', v5: 'Sings', hindi: 'गाना', isIrregular: true },
      { v1: 'Dance', v2: 'Danced', v3: 'Danced', v4: 'Dancing', v5: 'Dances', hindi: 'नाचना', isIrregular: false },
    ],
    verbTypes: {
      regular: {
        title: '1. Regular Verbs (नियमित क्रियाएँ)',
        hindiTitle: 'नियमित क्रियाएँ',
        description: 'These generally form V2 and V3 by adding -ed or -d.',
        examples: [
          'Play → Played → Played',
          'Work → Worked → Worked',
          'Dance → Danced → Danced',
        ],
      },
      irregular: {
        title: '2. Irregular Verbs (अनियमित क्रियाएँ)',
        hindiTitle: 'अनियमित क्रियाएँ',
        description: 'These do not follow the normal -ed rule. Their forms change differently.',
        examples: [
          'Go → Went → Gone',
          'Eat → Ate → Eaten',
          'Write → Wrote → Written',
        ],
      },
      note: 'Note: Some verbs have the same V1, V2 and V3 forms, such as Read (spelling remains the same, but pronunciation changes to /red/ in V2 and V3).',
    },
  },

  part4: {
    title: 'Part 4: How to use verb forms in sentences',
    demonstrations: [
      {
        verbName: 'PLAY (खेलना)',
        items: [
          { form: 'V1', english: 'I play cricket.', hindi: 'मैं क्रिकेट खेलता हूँ।' },
          { form: 'V2', english: 'I played cricket.', hindi: 'मैंने क्रिकेट खेला।' },
          { form: 'V3', english: 'I have played cricket.', hindi: 'मैं क्रिकेट खेल चुका हूँ।' },
          { form: 'V4', english: 'I am playing cricket.', hindi: 'मैं क्रिकेट खेल रहा हूँ।' },
          { form: 'V5', english: 'He plays cricket.', hindi: 'वह क्रिकेट खेलता है।' },
        ],
      },
      {
        verbName: 'EAT (खाना)',
        items: [
          { form: 'V1', english: 'I eat an apple.', hindi: 'मैं सेब खाता हूँ।' },
          { form: 'V2', english: 'I ate an apple.', hindi: 'मैंने सेब खाया।' },
          { form: 'V3', english: 'I have eaten an apple.', hindi: 'मैं सेब खा चुका हूँ।' },
          { form: 'V4', english: 'I am eating an apple.', hindi: 'मैं सेब खा रहा हूँ।' },
          { form: 'V5', english: 'She eats an apple.', hindi: 'वह सेब खाती है।' },
        ],
      },
    ],
  },

  part5: {
    title: 'Part 5: Important Rules to Remember',
    rules: [
      {
        ruleNumber: 1,
        title: 'Rule 1: I, We, You, They',
        description: 'Generally use V1 with these subjects in Simple Present Tense.',
        examples: [
          'I play football.',
          'We eat food.',
          'They go to school.',
          'You speak English.',
        ],
      },
      {
        ruleNumber: 2,
        title: 'Rule 2: He, She, It',
        description: 'Generally use V5 (s/es form).',
        examples: [
          'He plays football.',
          'She eats food.',
          'It works properly.',
        ],
      },
      {
        ruleNumber: 3,
        title: 'Rule 3: Yesterday, Last Week, Ago',
        description: 'These words often indicate past time. Use V2 in Simple Past sentences.',
        examples: [
          'I went to school yesterday.',
          'She played yesterday.',
          'He bought a phone last week.',
        ],
      },
      {
        ruleNumber: 4,
        title: 'Rule 4: Has, Have, Had',
        description: 'Use V3 after these helping verbs in perfect tenses.',
        examples: [
          'I have eaten.',
          'She has written a letter.',
          'They had gone home.',
        ],
      },
      {
        ruleNumber: 5,
        title: 'Rule 5: Is, Am, Are',
        description: 'Use V4 (ing form) when talking about an action currently in progress.',
        examples: [
          'I am studying.',
          'She is cooking.',
          'They are playing.',
        ],
      },
    ],
  },

  part6: {
    title: 'Part 6: Practice Test – Verbs and Their Forms',
    subtitle: 'MCQ Assessment · Test your mastery of V1–V5 verb forms and sentence rules.',
    level: 'Beginner – Intermediate',
    totalQuestions: 25,
    totalMarks: 25,
    suggestedMinutes: 20,
    questions: [
      {
        id: 1,
        question: 'Which of the following is a verb?',
        options: {
          A: 'Beautiful',
          B: 'Quickly',
          C: 'Run',
          D: 'Happy',
        },
        correctAnswer: 'C',
        explanation: 'Run is an action word (verb). Beautiful and Happy are adjectives; Quickly is an adverb.',
      },
      {
        id: 2,
        question: 'What is the V2 form of Go?',
        options: {
          A: 'Gone',
          B: 'Going',
          C: 'Goes',
          D: 'Went',
        },
        correctAnswer: 'D',
        explanation: 'Go (V1) → Went (V2) → Gone (V3) → Going (V4) → Goes (V5).',
      },
      {
        id: 3,
        question: 'What is the V3 form of Eat?',
        options: {
          A: 'Ate',
          B: 'Eaten',
          C: 'Eating',
          D: 'Eats',
        },
        correctAnswer: 'B',
        explanation: 'Eat (V1) → Ate (V2) → Eaten (V3).',
      },
      {
        id: 4,
        question: 'Choose the correct sentence.',
        options: {
          A: 'He play cricket.',
          B: 'He plays cricket.',
          C: 'He playing cricket.',
          D: 'He played cricket every day yesterday.',
        },
        correctAnswer: 'B',
        explanation: 'With third-person singular (He, She, It) in Simple Present, use V5 (plays).',
      },
      {
        id: 5,
        question: 'What is the V4 form of Write?',
        options: {
          A: 'Wrote',
          B: 'Writes',
          C: 'Written',
          D: 'Writing',
        },
        correctAnswer: 'D',
        explanation: 'V4 is formed by adding -ing: Write → Writing.',
      },
      {
        id: 6,
        question: 'What is the V5 form of Teach?',
        options: {
          A: 'Teach',
          B: 'Teaching',
          C: 'Teaches',
          D: 'Taught',
        },
        correctAnswer: 'C',
        explanation: 'V5 adds -es for verbs ending in -ch: Teach → Teaches.',
      },
      {
        id: 7,
        question: 'She _____ a beautiful song yesterday.',
        options: {
          A: 'Sing',
          B: 'Sings',
          C: 'Sang',
          D: 'Singing',
        },
        correctAnswer: 'C',
        explanation: 'Yesterday indicates past time, so use the V2 form: Sang.',
      },
      {
        id: 8,
        question: 'I have _____ my homework.',
        options: {
          A: 'Do',
          B: 'Did',
          C: 'Doing',
          D: 'Done',
        },
        correctAnswer: 'D',
        explanation: 'After have/has/had in perfect tenses, always use the V3 form: Done.',
      },
      {
        id: 9,
        question: 'They are _____ football.',
        options: {
          A: 'Play',
          B: 'Played',
          C: 'Playing',
          D: 'Plays',
        },
        correctAnswer: 'C',
        explanation: 'After is/am/are for ongoing action, use the V4 (-ing) form: Playing.',
      },
      {
        id: 10,
        question: 'Which is the V2 form of Buy?',
        options: {
          A: 'Buying',
          B: 'Bought',
          C: 'Buys',
          D: 'Buyed',
        },
        correctAnswer: 'B',
        explanation: 'Buy is an irregular verb: Buy (V1) → Bought (V2) → Bought (V3).',
      },
      {
        id: 11,
        question: 'He _____ to school every day.',
        options: {
          A: 'Go',
          B: 'Going',
          C: 'Went',
          D: 'Goes',
        },
        correctAnswer: 'D',
        explanation: 'Every day indicates regular habit. For He, use V5: Goes.',
      },
      {
        id: 12,
        question: 'What is the V3 form of Speak?',
        options: {
          A: 'Spoke',
          B: 'Speaking',
          C: 'Spoken',
          D: 'Speaks',
        },
        correctAnswer: 'C',
        explanation: 'Speak (V1) → Spoke (V2) → Spoken (V3).',
      },
      {
        id: 13,
        question: 'I _____ my friend yesterday.',
        options: {
          A: 'Meet',
          B: 'Met',
          C: 'Meeting',
          D: 'Meets',
        },
        correctAnswer: 'B',
        explanation: 'Yesterday requires simple past V2: Met.',
      },
      {
        id: 14,
        question: 'Choose the correct sentence.',
        options: {
          A: 'She have eaten.',
          B: 'She has eaten.',
          C: 'She is eaten.',
          D: 'She eating.',
        },
        correctAnswer: 'B',
        explanation: 'She takes has + V3: She has eaten.',
      },
      {
        id: 15,
        question: 'What is the V1 form of Written?',
        options: {
          A: 'Wrote',
          B: 'Write',
          C: 'Writing',
          D: 'Writes',
        },
        correctAnswer: 'B',
        explanation: 'Written is V3; the base form V1 is Write.',
      },
      {
        id: 16,
        question: 'The baby is _____.',
        options: {
          A: 'Sleep',
          B: 'Slept',
          C: 'Sleeps',
          D: 'Sleeping',
        },
        correctAnswer: 'D',
        explanation: 'is + V4 (-ing) for continuous present action: Sleeping.',
      },
      {
        id: 17,
        question: 'Which is an irregular verb?',
        options: {
          A: 'Played',
          B: 'Worked',
          C: 'Went',
          D: 'Danced',
        },
        correctAnswer: 'C',
        explanation: 'Went is the irregular past form of Go. Played, Worked, and Danced end in regular -ed.',
      },
      {
        id: 18,
        question: 'Did you _____ the movie?',
        options: {
          A: 'Saw',
          B: 'Seen',
          C: 'See',
          D: 'Seeing',
        },
        correctAnswer: 'C',
        explanation: 'After the auxiliary Did, always use the base form V1: See.',
      },
      {
        id: 19,
        question: 'What is the V2 form of Drink?',
        options: {
          A: 'Drunk',
          B: 'Drinking',
          C: 'Drinks',
          D: 'Drank',
        },
        correctAnswer: 'D',
        explanation: 'Drink (V1) → Drank (V2) → Drunk (V3).',
      },
      {
        id: 20,
        question: 'My mother _____ delicious food every day.',
        options: {
          A: 'Cook',
          B: 'Cooking',
          C: 'Cooks',
          D: 'Cooked',
        },
        correctAnswer: 'C',
        explanation: 'My mother (She) takes V5 in Simple Present: Cooks.',
      },
      {
        id: 21,
        question: 'Which is the V3 form of Break?',
        options: {
          A: 'Break',
          B: 'Broke',
          C: 'Broken',
          D: 'Breaking',
        },
        correctAnswer: 'C',
        explanation: 'Break (V1) → Broke (V2) → Broken (V3).',
      },
      {
        id: 22,
        question: 'We _____ to the market last Sunday.',
        options: {
          A: 'Go',
          B: 'Goes',
          C: 'Gone',
          D: 'Went',
        },
        correctAnswer: 'D',
        explanation: 'Last Sunday indicates simple past time: Went (V2).',
      },
      {
        id: 23,
        question: 'What is the V4 form of Run?',
        options: {
          A: 'Runing',
          B: 'Runs',
          C: 'Running',
          D: 'Ran',
        },
        correctAnswer: 'C',
        explanation: 'Running doubles the consonant n before -ing: Running.',
      },
      {
        id: 24,
        question: 'He has _____ a letter.',
        options: {
          A: 'Write',
          B: 'Wrote',
          C: 'Written',
          D: 'Writing',
        },
        correctAnswer: 'C',
        explanation: 'has + V3 past participle: Written.',
      },
      {
        id: 25,
        question: "Identify the verb in: 'The children are dancing.'",
        options: {
          A: 'Children',
          B: 'Are',
          C: 'Dancing',
          D: 'The',
        },
        correctAnswer: 'C',
        explanation: 'Dancing is the main action verb describing what the children are doing.',
      },
    ],
  },
};

