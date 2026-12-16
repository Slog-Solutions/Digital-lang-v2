// Level C1 Advanced - Professional Communication Lesson Data
// Unit: c1_u01_prof_comm

export interface CommTypeItem {
  id: number;
  typeEnglish: string;
  typeHindi: string;
  definitionEnglish: string;
  definitionHindi: string;
  examples: { id: number; english: string; hindi: string }[];
  iconName: string;
  badgeColor: string;
}

export interface RuleItem {
  id: number;
  english: string;
  hindi: string;
  iconName: string;
}

export interface ContrastPair {
  id: number;
  unprofessional: string;
  professional: string;
  contextHindi: string;
}

export interface SentenceCategory {
  id: number;
  categoryEnglish: string;
  categoryHindi: string;
  sentences: { id: number; english: string; hindi: string }[];
}

export interface DialogueLine {
  id: number;
  speaker: string;
  role: 'Employee' | 'Manager' | 'Customer';
  english: string;
  hindi: string;
}

export interface ConversationScenario {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  situationEnglish: string;
  situationHindi: string;
  dialogue: DialogueLine[];
}

export interface SkillItem {
  id: number;
  nameEnglish: string;
  nameHindi: string;
  descEnglish: string;
  descHindi: string;
  iconName: string;
}

export interface FillBlankItem {
  id: number;
  sentenceBefore: string;
  sentenceAfter: string;
  correctAnswer: string;
  acceptableAnswers: string[];
  options: string[];
  hindiTranslation: string;
}

export interface ProfCommMCQ {
  id: number;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  explanationHindi: string;
}

