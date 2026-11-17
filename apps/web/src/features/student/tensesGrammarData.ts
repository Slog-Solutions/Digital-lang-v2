/**
 * tensesGrammarData.ts
 * Comprehensive Curriculum & 60-Question Assessment Data for:
 * 03_Level_A2_Elementary -> Tenses_And_Grammar
 */

export interface TenseExampleSentence {
  en: string;
  hi: string;
}

export interface TenseRuleRow {
  type: string; // 'Positive (+)', 'Negative (-)', 'Question (?)'
  enRule: string;
  hiRule: string;
}

export interface TenseFormDetails {
  id: string;
  number: number;
  name: string;
  hindiName: string;
  meaningEn: string;
  meaningHi: string;
  examples: TenseExampleSentence[];
  rules: TenseRuleRow[];
  importantRules: string[];
}

export interface TenseQuizQuestion {
  id: number;
  qNumber: number;
  section: string; // 'Present Tense', 'Past Tense', 'Future Tense'
  subTense: string; // e.g. '1. Simple Present Tense'
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface TensesCurriculumData {
  header: {
    level: string;
    unitName: string;
    displayName: string;
    badge: string;
  };
  learningObjectives: string;
  video: {
    id: string;
    title: string;
    filename: string;
    description: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  foundation: {
    definitionEn: string;
    definitionHi: string;
    formula: string;
    mainTypes: { nameEn: string; nameHi: string; descriptionHi: string }[];
    fourForms: { form: string; meaningEn: string; meaningHi: string }[];
  };
  tenses: TenseFormDetails[];
  quiz: TenseQuizQuestion[];
}

export const TENSES_GRAMMAR_CURRICULUM_DATA: TensesCurriculumData = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Tenses_And_Grammar',
    displayName: 'Tenses And Grammar',
    badge: 'A2 Elementary • 12 Tenses Masterclass & Assessment',
  },

  learningObjectives:
    'By the end of this unit, students will understand the fundamental architecture of English tenses (Time + Action), master all 12 tenses across Present, Past, and Future with affirmative, negative, and interrogative syntax formulas, apply since/for and auxiliary rules accurately, and validate mastery through a 60-question comprehensive diagnostic test.',

  video: {
    id: 'tenses_video_masterclass',
    title: 'Tenses Video Masterclass',
    filename: 'Tenses and Grammar final.mp4',
    description:
      'Watch the comprehensive video masterclass covering all 12 English tenses, time-action formulas, sentence structures, and common conversational mistakes.',
    primarySrc: '/videos/Tenses and Grammar final.mp4',
    secondarySrc: '/videos/tenses_and_grammar_final.mp4',
    fallbackSrc: '/data/video/Tenses and Grammar final.mp4',
  },

  foundation: {
    definitionEn:
      'Tense (काल) tells us when an action happens. It tells us whether an action happens in the present, happened in the past, or will happen in the future.',
    definitionHi:
      'Tense (काल) हमें बताता है कि कोई काम किस समय हुआ है। यह हमें बताता है कि काम वर्तमान में होता है, भूतकाल में हुआ था, या भविष्य में होगा।',
    formula: 'Tense = Time + Action',
    mainTypes: [
      {
        nameEn: '1. Present Tense',
        nameHi: 'वर्तमान काल',
        descriptionHi: 'काम अभी होता है या हो रहा है।',
      },
      {
        nameEn: '2. Past Tense',
        nameHi: 'भूतकाल',
        descriptionHi: 'काम पहले हो चुका या हो रहा था।',
      },
      {
        nameEn: '3. Future Tense',
        nameHi: 'भविष्य काल',
        descriptionHi: 'काम आगे होगा या हो रहा होगा।',
      },
    ],
    fourForms: [
      {
        form: 'Simple (Indefinite)',
        meaningEn: 'सामान्य काम (Habit / Routine / Fact)',
        meaningHi: 'सामान्य कार्य जो आदतन या नियमित होता है',
      },
      {
        form: 'Continuous (Progressive)',
        meaningEn: 'Ongoing action in progress',
        meaningHi: 'काम उस समय जारी है (जारी रहने वाला काम)',
      },
      {
        form: 'Perfect',
        meaningEn: 'Completed action connected to time',
        meaningHi: 'काम पूरी तरह समाप्त हो चुका है',
      },
      {
        form: 'Perfect Continuous',
        meaningEn: 'Action continuing for a duration of time',
        meaningHi: 'काम पहले शुरू होकर कुछ समय से लगातार जारी है',
      },
    ],
  },