export const PROFESSIONAL_COMM_C1_DATA = {
  level: 'CEFR C1 · Advanced',
  unitId: 'c1_u01_prof_comm',
  title: 'Professional Communication',
  hindiTitle: 'व्यावसायिक संचार',
  subheading: 'Master executive workplace communication: verbal, non-verbal, written, visual, etiquette rules, diplomatic contrast pairs, conversational roleplays, and competence quiz.',

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Professional Communication Masterclass (व्यावसायिक संचार)',
    hindiTitle: 'प्रोफेशनल कम्युनिकेशन मास्टरक्लास',
    description: 'Master executive communication at the workplace: polite assertiveness, respectful email and meeting etiquette, non-verbal presence, customer empathy, and diplomatic phrasing.',
    primarySrc: '/videos/Professional Communication final.mp4',
    secondarySrc: '/videos/professional_communication_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationText: '17:30 min',
    tag: 'Executive Workplace Communication',
  },

  // ── SECTION 1: WHAT IS PROFESSIONAL COMMUNICATION? ──
  explanation: {
    english: 'Professional communication means sharing information, thoughts, and ideas with other people in a polite, clear, and respectful manner at the workplace. It helps us communicate with teachers, students, colleagues, managers, customers, and other professionals.',
    hindi: 'Professional Communication का मतलब है कार्यस्थल (Workplace) पर दूसरे लोगों के साथ अपनी बात, विचार और जानकारी को विनम्र, स्पष्ट और सम्मानजनक तरीके से साझा करना। इसका उपयोग हम अपने शिक्षकों, सहकर्मियों, मैनेजर, ग्राहकों और अन्य लोगों के साथ बातचीत करने में करते हैं।',
    examples: [
      { id: 1, english: 'Talking to your manager.', hindi: 'अपने मैनेजर से बात करना।' },
      { id: 2, english: 'Sending an official email.', hindi: 'आधिकारिक ईमेल भेजना।' },
      { id: 3, english: 'Attending a meeting.', hindi: 'मीटिंग में भाग लेना।' },
      { id: 4, english: 'Talking to a customer.', hindi: 'ग्राहक से बात करना।' },
    ],
  },

  // ── SECTION 2: TYPES OF PROFESSIONAL COMMUNICATION ──
  types: [
    {
      id: 1,
      typeEnglish: '1. Verbal Communication',
      typeHindi: 'मौखिक संचार',
      definitionEnglish: 'Communicating through spoken words.',
      definitionHindi: 'बोलकर अपनी बात दूसरों तक पहुँचाना मौखिक संचार कहलाता है।',
      examples: [
        { id: 1, english: 'Talking to your manager.', hindi: 'मैनेजर से बात करना।' },
        { id: 2, english: 'Giving a presentation.', hindi: 'प्रेजेंटेशन देना।' },
        { id: 3, english: 'Attending an interview.', hindi: 'इंटरव्यू देना।' },
      ],
      iconName: 'Mic',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
    },
    {
      id: 2,
      typeEnglish: '2. Non-Verbal Communication',
      typeHindi: 'गैर-मौखिक संचार',
      definitionEnglish: 'Communicating without using words. We use body language, facial expressions, eye contact, and gestures.',
      definitionHindi: 'बिना बोले अपने विचार व्यक्त करना गैर-मौखिक संचार कहलाता है।',
      examples: [
        { id: 1, english: 'Smiling', hindi: 'मुस्कुराना' },
        { id: 2, english: 'Eye contact', hindi: 'आँखों से संपर्क बनाना' },
        { id: 3, english: 'Nodding your head', hindi: 'सिर हिलाना' },
        { id: 4, english: 'Maintaining good posture', hindi: 'सही तरीके से बैठना या खड़ा होना' },
      ],
      iconName: 'Smile',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 3,
      typeEnglish: '3. Written Communication',
      typeHindi: 'लिखित संचार',
      definitionEnglish: 'Sharing information through written words.',
      definitionHindi: 'लिखकर अपनी जानकारी या विचार दूसरों तक पहुँचाना लिखित संचार कहलाता है।',
      examples: [
        { id: 1, english: 'Emails', hindi: 'ईमेल' },
        { id: 2, english: 'Letters', hindi: 'पत्र' },
        { id: 3, english: 'Reports', hindi: 'रिपोर्ट' },
        { id: 4, english: 'Messages', hindi: 'संदेश' },
      ],
      iconName: 'FileText',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
    },
    {
      id: 4,
      typeEnglish: '4. Visual Communication',
      typeHindi: 'दृश्य संचार',
      definitionEnglish: 'Sharing information through pictures, charts, graphs, and presentations.',
      definitionHindi: 'चित्रों, चार्ट, ग्राफ और प्रेजेंटेशन के माध्यम से जानकारी देना दृश्य संचार कहलाता है।',
      examples: [
        { id: 1, english: 'Charts', hindi: 'चार्ट' },
        { id: 2, english: 'Graphs', hindi: 'ग्राफ' },
        { id: 3, english: 'PowerPoint presentations', hindi: 'प्रेजेंटेशन' },
      ],
      iconName: 'BarChart3',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    },
  ] as CommTypeItem[],

  // ── SECTION 3: 10 IMPORTANT RULES ──
  rules: [
    { id: 1, english: 'Speak politely.', hindi: 'विनम्रता से बात करें।', iconName: 'MessageCircle' },
    { id: 2, english: 'Listen carefully.', hindi: 'ध्यान से सुनें।', iconName: 'Headphones' },
    { id: 3, english: 'Use simple and clear language.', hindi: 'सरल और स्पष्ट भाषा का प्रयोग करें।', iconName: 'Sparkles' },
    { id: 4, english: 'Respect everyone.', hindi: 'सभी का सम्मान करें।', iconName: 'HeartHandshake' },
    { id: 5, english: 'Do not interrupt others.', hindi: 'दूसरों की बात बीच में न काटें।', iconName: 'VolumeX' },
    { id: 6, english: 'Maintain eye contact.', hindi: 'सामने वाले से आँखों का संपर्क बनाए रखें।', iconName: 'Eye' },
    { id: 7, english: 'Be confident.', hindi: 'आत्मविश्वास रखें।', iconName: 'ShieldCheck' },
    { id: 8, english: 'Use professional language.', hindi: 'व्यावसायिक भाषा का प्रयोग करें।', iconName: 'Briefcase' },
    { id: 9, english: 'Be punctual.', hindi: 'समय के पाबंद रहें।', iconName: 'Clock3' },
    { id: 10, english: 'Avoid unnecessary arguments.', hindi: 'बेवजह बहस करने से बचें।', iconName: 'AlertTriangle' },
  ] as RuleItem[],

  // ── SECTION 4: PROFESSIONAL VS UNPROFESSIONAL ──
  contrastPairs: [
    {
      id: 1,
      unprofessional: 'Hey, what do you want?',
      professional: 'Hello, how can I help you?',
      contextHindi: 'ग्राहक या सहकर्मी का स्वागत करते समय',
    },
    {
      id: 2,
      unprofessional: 'Give me that file.',
      professional: 'Could you please share that file?',
      contextHindi: 'दस्तावेज या फाइल माँगते समय',
    },
    {
      id: 3,
      unprofessional: "I don't know.",
      professional: 'Let me check and get back to you.',
      contextHindi: 'जानकारी न होने पर जिम्मेदारी से उत्तर देते समय',
    },
    {
      id: 4,
      unprofessional: 'You are wrong.',
      professional: 'I understand your point, but I have a different opinion.',
      contextHindi: 'असहमति सम्मानपूर्वक व्यक्त करते समय',
    },
    {
      id: 5,
      unprofessional: 'Wait!',
      professional: 'Could you please wait for a moment?',
      contextHindi: 'किसी को इंतजार करने का अनुरोध करते समय',
    },
    {
      id: 6,
      unprofessional: "I can't do this.",
      professional: 'I will try my best to complete this task.',
      contextHindi: 'कठिन कार्य का सामना करते समय सकारात्मक दृष्टिकोण',
    },
  ] as ContrastPair[],

  // ── SECTION 5: COMMON PROFESSIONAL ENGLISH SENTENCES ──
  commonSentences: [
    {
      id: 1,
      categoryEnglish: 'Greetings',
      categoryHindi: 'अभिवादन',
      sentences: [
        { id: 1, english: 'Good morning, everyone.', hindi: 'आप सभी को सुप्रभात।' },
        { id: 2, english: 'How are you doing today?', hindi: 'आज आप कैसे हैं?' },
        { id: 3, english: "It's nice to meet you.", hindi: 'आपसे मिलकर अच्छा लगा।' },
        { id: 4, english: 'I hope you are doing well.', hindi: 'आशा है आप अच्छे होंगे।' },
      ],
    },
    {
      id: 2,
      categoryEnglish: 'Asking for Help',
      categoryHindi: 'मदद माँगना',
      sentences: [
        { id: 5, english: 'Could you please help me?', hindi: 'क्या आप कृपया मेरी मदद कर सकते हैं?' },
        { id: 6, english: 'Could you explain this again?', hindi: 'क्या आप इसे दोबारा समझा सकते हैं?' },
        { id: 7, english: 'May I ask you a question?', hindi: 'क्या मैं आपसे एक प्रश्न पूछ सकता हूँ?' },
        { id: 8, english: 'Could you please guide me?', hindi: 'क्या आप कृपया मेरा मार्गदर्शन कर सकते हैं?' },
      ],
    },
    {
      id: 3,
      categoryEnglish: 'Giving Opinions',
      categoryHindi: 'अपनी राय देना',
      sentences: [
        { id: 9, english: 'In my opinion, this is a good idea.', hindi: 'मेरी राय में यह एक अच्छा विचार है।' },
        { id: 10, english: 'I completely agree with you.', hindi: 'मैं आपसे पूरी तरह सहमत हूँ।' },
        { id: 11, english: 'I have a different opinion.', hindi: 'मेरी राय थोड़ी अलग है।' },
        { id: 12, english: 'I would like to add something.', hindi: 'मैं कुछ और जोड़ना चाहूँगा।' },
      ],
    },
    {
      id: 4,
      categoryEnglish: 'Ending a Conversation',
      categoryHindi: 'बातचीत समाप्त करना',
      sentences: [
        { id: 13, english: 'Thank you for your time.', hindi: 'अपना समय देने के लिए धन्यवाद।' },
        { id: 14, english: 'It was nice talking to you.', hindi: 'आपसे बात करके अच्छा लगा।' },
        { id: 15, english: 'Have a great day.', hindi: 'आपका दिन अच्छा रहे।' },
        { id: 16, english: 'I look forward to hearing from you.', hindi: 'मुझे आपके जवाब का इंतजार रहेगा।' },
      ],
    },
  ] as SentenceCategory[],

  // ── SECTION 6: EXAMPLES OF PROFESSIONAL COMMUNICATION (SCENARIOS) ──
  scenarios: [
    {
      id: 1,
      titleEnglish: 'Example 1: Talking to a Manager',
      titleHindi: 'उदाहरण 1: मैनेजर से बात करना',
      situationEnglish: 'An employee wants to ask for leave.',
      situationHindi: 'एक कर्मचारी छुट्टी माँगना चाहता है।',
      dialogue: [
        { id: 1, speaker: 'Employee', role: 'Employee', english: 'Good morning, Sir.', hindi: 'सुप्रभात सर।' },
        { id: 2, speaker: 'Manager', role: 'Manager', english: 'Good morning. How can I help you?', hindi: 'सुप्रभात। मैं आपकी क्या मदद कर सकता हूँ?' },
        { id: 3, speaker: 'Employee', role: 'Employee', english: 'I would like to request one day of leave.', hindi: 'मैं एक दिन की छुट्टी लेना चाहता हूँ।' },
        { id: 4, speaker: 'Manager', role: 'Manager', english: 'May I know the reason?', hindi: 'क्या मैं इसका कारण जान सकता हूँ?' },
        { id: 5, speaker: 'Employee', role: 'Employee', english: 'I have some personal work.', hindi: 'मुझे कुछ व्यक्तिगत काम है।' },
        { id: 6, speaker: 'Manager', role: 'Manager', english: 'Okay, please submit your leave application.', hindi: 'ठीक है, कृपया अपनी छुट्टी का आवेदन जमा करें।' },
      ],
    },
    {
      id: 2,
      titleEnglish: 'Example 2: Talking to a Customer',
      titleHindi: 'उदाहरण 2: ग्राहक से बात करना',
      situationEnglish: 'A customer needs help logging into their account.',
      situationHindi: 'एक ग्राहक को अकाउंट में लॉगिन करने में सहायता चाहिए।',
      dialogue: [
        { id: 1, speaker: 'Customer', role: 'Customer', english: 'Excuse me, I need some help.', hindi: 'माफ कीजिए, मुझे कुछ मदद चाहिए।' },
        { id: 2, speaker: 'Employee', role: 'Employee', english: 'Certainly! How can I help you?', hindi: 'बिल्कुल! मैं आपकी क्या मदद कर सकता हूँ?' },
        { id: 3, speaker: 'Customer', role: 'Customer', english: 'I am unable to log in to my account.', hindi: 'मैं अपने अकाउंट में लॉगिन नहीं कर पा रहा हूँ।' },
        { id: 4, speaker: 'Employee', role: 'Employee', english: 'No problem. Let me check the issue.', hindi: 'कोई बात नहीं। मुझे समस्या जाँचने दीजिए।' },
        { id: 5, speaker: 'Customer', role: 'Customer', english: 'Thank you.', hindi: 'धन्यवाद।' },
        { id: 6, speaker: 'Employee', role: 'Employee', english: "You're welcome.", hindi: 'आपका स्वागत है।' },
      ],
    },
  ] as ConversationScenario[],

  // ── SECTION 7: IMPORTANT SKILLS ──
  skills: [
    { id: 1, nameEnglish: 'Speaking Skills', nameHindi: 'बोलने का कौशल', descEnglish: 'Speak clearly and confidently.', descHindi: 'स्पष्ट और आत्मविश्वास के साथ बोलना।', iconName: 'Mic' },
    { id: 2, nameEnglish: 'Listening Skills', nameHindi: 'सुनने का कौशल', descEnglish: 'Listen carefully before responding.', descHindi: 'जवाब देने से पहले ध्यान से सुनना।', iconName: 'Headphones' },
    { id: 3, nameEnglish: 'Writing Skills', nameHindi: 'लेखन कौशल', descEnglish: 'Write clear emails and messages.', descHindi: 'स्पष्ट ईमेल और संदेश लिखना।', iconName: 'FileText' },
    { id: 4, nameEnglish: 'Body Language', nameHindi: 'शारीरिक भाषा', descEnglish: 'Maintain good posture and eye contact.', descHindi: 'सही शारीरिक हाव-भाव और आँखों का संपर्क रखना।', iconName: 'Eye' },
    { id: 5, nameEnglish: 'Confidence', nameHindi: 'आत्मविश्वास', descEnglish: 'Express your thoughts without fear.', descHindi: 'बिना डर के अपने विचार व्यक्त करना।', iconName: 'ShieldCheck' },
    { id: 6, nameEnglish: 'Teamwork', nameHindi: 'टीमवर्क', descEnglish: 'Communicate and cooperate with others.', descHindi: 'दूसरों के साथ मिलकर काम करना।', iconName: 'Users' },
  ] as SkillItem[],

  // ── SECTION 8: PRACTICE EXERCISES ──
  practiceExercise: {
    fillBlanks: [
      {
        id: 1,
        sentenceBefore: 'We should always speak',
        sentenceAfter: 'at the workplace.',
        correctAnswer: 'politely',
        acceptableAnswers: ['politely', 'respectfully', 'clearly'],
        options: ['politely', 'loudly', 'rudely', 'slowly'],
        hindiTranslation: 'हमें कार्यस्थल पर हमेशा विनम्रता से बोलना चाहिए।',
      },
      {
        id: 2,
        sentenceBefore: 'Listening carefully is an important communication',
        sentenceAfter: '.',
        correctAnswer: 'skill',
        acceptableAnswers: ['skill', 'practice', 'habit'],
        options: ['skill', 'distraction', 'problem', 'delay'],
        hindiTranslation: 'ध्यान से सुनना एक महत्वपूर्ण संचार कौशल है।',
      },
      {
        id: 3,
        sentenceBefore: 'Emails are an example of',
        sentenceAfter: 'communication.',
        correctAnswer: 'written',
        acceptableAnswers: ['written'],
        options: ['written', 'verbal', 'non-verbal', 'visual'],
        hindiTranslation: 'ईमेल लिखित संचार का एक उदाहरण है।',
      },
      {
        id: 4,
        sentenceBefore: 'Smiling is an example of',
        sentenceAfter: 'communication.',
        correctAnswer: 'non-verbal',
        acceptableAnswers: ['non-verbal', 'nonverbal'],
        options: ['non-verbal', 'written', 'formal', 'verbal'],
        hindiTranslation: 'मुस्कुराना गैर-मौखिक संचार का एक उदाहरण है।',
      },
      {
        id: 5,
        sentenceBefore: 'We should not',
        sentenceAfter: 'others while they are speaking.',
        correctAnswer: 'interrupt',
        acceptableAnswers: ['interrupt'],
        options: ['interrupt', 'listen to', 'look at', 'support'],
        hindiTranslation: 'जब दूसरे बोल रहे हों तो हमें उन्हें बीच में नहीं काटना चाहिए।',
      },
    ] as FillBlankItem[],

    mcqs: [
      {
        id: 1,
        question: '1. What is professional communication?',
        options: [
          { key: 'A', text: 'Speaking rudely' },
          { key: 'B', text: 'Sharing information politely and clearly' },
          { key: 'C', text: 'Ignoring people' },
          { key: 'D', text: 'Speaking loudly' },
        ],
        correctKey: 'B',
        explanation: 'Professional communication is sharing information clearly, politely, and respectfully in workplace settings.',
        explanationHindi: 'व्यावसायिक संचार का अर्थ है कार्यस्थल पर विनम्रता और स्पष्टता से जानकारी साझा करना।',
      },
      {
        id: 2,
        question: '2. Which is an example of written communication?',
        options: [
          { key: 'A', text: 'Email' },
          { key: 'B', text: 'Eye contact' },
          { key: 'C', text: 'Smile' },
          { key: 'D', text: 'Handshake' },
        ],
        correctKey: 'A',
        explanation: 'Emails convey messages using written text, making them a primary mode of written communication.',
        explanationHindi: 'ईमेल लिखित शब्दों के माध्यम से जानकारी देता है, इसलिए यह लिखित संचार है।',
      },
      {
        id: 3,
        question: '3. What should you do when someone is speaking?',
        options: [
          { key: 'A', text: 'Interrupt them' },
          { key: 'B', text: 'Ignore them' },
          { key: 'C', text: 'Listen carefully' },
          { key: 'D', text: 'Start arguing' },
        ],
        correctKey: 'C',
        explanation: 'Active listening is a fundamental courtesy and skill in all professional interactions.',
        explanationHindi: 'जब कोई बोल रहा हो, तो उसकी बात ध्यान से सुनना सबसे महत्वपूर्ण शिष्टाचार है।',
      },
      {
        id: 4,
        question: '4. Which sentence is more professional?',
        options: [
          { key: 'A', text: 'Give me the file.' },
          { key: 'B', text: 'Send it now!' },
          { key: 'C', text: 'Could you please share the file?' },
          { key: 'D', text: 'I want it.' },
        ],
        correctKey: 'C',
        explanation: '"Could you please share the file?" is courteous, respectful, and uses standard professional polite phrasing.',
        explanationHindi: '"Could you please share the file?" विनम्र और शिष्ट अनुरोध है जो कार्यस्थल के अनुकूल है।',
      },
      {
        id: 5,
        question: '5. Which is an example of non-verbal communication?',
        options: [
          { key: 'A', text: 'Writing an email' },
          { key: 'B', text: 'Smiling' },
          { key: 'C', text: 'Making a report' },
          { key: 'D', text: 'Sending a message' },
        ],
        correctKey: 'B',
        explanation: 'Smiling communicates friendliness and receptivity without the use of words through facial expression.',
        explanationHindi: 'मुस्कुराना चेहरे का हाव-भाव है जो बिना शब्दों के सकारात्मक संदेश देता है।',
      },
    ] as ProfCommMCQ[],
  },
};