  tenses: [
    // ── SECTION 1: PRESENT TENSE ──
    {
      id: 'simple_present',
      number: 1,
      name: 'Simple Present Tense',
      hindiName: 'सामान्य वर्तमान काल',
      meaningEn: 'Used for daily routines, habits, facts, and regular activities.',
      meaningHi: 'इसका प्रयोग रोज होने वाले काम, आदतों और सामान्य तथ्यों को बताने के लिए किया जाता है।',
      examples: [
        { en: 'I play cricket.', hi: 'मैं क्रिकेट खेलता हूँ।' },
        { en: 'She goes to college.', hi: 'वह कॉलेज जाती है।' },
        { en: 'The sun rises in the east.', hi: 'सूरज पूर्व दिशा में उगता है।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + V1 (s/es) + Object',
          hiRule: 'कर्ता + क्रिया का पहला रूप (s/es) + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + do/does + not + V1 + Object',
          hiRule: 'कर्ता + do/does + not + V1 + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Do/Does + Subject + V1 + Object?',
          hiRule: 'क्या + Do/Does + कर्ता + V1 + कर्म?',
        },
      ],
      importantRules: [
        'He, She, It, Singular Name → Verb में s/es लगता है (e.g. He plays cricket).',
        'I, We, You, They, Plural Subjects → Verb में s/es नहीं लगता है (e.g. They play cricket).',
        'Negative और Question में does आने पर main verb से s/es हट जाता है और base form (V1) रहता है।',
      ],
    },
    {
      id: 'present_continuous',
      number: 2,
      name: 'Present Continuous Tense',
      hindiName: 'अपूर्ण वर्तमान काल',
      meaningEn: 'Used for actions happening right now at the time of speaking.',
      meaningHi: 'जब कोई काम अभी इस समय हो रहा होता है, तब इसका प्रयोग करते हैं।',
      examples: [
        { en: 'I am eating food.', hi: 'मैं खाना खा रहा हूँ।' },
        { en: 'She is studying.', hi: 'वह पढ़ाई कर रही है।' },
        { en: 'They are playing.', hi: 'वे खेल रहे हैं।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + am/is/are + V1-ing + Object',
          hiRule: 'कर्ता + am/is/are + क्रिया में ing + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + am/is/are + not + V1-ing + Object',
          hiRule: 'कर्ता + am/is/are + not + क्रिया में ing + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Am/Is/Are + Subject + V1-ing + Object?',
          hiRule: 'क्या + Am/Is/Are + कर्ता + क्रिया में ing + कर्म?',
        },
      ],
      importantRules: [
        'I → am का प्रयोग करें (I am learning English).',
        'He, She, It, Singular Noun → is का प्रयोग करें (She is studying).',
        'We, You, They, Plural Noun → are का प्रयोग करें (They are playing).',
      ],
    },
    {
      id: 'present_perfect',
      number: 3,
      name: 'Present Perfect Tense',
      hindiName: 'पूर्ण वर्तमान काल',
      meaningEn: 'Used for actions that have been completed recently or have a direct result in the present.',
      meaningHi: 'जब कोई काम पूरा हो चुका हो और उसका संबंध वर्तमान समय से हो, तब इसका प्रयोग होता है।',
      examples: [
        { en: 'I have eaten food.', hi: 'मैंने खाना खा लिया है।' },
        { en: 'She has completed her homework.', hi: 'उसने अपना होमवर्क पूरा कर लिया है।' },
        { en: 'They have reached home.', hi: 'वे घर पहुँच गए हैं।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + has/have + V3 + Object',
          hiRule: 'कर्ता + has/have + क्रिया का तीसरा रूप + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + has/have + not + V3 + Object',
          hiRule: 'कर्ता + has/have + not + V3 + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Has/Have + Subject + V3 + Object?',
          hiRule: 'क्या + Has/Have + कर्ता + V3 + कर्म?',
        },
      ],
      importantRules: [
        'He, She, It, Singular Subject → Has का प्रयोग करें (She has written).',
        'I, We, You, They, Plural Subject → Have का प्रयोग करें (I have completed).',
        'Always use the Past Participle (V3) form with has and have.',
      ],
    },
    {
      id: 'present_perfect_continuous',
      number: 4,
      name: 'Present Perfect Continuous Tense',
      hindiName: 'पूर्ण अपूर्ण वर्तमान काल',
      meaningEn: 'Used for an action that started in the past and is still continuing in the present.',
      meaningHi: 'जब कोई काम भूतकाल में शुरू हुआ हो और अभी भी जारी हो, तब इसका प्रयोग होता है।',
      examples: [
        { en: 'I have been studying for two hours.', hi: 'मैं दो घंटे से पढ़ाई कर रहा हूँ।' },
        { en: 'She has been working since morning.', hi: 'वह सुबह से काम कर रही है।' },
        { en: 'They have been playing for three hours.', hi: 'वे तीन घंटे से खेल रहे हैं।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + has/have + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + has/have + been + क्रिया में ing + समय',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + has/have + not + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + has/have + not + been + क्रिया में ing + समय',
        },
        {
          type: 'Question (?)',
          enRule: 'Has/Have + Subject + been + V1-ing + since/for + time?',
          hiRule: 'क्या + Has/Have + कर्ता + been + क्रिया में ing + समय?',
        },
      ],
      importantRules: [
        'Since (से): निश्चित समय (Point of Time) के लिए – since Monday, since 2020, since morning, since 5 PM.',
        'For (से): समय की अवधि (Period of Time / Duration) के लिए – for two hours, for three days, for six months.',
        'He, She, It → has been | I, We, You, They → have been.',
      ],
    },

    // ── SECTION 2: PAST TENSE ──
    {
      id: 'simple_past',
      number: 5,
      name: 'Simple Past Tense',
      hindiName: 'सामान्य भूतकाल',
      meaningEn: 'Used for actions that happened and finished at a specific point in the past.',
      meaningHi: 'जब कोई काम पहले हुआ और बीते हुए समय में ही समाप्त हो गया हो।',
      examples: [
        { en: 'I played cricket.', hi: 'मैंने क्रिकेट खेला।' },
        { en: 'She went to school.', hi: 'वह स्कूल गई।' },
        { en: 'He watched a movie.', hi: 'उसने एक फिल्म देखी।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + V2 + Object',
          hiRule: 'कर्ता + क्रिया का दूसरा रूप + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + did + not + V1 + Object',
          hiRule: 'कर्ता + did + not + V1 + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Did + Subject + V1 + Object?',
          hiRule: 'क्या + Did + कर्ता + V1 + कर्म?',
        },
      ],
      importantRules: [
        'Positive sentence में केवल V2 (Past Form) का प्रयोग होता है (e.g. He went to school).',
        'Negative और Question में Did के साथ हमेशा base verb V1 का प्रयोग होता है (e.g. He did not go to school; Did you watch?).',
        'Did सभी subjects (I, He, She, They, We) के साथ समान रूप से प्रयोग होता है।',
      ],
    },
    {
      id: 'past_continuous',
      number: 6,
      name: 'Past Continuous Tense',
      hindiName: 'अपूर्ण भूतकाल',
      meaningEn: 'Used for an action that was ongoing or happening at a particular time in the past.',
      meaningHi: 'जब कोई काम भूतकाल में किसी निश्चित समय पर जारी था।',
      examples: [
        { en: 'I was sleeping.', hi: 'मैं सो रहा था।' },
        { en: 'She was cooking food.', hi: 'वह खाना बना रही थी।' },
        { en: 'They were playing cricket.', hi: 'वे क्रिकेट खेल रहे थे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + was/were + V1-ing + Object',
          hiRule: 'कर्ता + was/were + क्रिया में ing + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + was/were + not + V1-ing + Object',
          hiRule: 'कर्ता + was/were + not + क्रिया में ing + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Was/Were + Subject + V1-ing + Object?',
          hiRule: 'क्या + Was/Were + कर्ता + क्रिया में ing + कर्म?',
        },
      ],
      importantRules: [
        'I, He, She, It, Singular Subject → Was (e.g. I was sleeping; She was cooking).',
        'We, You, They, Plural Subject → Were (e.g. They were playing cricket).',
        'Often used with clauses connecting another past event (e.g. when I arrived, when you called).',
      ],
    },
    {
      id: 'past_perfect',
      number: 7,
      name: 'Past Perfect Tense',
      hindiName: 'पूर्ण भूतकाल',
      meaningEn: 'Used for an action that was completed before another past action or event occurred.',
      meaningHi: 'जब भूतकाल में कोई एक काम दूसरे काम से पहले पूरा हो चुका था।',
      examples: [
        { en: 'I had eaten food.', hi: 'मैंने खाना खा लिया था।' },
        { en: 'She had completed her homework.', hi: 'उसने अपना होमवर्क पूरा कर लिया था।' },
        { en: 'The train had left before I reached the station.', hi: 'मेरे स्टेशन पहुँचने से पहले ट्रेन जा चुकी थी।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + had + V3 + Object',
          hiRule: 'कर्ता + had + क्रिया का तीसरा रूप + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + had + not + V3 + Object',
          hiRule: 'कर्ता + had + not + क्रिया का तीसरा रूप + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Had + Subject + V3 + Object?',
          hiRule: 'क्या + Had + कर्ता + क्रिया का तीसरा रूप + कर्म?',
        },
      ],
      importantRules: [
        'All subjects use HAD with V3 (Past Participle).',
        'When two past actions are combined, the earlier completed action uses Past Perfect (had + V3), and the later action uses Simple Past (V2).',
      ],
    },
    {
      id: 'past_perfect_continuous',
      number: 8,
      name: 'Past Perfect Continuous Tense',
      hindiName: 'पूर्ण अपूर्ण भूतकाल',
      meaningEn: 'Used for an action that had been continuing for some time before another point or action in the past.',
      meaningHi: 'जब कोई काम भूतकाल में किसी दूसरे काम या समय से पहले कुछ समय से लगातार चल रहा था।',
      examples: [
        { en: 'I had been studying for two hours.', hi: 'मैं दो घंटे से पढ़ाई कर रहा था।' },
        { en: 'She had been working since morning.', hi: 'वह सुबह से काम कर रही थी।' },
        { en: 'They had been waiting for an hour before the bus arrived.', hi: 'बस आने से पहले वे एक घंटे से इंतजार कर रहे थे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + had + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + had + been + क्रिया में ing + समय',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + had + not + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + had + not + been + क्रिया में ing + समय',
        },
        {
          type: 'Question (?)',
          enRule: 'Had + Subject + been + V1-ing + since/for + time?',
          hiRule: 'क्या + Had + कर्ता + been + क्रिया में ing + समय?',
        },
      ],
      importantRules: [
        'All subjects use HAD BEEN + V1-ing.',
        'Since = निश्चित समय से (since morning, since 2018).',
        'For = समय की अवधि से (for an hour, for two days).',
      ],
    },

    // ── SECTION 3: FUTURE TENSE ──
    {
      id: 'simple_future',
      number: 9,
      name: 'Simple Future Tense',
      hindiName: 'सामान्य भविष्य काल',
      meaningEn: 'Used for actions that will happen in the future.',
      meaningHi: 'जब कोई काम भविष्य में होगा।',
      examples: [
        { en: 'I will play cricket.', hi: 'मैं क्रिकेट खेलूँगा।' },
        { en: 'She will go to college.', hi: 'वह कॉलेज जाएगी।' },
        { en: 'They will help us.', hi: 'वे हमारी मदद करेंगे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + will + V1 + Object',
          hiRule: 'कर्ता + will + क्रिया का पहला रूप + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + will + not + V1 + Object',
          hiRule: 'कर्ता + will + not + क्रिया का पहला रूप + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Will + Subject + V1 + Object?',
          hiRule: 'क्या + Will + कर्ता + क्रिया का पहला रूप + कर्म?',
        },
      ],
      importantRules: [
        'Modern English uses WILL with all subjects (I, We, You, They, He, She, It).',
        'Will is always followed directly by the base verb (V1) without -s or -ing.',
      ],
    },
    {
      id: 'future_continuous',
      number: 10,
      name: 'Future Continuous Tense',
      hindiName: 'अपूर्ण भविष्य काल',
      meaningEn: 'Used for an action that will be ongoing or happening at a specific time in the future.',
      meaningHi: 'जब कोई काम भविष्य में किसी निश्चित समय पर जारी होगा।',
      examples: [
        { en: 'I will be studying.', hi: 'मैं पढ़ाई कर रहा होऊँगा।' },
        { en: 'She will be cooking food.', hi: 'वह खाना बना रही होगी।' },
        { en: 'They will be playing cricket.', hi: 'वे क्रिकेट खेल रहे होंगे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + will + be + V1-ing + Object',
          hiRule: 'कर्ता + will + be + क्रिया में ing + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + will + not + be + V1-ing + Object',
          hiRule: 'कर्ता + will + not + be + क्रिया में ing + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Will + Subject + be + V1-ing + Object?',
          hiRule: 'क्या + Will + कर्ता + be + क्रिया में ing + कर्म?',
        },
      ],
      importantRules: [
        'Formula: will + be + V1-ing for all persons and numbers.',
        'Negative: will not be (or won\'t be) + V1-ing.',
      ],
    },
    {
      id: 'future_perfect',
      number: 11,
      name: 'Future Perfect Tense',
      hindiName: 'पूर्ण भविष्य काल',
      meaningEn: 'Used for an action that will be completed before a particular time or event in the future.',
      meaningHi: 'जब भविष्य में किसी निश्चित समय तक कोई काम पूरा हो चुका होगा।',
      examples: [
        { en: 'I will have completed my homework.', hi: 'मैं अपना होमवर्क पूरा कर चुका होऊँगा।' },
        { en: 'She will have reached home.', hi: 'वह घर पहुँच चुकी होगी।' },
        { en: 'They will have finished the work by evening.', hi: 'वे शाम तक काम पूरा कर चुके होंगे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + will + have + V3 + Object',
          hiRule: 'कर्ता + will + have + क्रिया का तीसरा रूप + कर्म',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + will + not + have + V3 + Object',
          hiRule: 'कर्ता + will + not + have + क्रिया का तीसरा रूप + कर्म',
        },
        {
          type: 'Question (?)',
          enRule: 'Will + Subject + have + V3 + Object?',
          hiRule: 'क्या + Will + कर्ता + have + क्रिया का तीसरा रूप + कर्म?',
        },
      ],
      importantRules: [
        'Formula: will + have + V3 (Past Participle).',
        'Time expressions commonly used: by tomorrow, by 6 PM, by next week.',
      ],
    },
    {
      id: 'future_perfect_continuous',
      number: 12,
      name: 'Future Perfect Continuous Tense',
      hindiName: 'पूर्ण अपूर्ण भविष्य काल',
      meaningEn: 'Used for an action that will have been continuing for a certain period by a specific time in the future.',
      meaningHi: 'जब भविष्य में किसी निश्चित समय तक कोई काम कुछ समय से लगातार जारी होगा।',
      examples: [
        { en: 'I will have been studying for three hours.', hi: 'मैं तीन घंटे से पढ़ाई कर रहा होऊँगा।' },
        { en: 'She will have been working for five years.', hi: 'वह पाँच साल से काम कर रही होगी।' },
        { en: 'They will have been living here since 2020.', hi: 'वे 2020 से यहाँ रह रहे होंगे।' },
      ],
      rules: [
        {
          type: 'Positive (+)',
          enRule: 'Subject + will + have + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + will + have + been + क्रिया में ing + समय',
        },
        {
          type: 'Negative (-)',
          enRule: 'Subject + will + not + have + been + V1-ing + since/for + time',
          hiRule: 'कर्ता + will + not + have + been + क्रिया में ing + समय',
        },
        {
          type: 'Question (?)',
          enRule: 'Will + Subject + have + been + V1-ing + since/for + time?',
          hiRule: 'क्या + Will + कर्ता + have + been + क्रिया में ing + समय?',
        },
      ],
      importantRules: [
        'Formula: will + have + been + V1-ing + (since/for + time).',
        'Used to emphasize duration before a future point in time.',
      ],
    },
  ],

  quiz: [
    // ── SECTION 1: PRESENT TENSE (Q1 - Q20) ──
    // 1. Simple Present Tense (Q1 - Q5)
    {
      id: 1,
      qNumber: 1,
      section: 'Present Tense',
      subTense: '1. Simple Present Tense',
      question: 'She _____ to school every day.',
      options: [
        { key: 'A', text: 'go' },
        { key: 'B', text: 'goes' },
        { key: 'C', text: 'going' },
        { key: 'D', text: 'gone' },
      ],
      correctAnswer: 'B',
      explanation: 'With third-person singular subject "She" in simple present tense, the verb takes -es: "goes".',
    },
    {
      id: 2,
      qNumber: 2,
      section: 'Present Tense',
      subTense: '1. Simple Present Tense',
      question: 'They _____ cricket every Sunday.',
      options: [
        { key: 'A', text: 'plays' },
        { key: 'B', text: 'playing' },
        { key: 'C', text: 'play' },
        { key: 'D', text: 'played' },
      ],
      correctAnswer: 'C',
      explanation: 'Plural subject "They" takes the base verb (V1) without -s/-es: "play".',
    },
    {
      id: 3,
      qNumber: 3,
      section: 'Present Tense',
      subTense: '1. Simple Present Tense',
      question: 'My father _____ in a bank.',
      options: [
        { key: 'A', text: 'work' },
        { key: 'B', text: 'working' },
        { key: 'C', text: 'works' },
        { key: 'D', text: 'worked' },
      ],
      correctAnswer: 'C',
      explanation: '"My father" is third-person singular (he), requiring the verb with -s: "works".',
    },
    {
      id: 4,
      qNumber: 4,
      section: 'Present Tense',
      subTense: '1. Simple Present Tense',
      question: 'The sun _____ in the east.',
      options: [
        { key: 'A', text: 'rise' },
        { key: 'B', text: 'rises' },
        { key: 'C', text: 'rising' },
        { key: 'D', text: 'rose' },
      ],
      correctAnswer: 'B',
      explanation: 'Universal facts take simple present tense with singular subject "The sun": "rises".',
    },
    {
      id: 5,
      qNumber: 5,
      section: 'Present Tense',
      subTense: '1. Simple Present Tense',
      question: 'He does not _____ tea.',
      options: [
        { key: 'A', text: 'drinks' },
        { key: 'B', text: 'drinking' },
        { key: 'C', text: 'drank' },
        { key: 'D', text: 'drink' },
      ],
      correctAnswer: 'D',
      explanation: 'After the auxiliary "does not", the main verb always reverts to base form (V1): "drink".',
    },

    // 2. Present Continuous Tense (Q6 - Q10)
    {
      id: 6,
      qNumber: 6,
      section: 'Present Tense',
      subTense: '2. Present Continuous Tense',
      question: 'I _____ English right now.',
      options: [
        { key: 'A', text: 'learn' },
        { key: 'B', text: 'am learning' },
        { key: 'C', text: 'learned' },
        { key: 'D', text: 'have learned' },
      ],
      correctAnswer: 'B',
      explanation: '"Right now" indicates ongoing present action with "I": "am learning".',
    },
    {
      id: 7,
      qNumber: 7,
      section: 'Present Tense',
      subTense: '2. Present Continuous Tense',
      question: 'She _____ food in the kitchen.',
      options: [
        { key: 'A', text: 'is cooking' },
        { key: 'B', text: 'are cooking' },
        { key: 'C', text: 'cook' },
        { key: 'D', text: 'cooked' },
      ],
      correctAnswer: 'A',
      explanation: 'Singular subject "She" pairs with "is + V1-ing": "is cooking".',
    },
    {
      id: 8,
      qNumber: 8,
      section: 'Present Tense',
      subTense: '2. Present Continuous Tense',
      question: 'They _____ football at the moment.',
      options: [
        { key: 'A', text: 'plays' },
        { key: 'B', text: 'played' },
        { key: 'C', text: 'are playing' },
        { key: 'D', text: 'have played' },
      ],
      correctAnswer: 'C',
      explanation: '"At the moment" with plural subject "They" takes "are playing".',
    },
    {
      id: 9,
      qNumber: 9,
      section: 'Present Tense',
      subTense: '2. Present Continuous Tense',
      question: 'He _____ TV now.',
      options: [
        { key: 'A', text: 'watch' },
        { key: 'B', text: 'watches' },
        { key: 'C', text: 'is watching' },
        { key: 'D', text: 'watched' },
      ],
      correctAnswer: 'C',
      explanation: '"He" with "now" takes present continuous: "is watching".',
    },
    {
      id: 10,
      qNumber: 10,
      section: 'Present Tense',
      subTense: '2. Present Continuous Tense',
      question: 'We _____ for the teacher.',
      options: [
        { key: 'A', text: 'is waiting' },
        { key: 'B', text: 'are waiting' },
        { key: 'C', text: 'waits' },
        { key: 'D', text: 'waited' },
      ],
      correctAnswer: 'B',
      explanation: 'Plural subject "We" pairs with "are waiting".',
    },

    // 3. Present Perfect Tense (Q11 - Q15)
    {
      id: 11,
      qNumber: 11,
      section: 'Present Tense',
      subTense: '3. Present Perfect Tense',
      question: 'I _____ my homework.',
      options: [
        { key: 'A', text: 'have completed' },
        { key: 'B', text: 'has completed' },
        { key: 'C', text: 'completing' },
        { key: 'D', text: 'complete' },
      ],
      correctAnswer: 'A',
      explanation: 'Pronoun "I" takes "have" + past participle (V3): "have completed".',
    },
    {
      id: 12,
      qNumber: 12,
      section: 'Present Tense',
      subTense: '3. Present Perfect Tense',
      question: 'She _____ the letter.',
      options: [
        { key: 'A', text: 'have written' },
        { key: 'B', text: 'has written' },
        { key: 'C', text: 'writing' },
        { key: 'D', text: 'write' },
      ],
      correctAnswer: 'B',
      explanation: '"She" is third-person singular, taking "has" + V3 "written": "has written".',
    },
    {
      id: 13,
      qNumber: 13,
      section: 'Present Tense',
      subTense: '3. Present Perfect Tense',
      question: 'They _____ their lunch.',
      options: [
        { key: 'A', text: 'has eaten' },
        { key: 'B', text: 'eat' },
        { key: 'C', text: 'have eaten' },
        { key: 'D', text: 'eating' },
      ],
      correctAnswer: 'C',
      explanation: 'Plural subject "They" takes "have eaten" (have + V3).',
    },
    {
      id: 14,
      qNumber: 14,
      section: 'Present Tense',
      subTense: '3. Present Perfect Tense',
      question: 'He _____ his keys.',
      options: [
        { key: 'A', text: 'have lost' },
        { key: 'B', text: 'loses' },
        { key: 'C', text: 'losing' },
        { key: 'D', text: 'has lost' },
      ],
      correctAnswer: 'D',
      explanation: 'Singular subject "He" takes "has lost".',
    },
    {
      id: 15,
      qNumber: 15,
      section: 'Present Tense',
      subTense: '3. Present Perfect Tense',
      question: 'We _____ this movie before.',
      options: [
        { key: 'A', text: 'have seen' },
        { key: 'B', text: 'has seen' },
        { key: 'C', text: 'seeing' },
        { key: 'D', text: 'saw' },
      ],
      correctAnswer: 'A',
      explanation: '"We" takes "have" + past participle of see ("seen"): "have seen".',
    },

    // 4. Present Perfect Continuous Tense (Q16 - Q20)
    {
      id: 16,
      qNumber: 16,
      section: 'Present Tense',
      subTense: '4. Present Perfect Continuous Tense',
      question: 'I _____ for two hours.',
      options: [
        { key: 'A', text: 'am studying' },
        { key: 'B', text: 'have been studying' },
        { key: 'C', text: 'has been studying' },
        { key: 'D', text: 'studied' },
      ],
      correctAnswer: 'B',
      explanation: 'With duration "for two hours", "I" takes "have been studying".',
    },
    {
      id: 17,
      qNumber: 17,
      section: 'Present Tense',
      subTense: '4. Present Perfect Continuous Tense',
      question: 'She _____ here since 2020.',
      options: [
        { key: 'A', text: 'has been working' },
        { key: 'B', text: 'have been working' },
        { key: 'C', text: 'is working' },
        { key: 'D', text: 'worked' },
      ],
      correctAnswer: 'A',
      explanation: 'With point of time "since 2020", "She" takes "has been working".',
    },
    {
      id: 18,
      qNumber: 18,
      section: 'Present Tense',
      subTense: '4. Present Perfect Continuous Tense',
      question: 'They _____ cricket for three hours.',
      options: [
        { key: 'A', text: 'plays' },
        { key: 'B', text: 'have been playing' },
        { key: 'C', text: 'has been playing' },
        { key: 'D', text: 'played' },
      ],
      correctAnswer: 'B',
      explanation: 'Plural subject "They" takes "have been playing".',
    },
    {
      id: 19,
      qNumber: 19,
      section: 'Present Tense',
      subTense: '4. Present Perfect Continuous Tense',
      question: 'He _____ since morning.',
      options: [
        { key: 'A', text: 'has been sleeping' },
        { key: 'B', text: 'have been sleeping' },
        { key: 'C', text: 'is sleep' },
        { key: 'D', text: 'slept' },
      ],
      correctAnswer: 'A',
      explanation: '"He" with "since morning" takes "has been sleeping".',
    },
    {
      id: 20,
      qNumber: 20,
      section: 'Present Tense',
      subTense: '4. Present Perfect Continuous Tense',
      question: 'We _____ English for six months.',
      options: [
        { key: 'A', text: 'learns' },
        { key: 'B', text: 'learned' },
        { key: 'C', text: 'have been learning' },
        { key: 'D', text: 'has been learning' },
      ],
      correctAnswer: 'C',
      explanation: '"We" takes "have been learning" for continuous duration.',
    },

    // ── SECTION 2: PAST TENSE (Q21 - Q40) ──
    // 5. Simple Past Tense (Q21 - Q25)
    {
      id: 21,
      qNumber: 21,
      section: 'Past Tense',
      subTense: '5. Simple Past Tense',
      question: 'I _____ to Delhi yesterday.',
      options: [
        { key: 'A', text: 'go' },
        { key: 'B', text: 'went' },
        { key: 'C', text: 'gone' },
        { key: 'D', text: 'going' },
      ],
      correctAnswer: 'B',
      explanation: 'Time marker "yesterday" requires simple past V2 of go: "went".',
    },
    {
      id: 22,
      qNumber: 22,
      section: 'Past Tense',
      subTense: '5. Simple Past Tense',
      question: 'She _____ a beautiful song.',
      options: [
        { key: 'A', text: 'sings' },
        { key: 'B', text: 'singing' },
        { key: 'C', text: 'sang' },
        { key: 'D', text: 'sung' },
      ],
      correctAnswer: 'C',
      explanation: 'Past simple V2 form of sing is "sang".',
    },
    {
      id: 23,
      qNumber: 23,
      section: 'Past Tense',
      subTense: '5. Simple Past Tense',
      question: 'They _____ cricket last Sunday.',
      options: [
        { key: 'A', text: 'played' },
        { key: 'B', text: 'play' },
        { key: 'C', text: 'playing' },
        { key: 'D', text: 'plays' },
      ],
      correctAnswer: 'A',
      explanation: '"Last Sunday" requires regular past tense V2: "played".',
    },
    {
      id: 24,
      qNumber: 24,
      section: 'Past Tense',
      subTense: '5. Simple Past Tense',
      question: 'He did not _____ to school yesterday.',
      options: [
        { key: 'A', text: 'went' },
        { key: 'B', text: 'goes' },
        { key: 'C', text: 'going' },
        { key: 'D', text: 'go' },
      ],
      correctAnswer: 'D',
      explanation: 'After negative auxiliary "did not", use the base form (V1): "go".',
    },
    {
      id: 25,
      qNumber: 25,
      section: 'Past Tense',
      subTense: '5. Simple Past Tense',
      question: '_____ you watch the movie last night?',
      options: [
        { key: 'A', text: 'Do' },
        { key: 'B', text: 'Did' },
        { key: 'C', text: 'Does' },
        { key: 'D', text: 'Have' },
      ],
      correctAnswer: 'B',
      explanation: 'Past simple questions use the auxiliary "Did".',
    },

    // 6. Past Continuous Tense (Q26 - Q30)
    {
      id: 26,
      qNumber: 26,
      section: 'Past Tense',
      subTense: '6. Past Continuous Tense',
      question: 'I _____ when you called me.',
      options: [
        { key: 'A', text: 'was sleeping' },
        { key: 'B', text: 'am sleeping' },
        { key: 'C', text: 'were sleeping' },
        { key: 'D', text: 'sleep' },
      ],
      correctAnswer: 'A',
      explanation: '"I" with ongoing past action takes "was sleeping".',
    },
    {
      id: 27,
      qNumber: 27,
      section: 'Past Tense',
      subTense: '6. Past Continuous Tense',
      question: 'They _____ football at 5 PM yesterday.',
      options: [
        { key: 'A', text: 'is playing' },
        { key: 'B', text: 'played' },
        { key: 'C', text: 'were playing' },
        { key: 'D', text: 'are playing' },
      ],
      correctAnswer: 'C',
      explanation: 'Plural "They" with past specific time takes "were playing".',
    },
    {
      id: 28,
      qNumber: 28,
      section: 'Past Tense',
      subTense: '6. Past Continuous Tense',
      question: 'She _____ food when I arrived.',
      options: [
        { key: 'A', text: 'cook' },
        { key: 'B', text: 'was cooking' },
        { key: 'C', text: 'were cooking' },
        { key: 'D', text: 'cooks' },
      ],
      correctAnswer: 'B',
      explanation: '"She" takes "was cooking".',
    },
    {
      id: 29,
      qNumber: 29,
      section: 'Past Tense',
      subTense: '6. Past Continuous Tense',
      question: 'We _____ for the bus.',
      options: [
        { key: 'A', text: 'was waiting' },
        { key: 'B', text: 'are waiting' },
        { key: 'C', text: 'waits' },
        { key: 'D', text: 'were waiting' },
      ],
      correctAnswer: 'D',
      explanation: 'Plural subject "We" takes "were waiting".',
    },
    {
      id: 30,
      qNumber: 30,
      section: 'Past Tense',
      subTense: '6. Past Continuous Tense',
      question: 'He _____ not studying at that time.',
      options: [
        { key: 'A', text: 'was' },
        { key: 'B', text: 'were' },
        { key: 'C', text: 'is' },
        { key: 'D', text: 'has' },
      ],
      correctAnswer: 'A',
      explanation: '"He" takes "was not studying".',
    },

    // 7. Past Perfect Tense (Q31 - Q35)
    {
      id: 31,
      qNumber: 31,
      section: 'Past Tense',
      subTense: '7. Past Perfect Tense',
      question: 'I _____ my homework before dinner.',
      options: [
        { key: 'A', text: 'have completed' },
        { key: 'B', text: 'had completed' },
        { key: 'C', text: 'complete' },
        { key: 'D', text: 'completing' },
      ],
      correctAnswer: 'B',
      explanation: 'Action completed before a past point ("before dinner") takes "had completed".',
    },
    {
      id: 32,
      qNumber: 32,
      section: 'Past Tense',
      subTense: '7. Past Perfect Tense',
      question: 'She _____ before I reached the station.',
      options: [
        { key: 'A', text: 'leaves' },
        { key: 'B', text: 'has left' },
        { key: 'C', text: 'had left' },
        { key: 'D', text: 'leaving' },
      ],
      correctAnswer: 'C',
      explanation: 'The earlier action completed before "reached" takes past perfect: "had left".',
    },
    {
      id: 33,
      qNumber: 33,
      section: 'Past Tense',
      subTense: '7. Past Perfect Tense',
      question: 'They _____ the match before it started raining.',
      options: [
        { key: 'A', text: 'had won' },
        { key: 'B', text: 'have won' },
        { key: 'C', text: 'win' },
        { key: 'D', text: 'winning' },
      ],
      correctAnswer: 'A',
      explanation: 'Prior completed past action takes "had won".',
    },
    {
      id: 34,
      qNumber: 34,
      section: 'Past Tense',
      subTense: '7. Past Perfect Tense',
      question: 'He _____ the book before the exam.',
      options: [
        { key: 'A', text: 'read' },
        { key: 'B', text: 'has read' },
        { key: 'C', text: 'reading' },
        { key: 'D', text: 'had read' },
      ],
      correctAnswer: 'D',
      explanation: 'Completed action prior to past event takes "had read".',
    },
    {
      id: 35,
      qNumber: 35,
      section: 'Past Tense',
      subTense: '7. Past Perfect Tense',
      question: 'The train _____ before we reached the station.',
      options: [
        { key: 'A', text: 'has departed' },
        { key: 'B', text: 'had departed' },
        { key: 'C', text: 'departs' },
        { key: 'D', text: 'departing' },
      ],
      correctAnswer: 'B',
      explanation: 'Classic two-event past structure: earlier action is "had departed".',
    },

    // 8. Past Perfect Continuous Tense (Q36 - Q40)
    {
      id: 36,
      qNumber: 36,
      section: 'Past Tense',
      subTense: '8. Past Perfect Continuous Tense',
      question: 'I _____ for two hours before he arrived.',
      options: [
        { key: 'A', text: 'had been waiting' },
        { key: 'B', text: 'have been waiting' },
        { key: 'C', text: 'was waiting' },
        { key: 'D', text: 'am waiting' },
      ],
      correctAnswer: 'A',
      explanation: 'Continuous duration before another past action takes "had been waiting".',
    },
    {
      id: 37,
      qNumber: 37,
      section: 'Past Tense',
      subTense: '8. Past Perfect Continuous Tense',
      question: 'She _____ for five years before she resigned.',
      options: [
        { key: 'A', text: 'has been working' },
        { key: 'B', text: 'had been working' },
        { key: 'C', text: 'is working' },
        { key: 'D', text: 'works' },
      ],
      correctAnswer: 'B',
      explanation: 'Prior continuous past duration takes "had been working".',
    },
    {
      id: 38,
      qNumber: 38,
      section: 'Past Tense',
      subTense: '8. Past Perfect Continuous Tense',
      question: 'They _____ cricket for an hour before it started raining.',
      options: [
        { key: 'A', text: 'play' },
        { key: 'B', text: 'have been playing' },
        { key: 'C', text: 'had been playing' },
        { key: 'D', text: 'are playing' },
      ],
      correctAnswer: 'C',
      explanation: 'Ongoing action before rain started takes "had been playing".',
    },
    {
      id: 39,
      qNumber: 39,
      section: 'Past Tense',
      subTense: '8. Past Perfect Continuous Tense',
      question: 'He _____ since morning before he took a break.',
      options: [
        { key: 'A', text: 'had been studying' },
        { key: 'B', text: 'has been studying' },
        { key: 'C', text: 'studies' },
        { key: 'D', text: 'is studying' },
      ],
      correctAnswer: 'A',
      explanation: 'Past continuous with "since morning" takes "had been studying".',
    },
    {
      id: 40,
      qNumber: 40,
      section: 'Past Tense',
      subTense: '8. Past Perfect Continuous Tense',
      question: 'We _____ there for three hours before the bus came.',
      options: [
        { key: 'A', text: 'have been standing' },
        { key: 'B', text: 'stand' },
        { key: 'C', text: 'are standing' },
        { key: 'D', text: 'had been standing' },
      ],
      correctAnswer: 'D',
      explanation: 'Standing duration before the bus arrived takes "had been standing".',
    },

    // ── SECTION 3: FUTURE TENSE (Q41 - Q60) ──
    // 9. Simple Future Tense (Q41 - Q45)
    {
      id: 41,
      qNumber: 41,
      section: 'Future Tense',
      subTense: '9. Simple Future Tense',
      question: 'I _____ you tomorrow.',
      options: [
        { key: 'A', text: 'called' },
        { key: 'B', text: 'will call' },
        { key: 'C', text: 'calling' },
        { key: 'D', text: 'calls' },
      ],
      correctAnswer: 'B',
      explanation: 'Future time marker "tomorrow" takes will + base verb: "will call".',
    },
    {
      id: 42,
      qNumber: 42,
      section: 'Future Tense',
      subTense: '9. Simple Future Tense',
      question: 'She _____ to Mumbai next week.',
      options: [
        { key: 'A', text: 'will go' },
        { key: 'B', text: 'went' },
        { key: 'C', text: 'goes' },
        { key: 'D', text: 'going' },
      ],
      correctAnswer: 'A',
      explanation: '"Next week" indicates future plan: "will go".',
    },
    {
      id: 43,
      qNumber: 43,
      section: 'Future Tense',
      subTense: '9. Simple Future Tense',
      question: 'They _____ the match tomorrow.',
      options: [
        { key: 'A', text: 'played' },
        { key: 'B', text: 'playing' },
        { key: 'C', text: 'will play' },
        { key: 'D', text: 'plays' },
      ],
      correctAnswer: 'C',
      explanation: 'Future simple takes "will play".',
    },
    {
      id: 44,
      qNumber: 44,
      section: 'Future Tense',
      subTense: '9. Simple Future Tense',
      question: 'He _____ not attend the meeting.',
      options: [
        { key: 'A', text: 'did' },
        { key: 'B', text: 'does' },
        { key: 'C', text: 'has' },
        { key: 'D', text: 'will' },
      ],
      correctAnswer: 'D',
      explanation: 'Future negative statement takes "will not attend".',
    },
    {
      id: 45,
      qNumber: 45,
      section: 'Future Tense',
      subTense: '9. Simple Future Tense',
      question: '_____ you help me tomorrow?',
      options: [
        { key: 'A', text: 'Did' },
        { key: 'B', text: 'Will' },
        { key: 'C', text: 'Does' },
        { key: 'D', text: 'Have' },
      ],
      correctAnswer: 'B',
      explanation: 'Future interrogative for "tomorrow" begins with "Will".',
    },

    // 10. Future Continuous Tense (Q46 - Q50)
    {
      id: 46,
      qNumber: 46,
      section: 'Future Tense',
      subTense: '10. Future Continuous Tense',
      question: 'I _____ at 8 PM tonight.',
      options: [
        { key: 'A', text: 'will study' },
        { key: 'B', text: 'will be studying' },
        { key: 'C', text: 'studied' },
        { key: 'D', text: 'have studied' },
      ],
      correctAnswer: 'B',
      explanation: 'Specific future point in time ("at 8 PM tonight") takes future continuous: "will be studying".',
    },
    {
      id: 47,
      qNumber: 47,
      section: 'Future Tense',
      subTense: '10. Future Continuous Tense',
      question: 'She _____ food at this time tomorrow.',
      options: [
        { key: 'A', text: 'cooks' },
        { key: 'B', text: 'cooked' },
        { key: 'C', text: 'will be cooking' },
        { key: 'D', text: 'has cooked' },
      ],
      correctAnswer: 'C',
      explanation: '"At this time tomorrow" takes "will be cooking".',
    },
    {
      id: 48,
      qNumber: 48,
      section: 'Future Tense',
      subTense: '10. Future Continuous Tense',
      question: 'They _____ cricket tomorrow evening.',
      options: [
        { key: 'A', text: 'will be playing' },
        { key: 'B', text: 'played' },
        { key: 'C', text: 'plays' },
        { key: 'D', text: 'have played' },
      ],
      correctAnswer: 'A',
      explanation: 'Future continuous action takes "will be playing".',
    },
    {
      id: 49,
      qNumber: 49,
      section: 'Future Tense',
      subTense: '10. Future Continuous Tense',
      question: 'We _____ for you at the station.',
      options: [
        { key: 'A', text: 'waits' },
        { key: 'B', text: 'waited' },
        { key: 'C', text: 'will waiting' },
        { key: 'D', text: 'will be waiting' },
      ],
      correctAnswer: 'D',
      explanation: 'Correct future continuous construction is "will be waiting" (needs "be").',
    },
    {
      id: 50,
      qNumber: 50,
      section: 'Future Tense',
      subTense: '10. Future Continuous Tense',
      question: 'He _____ not sleeping at midnight.',
      options: [
        { key: 'A', text: 'will' },
        { key: 'B', text: 'will be' },
        { key: 'C', text: 'will have' },
        { key: 'D', text: 'was' },
      ],
      correctAnswer: 'B',
      explanation: 'Negative future continuous takes "will be not sleeping" (or "will not be sleeping") -> option B "will be".',
    },

    // 11. Future Perfect Tense (Q51 - Q55)
    {
      id: 51,
      qNumber: 51,
      section: 'Future Tense',
      subTense: '11. Future Perfect Tense',
      question: 'I _____ my work by tomorrow.',
      options: [
        { key: 'A', text: 'will complete' },
        { key: 'B', text: 'will have completed' },
        { key: 'C', text: 'completed' },
        { key: 'D', text: 'completing' },
      ],
      correctAnswer: 'B',
      explanation: '"By tomorrow" marks future completion: "will have completed".',
    },
    {
      id: 52,
      qNumber: 52,
      section: 'Future Tense',
      subTense: '11. Future Perfect Tense',
      question: 'She _____ home by 6 PM.',
      options: [
        { key: 'A', text: 'will have reached' },
        { key: 'B', text: 'will reaching' },
        { key: 'C', text: 'has reached' },
        { key: 'D', text: 'reached' },
      ],
      correctAnswer: 'A',
      explanation: '"By 6 PM" takes future perfect: "will have reached".',
    },
    {
      id: 53,
      qNumber: 53,
      section: 'Future Tense',
      subTense: '11. Future Perfect Tense',
      question: 'They _____ the project by next week.',
      options: [
        { key: 'A', text: 'finish' },
        { key: 'B', text: 'finished' },
        { key: 'C', text: 'will have finished' },
        { key: 'D', text: 'finishing' },
      ],
      correctAnswer: 'C',
      explanation: '"By next week" takes "will have finished".',
    },
    {
      id: 54,
      qNumber: 54,
      section: 'Future Tense',
      subTense: '11. Future Perfect Tense',
      question: 'He _____ the book by Monday.',
      options: [
        { key: 'A', text: 'will read' },
        { key: 'B', text: 'reads' },
        { key: 'C', text: 'reading' },
        { key: 'D', text: 'will have read' },
      ],
      correctAnswer: 'D',
      explanation: 'Completion by future deadline takes "will have read".',
    },
    {
      id: 55,
      qNumber: 55,
      section: 'Future Tense',
      subTense: '11. Future Perfect Tense',
      question: 'We _____ the exam by next month.',
      options: [
        { key: 'A', text: 'will have taken' },
        { key: 'B', text: 'have taken' },
        { key: 'C', text: 'taking' },
        { key: 'D', text: 'took' },
      ],
      correctAnswer: 'A',
      explanation: 'Future deadline "by next month" takes "will have taken".',
    },

    // 12. Future Perfect Continuous Tense (Q56 - Q60)
    {
      id: 56,
      qNumber: 56,
      section: 'Future Tense',
      subTense: '12. Future Perfect Continuous Tense',
      question: 'By next year, I _____ here for five years.',
      options: [
        { key: 'A', text: 'will work' },
        { key: 'B', text: 'will have been working' },
        { key: 'C', text: 'worked' },
        { key: 'D', text: 'have worked' },
      ],
      correctAnswer: 'B',
      explanation: 'Future continuous duration ("By next year... for five years") takes "will have been working".',
    },
    {
      id: 57,
      qNumber: 57,
      section: 'Future Tense',
      subTense: '12. Future Perfect Continuous Tense',
      question: 'By 5 PM, she _____ for three hours.',
      options: [
        { key: 'A', text: 'will have been studying' },
        { key: 'B', text: 'has been studying' },
        { key: 'C', text: 'studied' },
        { key: 'D', text: 'will study' },
      ],
      correctAnswer: 'A',
      explanation: '"By 5 PM... for three hours" takes "will have been studying".',
    },
    {
      id: 58,
      qNumber: 58,
      section: 'Future Tense',
      subTense: '12. Future Perfect Continuous Tense',
      question: 'By December, they _____ in this city for ten years.',
      options: [
        { key: 'A', text: 'live' },
        { key: 'B', text: 'lived' },
        { key: 'C', text: 'will have been living' },
        { key: 'D', text: 'are living' },
      ],
      correctAnswer: 'C',
      explanation: 'Future milestone duration takes "will have been living".',
    },
    {
      id: 59,
      qNumber: 59,
      section: 'Future Tense',
      subTense: '12. Future Perfect Continuous Tense',
      question: 'By next month, he _____ English for one year.',
      options: [
        { key: 'A', text: 'learns' },
        { key: 'B', text: 'will have been learning' },
        { key: 'C', text: 'learned' },
        { key: 'D', text: 'has learned' },
      ],
      correctAnswer: 'B',
      explanation: 'Future duration takes "will have been learning".',
    },
    {
      id: 60,
      qNumber: 60,
      section: 'Future Tense',
      subTense: '12. Future Perfect Continuous Tense',
      question: 'By 8 PM, we _____ for four hours.',
      options: [
        { key: 'A', text: 'wait' },
        { key: 'B', text: 'will be waiting' },
        { key: 'C', text: 'have waited' },
        { key: 'D', text: 'will have been waiting' },
      ],
      correctAnswer: 'D',
      explanation: '"By 8 PM... for four hours" takes "will have been waiting".',
    },
  ],
};

