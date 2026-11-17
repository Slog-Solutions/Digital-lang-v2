// ── C1 ADVANCED: INTONATION AND SPEECH CONTOUR CURRICULUM DATA ──

export interface VideoMasterclass {
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface IntonationPattern {
  id: string;
  symbol: string;
  nameEn: string;
  nameHi: string;
  pitchMovement: string;
  pitchFrequencies: number[]; // For Web Audio tone glide demo: start, mid, end
  descriptionEn: string;
  descriptionHi: string;
  usedIn: {
    en: string;
    hi: string;
  }[];
  examples: {
    id: number;
    en: string;
    hi: string;
    category: string;
  }[];
  practiceSentences: {
    en: string;
    hi: string;
  }[];
}

export interface SentenceTypeRule {
  id: number;
  sentenceType: string;
  hindiType: string;
  example: string;
  intonation: string;
  symbol: string;
  notes: string;
}

export interface DualIntonationComparison {
  id: number;
  sentence: string;
  hindiTranslation: string;
  variants: {
    pattern: string;
    symbol: string;
    explanationEn: string;
    explanationHi: string;
    feeling: string;
  }[];
}

export interface ConversationTurn {
  speaker: string;
  role: string;
  english: string;
  hindi: string;
  intonation: string;
  symbol: string;
}

export interface DailyConversation {
  id: string;
  title: string;
  hindiTitle: string;
  context: string;
  turns: ConversationTurn[];
}

export interface CommonMistake {
  id: number;
  wrongPractice: string;
  betterPractice: string;
  hindiExplanation: string;
  impact: string;
}

export interface Exercise1Item {
  id: number;
  sentence: string;
  hindi: string;
  correctType: 'Rising' | 'Falling';
  explanation: string;
}

export interface QuizQuestionItem {
  id: number;
  questionEn: string;
  questionHi: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const INTONATION_C1_DATA = {
  header: {
    title: 'Intonation',
    hindiTitle: 'आवाज़ के उतार-चढ़ाव का कौशल',
    level: 'Level C1 · Advanced Phonetics & Speech Dynamics',
    overviewEnglish:
      'Master the musicality of English speech: pitch contours, emotional modulations, discourse markers, conversational pragmatics, and the nuance changes that distinguish statements, sincere inquiries, and ironic statements.',
    overviewHindi:
      'अंग्रेजी उच्चारण और वाक्-ध्वनि के संगीत को समझें: आवाज का उतार-चढ़ाव (Pitch Movement), भावनात्मक अभिव्यक्ति, प्रश्न पूछने के सही तरीके और एक ही वाक्य को अलग-अलग भावों में बोलने का कौशल।',
  },

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Intonation Masterclass (आवाज़ के उतार-चढ़ाव का कौशल)',
    hindiTitle: 'इंटोनेशन मास्टरक्लास',
    description:
      'Explore vocal pitch contours in spoken English: Falling (↘), Rising (↗), Rise-Fall (↗↘), and Fall-Rise (↘↗). Understand how intonation conveys emotions, certainty, irony, and conversational flow.',
    primarySrc: '/videos/Intonation final.mp4',
    secondarySrc: '/videos/intonation_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationText: '16:40 min',
    tag: 'Advanced Speech Melody & Prosody',
  },

  // ── SECTION 1: WHAT IS INTONATION? ──
  whatIsIntonation: {
    definitionEn:
      'Intonation is the rise and fall of our voice while speaking. It means changing the pitch of our voice to express feelings, emotions, questions, excitement, surprise, confidence, or uncertainty.',
    definitionHi:
      'Intonation का अर्थ है बोलते समय हमारी आवाज का ऊपर-नीचे होना (उतार-चढ़ाव)। हम अपनी आवाज के उतार-चढ़ाव से खुशी, दुख, आश्चर्य, गुस्सा, आत्मविश्वास और सवाल जैसी भावनाएँ व्यक्त करते हैं।',
    simpleExample: {
      sentence: 'Really?',
      cases: [
        {
          pattern: 'Rising Voice (↗)',
          feelingEn: 'Expresses surprise, doubt, or an inquiring question.',
          feelingHi: 'यदि आप इसे आवाज ऊपर उठाकर बोलते हैं, तो यह आश्चर्य या सवाल दर्शाता है (क्या सच में?)।',
        },
        {
          pattern: 'Falling Voice (↘)',
          feelingEn: 'Expresses disbelief, firm finality, or a strong reaction.',
          feelingHi: 'यदि आप इसे आवाज नीचे गिराकर बोलते हैं, तो यह अविश्वास या दृढ़ प्रतिक्रिया दर्शाता है (सच में!)।',
        },
      ],
      goldenRuleEn:
        'The words may remain identical, but the meaning, attitude, or feeling can completely change because of the voice pitch.',
      goldenRuleHi:
        'शब्द वही रह सकते हैं, लेकिन आवाज के उतार-चढ़ाव से उनका अर्थ, मनोभाव या भावना पूरी तरह बदल सकती है।',
    },
  },

  // ── SECTION 2: WHY IS INTONATION IMPORTANT? ──
  importanceList: [
    {
      id: 1,
      titleEn: 'To express emotions',
      titleHi: 'भावनाएँ व्यक्त करना',
      descEn: 'Intonation helps us express genuine happiness, sadness, anger, urgency, and excitement.',
      descHi: 'Intonation हमें खुशी, दुख, गुस्सा और उत्साह स्वाभाविक रूप से व्यक्त करने में मदद करता है।',
    },
    {
      id: 2,
      titleEn: 'To ask questions accurately',
      titleHi: 'सही तरीके से प्रश्न पूछना',
      descEn: 'We use distinct pitch curves when asking Yes/No questions versus open-ended WH-questions.',
      descHi: 'सवाल पूछते समय हम अपनी आवाज का अलग तरीका अपनाते हैं ताकि सुनने वाला समझ सके।',
    },
    {
      id: 3,
      titleEn: 'To sound natural and fluent',
      titleHi: 'स्वाभाविक और धाराप्रवाह बोलना',
      descEn: 'Proper intonation removes robotic monotony and gives speech a natural, native cadence.',
      descHi: 'सही Intonation हमारी अंग्रेजी को सपाट और नीरस बनाने से बचाकर अधिक स्वाभाविक बनाता है।',
    },
    {
      id: 4,
      titleEn: 'To show executive confidence',
      titleHi: 'आत्मविश्वास दिखाना',
      descEn: 'A clear, controlled falling pitch demonstrates conviction, credibility, and authority.',
      descHi: 'स्पष्ट और नियंत्रित आवाज हमें बैठकों और साक्षात्कारों में आत्मविश्वासी बनाती है।',
    },
    {
      id: 5,
      titleEn: 'To avoid misunderstanding',
      titleHi: 'गलतफहमी से बचना',
      descEn: 'Incorrect pitch inflection can inadvertently sound rude, sarcastic, or bewildered.',
      descHi: 'गलत आवाज के उतार-चढ़ाव से सुनने वाला कभी-कभी नाराज या भ्रमित हो सकता है।',
    },
    {
      id: 6,
      titleEn: 'To improve communication clarity',
      titleHi: 'संचार और इरादे को स्पष्ट करना',
      descEn: 'It guides the listener to understand our true underlying intentions and emphasis.',
      descHi: 'इससे सुनने वाले को हमारे असली इरादे, जोर और विचार समझने में आसानी होती है।',
    },
  ],

  // ── SECTION 3: TYPES OF INTONATION (4 PATTERNS) ──
  intonationPatterns: [
    {
      id: 'falling',
      symbol: '↘',
      nameEn: 'Falling Intonation',
      nameHi: 'आवाज का नीचे गिरना (Falling ↘)',
      pitchMovement: 'Voice starts at a higher/medium pitch and glides downward toward the end.',
      pitchFrequencies: [320, 260, 180],
      descriptionEn:
        'Falling intonation means the voice starts at a higher pitch and gradually goes down towards the end of a sentence. It signals completion, finality, and certainty.',
      descriptionHi:
        'Falling Intonation का अर्थ है वाक्य बोलते समय आवाज का अंत की ओर नीचे आना। यह दर्शाता है कि बात पूरी हो चुकी है और वक्ता अपनी बात के प्रति निश्चित है।',
      usedIn: [
        { en: 'Statements (Declarative sentences)', hi: 'सामान्य कथन' },
        { en: 'Commands & Instructions', hi: 'आदेश व निर्देश' },
        { en: 'WH-Questions (Where, What, Why, etc.)', hi: 'WH वाले प्रश्न' },
        { en: 'Final answers & Decisions', hi: 'अंतिम उत्तर व निर्णय' },
      ],
      examples: [
        { id: 1, en: 'I am a student. ↘', hi: 'मैं एक विद्यार्थी हूँ।', category: 'Statement' },
        { id: 2, en: 'She is my teacher. ↘', hi: 'वह मेरी शिक्षिका हैं।', category: 'Statement' },
        { id: 3, en: 'Where do you live? ↘', hi: 'आप कहाँ रहते हैं?', category: 'WH-Question' },
        { id: 4, en: 'What is your name? ↘', hi: 'आपका नाम क्या है?', category: 'WH-Question' },
        { id: 5, en: 'Please close the door. ↘', hi: 'कृपया दरवाजा बंद कर दीजिए।', category: 'Command' },
      ],
      practiceSentences: [
        { en: 'I understand.', hi: 'मैं समझ गया।' },
        { en: 'He is working.', hi: 'वह काम कर रहा है।' },
        { en: 'Stop talking.', hi: 'बात करना बंद करो।' },
      ],
    },
    {
      id: 'rising',
      symbol: '↗',
      nameEn: 'Rising Intonation',
      nameHi: 'आवाज का ऊपर उठना (Rising ↗)',
      pitchMovement: 'Voice starts at a lower pitch and moves upward towards the end of the sentence.',
      pitchFrequencies: [200, 250, 360],
      descriptionEn:
        'Rising intonation means the voice starts at a lower pitch and sweeps upwards towards the end. It signals an inquiry, pending verification, politeness, or disbelief.',
      descriptionHi:
        'Rising Intonation का अर्थ है वाक्य बोलते समय अंत की ओर आवाज का ऊपर उठना। इसका प्रयोग किसी जानकारी की पुष्टि या सवाल पूछने के लिए होता है।',
      usedIn: [
        { en: 'Yes/No Questions', hi: 'हाँ या ना वाले प्रश्न' },
        { en: 'Checking / Confirming information', hi: 'जानकारी की पुष्टि करना' },
        { en: 'Showing uncertainty or hesitation', hi: 'अनिश्चितता दिखाना' },
        { en: 'Expressing surprise or shock', hi: 'आश्चर्य व्यक्त करना' },
      ],
      examples: [
        { id: 1, en: 'Are you ready? ↗', hi: 'क्या आप तैयार हैं?', category: 'Yes/No Question' },
        { id: 2, en: 'Do you like coffee? ↗', hi: 'क्या आपको कॉफी पसंद है?', category: 'Yes/No Question' },
        { id: 3, en: 'Is he your brother? ↗', hi: 'क्या वह आपका भाई है?', category: 'Yes/No Question' },
        { id: 4, en: 'Can you help me? ↗', hi: 'क्या आप मेरी मदद कर सकते हैं?', category: 'Polite Inquiry' },
        { id: 5, en: 'Are you coming today? ↗', hi: 'क्या आप आज आ रहे हैं?', category: 'Yes/No Question' },
      ],
      practiceSentences: [
        { en: 'Is this your book? ↗', hi: 'क्या यह आपकी किताब है?' },
        { en: 'Did you call me? ↗', hi: 'क्या आपने मुझे फोन किया था?' },
        { en: 'Have you finished your work? ↗', hi: 'क्या आपने अपना काम पूरा कर लिया है?' },
      ],
    },
    {
      id: 'rise_fall',
      symbol: '↗↘',
      nameEn: 'Rise-Fall Intonation',
      nameHi: 'पहले ऊपर फिर नीचे जाना (Rise-Fall ↗↘)',
      pitchMovement: 'Voice first rises to a sharp crest and then plunges downward.',
      pitchFrequencies: [210, 380, 190],
      descriptionEn:
        'Rise-fall intonation means the voice first rises and then falls within a sentence or phrase. It is used to convey strong emotional emphasis, delight, praise, or astonishment.',
      descriptionHi:
        'Rise-Fall Intonation का अर्थ है बोलते समय आवाज का पहले ऊपर उठना और फिर नीचे आना। इसका प्रयोग उत्साह, आश्चर्य, प्रशंसा और विशेष जोर देने के लिए किया जाता है।',
      usedIn: [
        { en: 'Expressing excitement or enthusiasm', hi: 'उत्साह या अत्यधिक प्रसन्नता' },
        { en: 'Astonishment and awe', hi: 'आश्चर्य और विस्मय' },
        { en: 'Admiration and congratulatory remarks', hi: 'प्रशंसा और बधाई' },
        { en: 'Strong emphatic statements', hi: 'किसी बात पर विशेष बल देना' },
      ],
      examples: [
        { id: 1, en: "That's wonderful! ↗↘", hi: 'यह तो शानदार है!', category: 'Admiration' },
        { id: 2, en: 'What a beautiful place! ↗↘', hi: 'कितनी सुंदर जगह है!', category: 'Exclamation' },
        { id: 3, en: 'Fantastic! ↗↘', hi: 'शानदार!', category: 'Praise' },
        { id: 4, en: 'Really amazing! ↗↘', hi: 'वास्तव में अद्भुत!', category: 'Enthusiasm' },
        { id: 5, en: 'How beautiful! ↗↘', hi: 'कितना सुंदर!', category: 'Appreciation' },
      ],
      practiceSentences: [
        { en: 'What a wonderful performance! ↗↘', hi: 'कितना शानदार प्रदर्शन था!' },
        { en: "That's fantastic! ↗↘", hi: 'यह तो बहुत बढ़िया है!' },
        { en: 'What an amazing idea! ↗↘', hi: 'कितना कमाल का विचार है!' },
      ],
    },
    {
      id: 'fall_rise',
      symbol: '↘↗',
      nameEn: 'Fall-Rise Intonation',
      nameHi: 'पहले नीचे फिर ऊपर जाना (Fall-Rise ↘↗)',
      pitchMovement: 'Voice first dips into a trough and then hooks upward at the end.',
      pitchFrequencies: [280, 180, 290],
      descriptionEn:
        'Fall-rise intonation means the voice first drops down and then tilts back up. It indicates hesitation, reservation, conditional agreement, politeness, or an unspoken caveat.',
      descriptionHi:
        'Fall-Rise Intonation का अर्थ है बोलते समय आवाज का पहले नीचे जाना और फिर ऊपर उठना। इसका प्रयोग हिचकिचाहट, अनिश्चितता, विनम्र असहमति या अधूरी बात के लिए होता है।',
      usedIn: [
        { en: 'Showing hesitation or doubt', hi: 'हिचकिचाहट या संदेह' },
        { en: 'Conditional agreement (Yes, but...)', hi: 'शर्त के साथ सहमति' },
        { en: 'Diplomatic politeness & softens critique', hi: 'विनम्रता और नरमी' },
        { en: 'Incomplete sentences leaving room for more', hi: 'अधूरी बात' },
      ],
      examples: [
        { id: 1, en: 'I think so. ↘↗', hi: 'मुझे ऐसा लगता है (संदेह के साथ)।', category: 'Uncertainty' },
        { id: 2, en: 'Perhaps. ↘↗', hi: 'शायद।', category: 'Hesitation' },
        { id: 3, en: "It's possible. ↘↗", hi: 'यह संभव है।', category: 'Conditional' },
        { id: 4, en: 'Well, maybe. ↘↗', hi: 'खैर, शायद।', category: 'Doubt' },
        { id: 5, en: 'I like it, but... ↘↗', hi: 'मुझे यह पसंद है, लेकिन...', category: 'Reservation' },
      ],
      practiceSentences: [
        { en: 'I suppose so. ↘↗', hi: 'मैं ऐसा मान सकता हूँ।' },
        { en: "I think it's possible. ↘↗", hi: 'मुझे लगता है यह संभव है।' },
        { en: 'Well, perhaps. ↘↗', hi: 'खैर, शायद।' },
      ],
    },
  ] as IntonationPattern[],

  // ── SECTION 4: INTONATION IN DIFFERENT TYPES OF SENTENCES ──
  sentenceRules: [
    {
      id: 1,
      sentenceType: 'Statement (कथन)',
      hindiType: 'सामान्य जानकारी देने वाला वाक्य',
      example: 'I am happy.',
      intonation: 'Falling',
      symbol: '↘',
      notes: 'Voice settles down firmly to signal finality.',
    },
    {
      id: 2,
      sentenceType: 'Yes/No Question (हाँ/ना प्रश्न)',
      hindiType: 'जिसका उत्तर हाँ या ना हो',
      example: 'Are you happy?',
      intonation: 'Rising',
      symbol: '↗',
      notes: 'Voice rises at the tail to request affirmation.',
    },
    {
      id: 3,
      sentenceType: 'WH-Question (प्रश्नवाचक शब्द)',
      hindiType: 'Where, What, Why, When, How',
      example: 'Where are you going?',
      intonation: 'Falling',
      symbol: '↘',
      notes: 'Starts high on the question word and falls at the end.',
    },
    {
      id: 4,
      sentenceType: 'Command (आदेश)',
      hindiType: 'स्पष्ट निर्देश या हुक्म',
      example: 'Sit down.',
      intonation: 'Falling',
      symbol: '↘',
      notes: 'Authoritative descent indicating compliance expected.',
    },
    {
      id: 5,
      sentenceType: 'Polite Request (विनम्र अनुरोध)',
      hindiType: 'Could you, Would you please',
      example: 'Could you help me?',
      intonation: 'Often Rising',
      symbol: '↗',
      notes: 'Upward sweep softens the imperative into courteous inquiry.',
    },
    {
      id: 6,
      sentenceType: 'Exclamation (विस्मयादिबोधक)',
      hindiType: 'आश्चर्य, प्रशंसा या गहरा भाव',
      example: 'What a beautiful day!',
      intonation: 'Often Falling or Rise-Fall',
      symbol: '↗↘',
      notes: 'Dynamic emotional range reflecting awe or delight.',
    },
  ] as SentenceTypeRule[],

  ruleDisclaimerEn:
    'Note: These patterns are standard linguistic guidelines, not rigid mathematical rules. Intonation naturally adapts based on context, relationship, mood, sarcasm, and speaking style.',
  ruleDisclaimerHi:
    'हिंदी: ये सामान्य और मानक तरीके हैं, कठोर नियम नहीं। परिस्थिति, संदर्भ, भावना और बोलने के लहजे के अनुसार आवाज का उतार-चढ़ाव बदल सकता है।',

  // ── SECTION 5: SAME SENTENCE, DIFFERENT INTONATION ──
  sameSentenceComparisons: [
    {
      id: 1,
      sentence: 'You are coming.',
      hindiTranslation: 'तुम आ रहे हो।',
      variants: [
        {
          pattern: 'Falling Intonation',
          symbol: '↘',
          explanationEn: 'You are coming. ↘ (Definite statement / certainty)',
          explanationHi: 'निश्चित जानकारी देना कि तुम वास्तव में आ रहे हो।',
          feeling: 'Firm Statement / Certainty',
        },
        {
          pattern: 'Rising Intonation',
          symbol: '↗',
          explanationEn: 'You are coming? ↗ (Surprise or checking confirmation)',
          explanationHi: 'आश्चर्य या पुष्टि के लिए पूछना (क्या तुम सच में आ रहे हो?)।',
          feeling: 'Surprise / Questioning',
        },
        {
          pattern: 'Fall-Rise Intonation',
          symbol: '↘↗',
          explanationEn: 'You are coming... ↘↗ (Hesitation, reservation, or doubt)',
          explanationHi: 'कुछ संदेह या झिझक व्यक्त करना (तुम आ रहे हो... लेकिन शायद पूरी तरह से नहीं)।',
          feeling: 'Doubt / Reservation',
        },
      ],
    },
    {
      id: 2,
      sentence: 'Really?',
      hindiTranslation: 'सच में?',
      variants: [
        {
          pattern: 'Rising Intonation',
          symbol: '↗',
          explanationEn: 'Really? ↗ (Genuine shock or inquisitive check)',
          explanationHi: 'क्या सच में? (सवाल पूछना या चौंकना)।',
          feeling: 'Curiosity / Surprise',
        },
        {
          pattern: 'Falling Intonation',
          symbol: '↘',
          explanationEn: 'Really. ↘ (Sober confirmation or emphatic agreement)',
          explanationHi: 'सच में। (पुष्टि या दृढ़, शांत प्रतिक्रिया)।',
          feeling: 'Sober Agreement / Finality',
        },
      ],
    },
  ] as DualIntonationComparison[],

  // ── SECTION 6: DAILY CONVERSATIONS ──
  dailyConversations: [
    {
      id: 'conv_home',
      title: 'Example 1: At Home (घर पर बातचीत)',
      hindiTitle: 'घर पर सामान्य बातचीत',
      context: 'Informal household chat between two family members.',
      turns: [
        {
          speaker: 'Person A',
          role: 'Family Member 1',
          english: 'Are you hungry? ↗',
          hindi: 'क्या तुम्हें भूख लगी है?',
          intonation: 'Rising',
          symbol: '↗',
        },
        {
          speaker: 'Person B',
          role: 'Family Member 2',
          english: 'Yes, I am. ↘',
          hindi: 'हाँ, मुझे भूख लगी है।',
          intonation: 'Falling',
          symbol: '↘',
        },
        {
          speaker: 'Person A',
          role: 'Family Member 1',
          english: 'Would you like some food? ↗',
          hindi: 'क्या तुम कुछ खाना चाहोगे?',
          intonation: 'Rising',
          symbol: '↗',
        },
        {
          speaker: 'Person B',
          role: 'Family Member 2',
          english: 'That would be great! ↘',
          hindi: 'यह बहुत अच्छा रहेगा!',
          intonation: 'Falling / Rise-Fall',
          symbol: '↘',
        },
      ],
    },
    {
      id: 'conv_classroom',
      title: 'Example 2: In a Classroom (कक्षा में बातचीत)',
      hindiTitle: 'कक्षा में शिक्षक और विद्यार्थी की बातचीत',
      context: 'Academic exchange about homework submission.',
      turns: [
        {
          speaker: 'Teacher',
          role: 'Instructor',
          english: 'Have you completed your homework? ↗',
          hindi: 'क्या तुमने अपना होमवर्क पूरा कर लिया है?',
          intonation: 'Rising',
          symbol: '↗',
        },
        {
          speaker: 'Student',
          role: 'Learner',
          english: 'Yes, Sir. ↘',
          hindi: 'जी सर।',
          intonation: 'Falling',
          symbol: '↘',
        },
        {
          speaker: 'Teacher',
          role: 'Instructor',
          english: 'Where is your notebook? ↘',
          hindi: 'तुम्हारी नोटबुक कहाँ है?',
          intonation: 'Falling',
          symbol: '↘',
        },
        {
          speaker: 'Student',
          role: 'Learner',
          english: 'It is in my bag. ↘',
          hindi: 'यह मेरे बैग में है।',
          intonation: 'Falling',
          symbol: '↘',
        },
      ],
    },
    {
      id: 'conv_surprise',
      title: 'Example 3: Expressing Surprise (आश्चर्य व्यक्त करना)',
      hindiTitle: 'प्रतियोगिता परिणाम पर आश्चर्य और बधाई',
      context: 'Sharing winning news with an excited friend.',
      turns: [
        {
          speaker: 'Person A',
          role: 'Winner',
          english: 'I got the first position in the competition. ↘',
          hindi: 'मैंने प्रतियोगिता में पहला स्थान प्राप्त किया।',
          intonation: 'Falling',
          symbol: '↘',
        },
        {
          speaker: 'Person B',
          role: 'Friend',
          english: 'Really? ↗',
          hindi: 'सच में?',
          intonation: 'Rising',
          symbol: '↗',
        },
        {
          speaker: 'Person A',
          role: 'Winner',
          english: 'Yes! I won the competition. ↘',
          hindi: 'हाँ! मैंने प्रतियोगिता जीत ली।',
          intonation: 'Falling',
          symbol: '↘',
        },
        {
          speaker: 'Person B',
          role: 'Friend',
          english: "That's amazing! ↗↘",
          hindi: 'यह तो बहुत शानदार है!',
          intonation: 'Rise-Fall',
          symbol: '↗↘',
        },
      ],
    },
  ] as DailyConversation[],

  // ── SECTION 7: COMMON MISTAKES IN INTONATION ──
  commonMistakes: [
    {
      id: 1,
      wrongPractice: 'Speaking in one flat, monotonic tone',
      betterPractice: 'Use natural voice movement (rise and fall)',
      hindiExplanation: 'एक ही नीरस आवाज में न बोलें; पिच में स्वाभाविक उतार-चढ़ाव लाएं।',
      impact: 'Prevents sounding robotic or disengaged.',
    },
    {
      id: 2,
      wrongPractice: 'Raising voice pitch at the end of every sentence (Uptalk)',
      betterPractice: 'Use falling intonation for statements to convey confidence',
      hindiExplanation: 'हर वाक्य के अंत में आवाज ऊपर न उठाएँ; कथनों को आत्मविश्वास से नीचे लाएँ।',
      impact: 'Avoids sounding chronically unsure or apologetic.',
    },
    {
      id: 3,
      wrongPractice: 'Speaking too loudly instead of modulating pitch',
      betterPractice: 'Control pitch height independently of vocal volume',
      hindiExplanation: 'बहुत तेज चिल्लाकर न बोलें; आवाज की ऊंचाई (Pitch) को नियंत्रित करें।',
      impact: 'Sounds composed and professional rather than aggressive.',
    },
    {
      id: 4,
      wrongPractice: 'Ignoring punctuation marks when reading aloud',
      betterPractice: 'Notice commas (brief rise/pause) and periods (full fall)',
      hindiExplanation: 'विराम चिह्नों पर ध्यान दें; कॉमा पर अल्प विराम और फुलस्टॉप पर आवाज गिराएँ।',
      impact: 'Ensures listener parses complex clauses effortlessly.',
    },
    {
      id: 5,
      wrongPractice: 'Speaking without genuine emotion or intention',
      betterPractice: 'Express authentic feelings in sync with words',
      hindiExplanation: 'केवल रटे हुए शब्द न बोलें; भावनाओं और संदर्भ के अनुसार बोलें।',
      impact: 'Builds empathy, charisma, and executive presence.',
    },
  ] as CommonMistake[],

  // ── SECTION 8: PRACTICE EXERCISES ──
  practiceExercises: {
    // Exercise 1: Identify the Intonation (10 sentences)
    exercise1: [
      {
        id: 1,
        sentence: 'Are you a student?',
        hindi: 'क्या आप एक विद्यार्थी हैं?',
        correctType: 'Rising',
        explanation: 'Yes/No questions end with a rising intonation (↗) to solicit confirmation.',
      },
      {
        id: 2,
        sentence: 'Where do you work?',
        hindi: 'आप कहाँ काम करते हैं?',
        correctType: 'Falling',
        explanation: 'WH-questions typically take falling intonation (↘).',
      },
      {
        id: 3,
        sentence: 'I like English.',
        hindi: 'मुझे अंग्रेजी पसंद है।',
        correctType: 'Falling',
        explanation: 'Declarative statements conclude with a falling intonation (↘).',
      },
      {
        id: 4,
        sentence: 'Can you speak slowly?',
        hindi: 'क्या आप थोड़ा धीरे बोल सकते हैं?',
        correctType: 'Rising',
        explanation: 'Polite requests framed as Yes/No inquiries take rising intonation (↗).',
      },
      {
        id: 5,
        sentence: 'What is your favourite subject?',
        hindi: 'आपका पसंदीदा विषय कौन-सा है?',
        correctType: 'Falling',
        explanation: 'WH-question begins high on "What" and falls toward the end (↘).',
      },
      {
        id: 6,
        sentence: 'Is this your phone?',
        hindi: 'क्या यह आपका फोन है?',
        correctType: 'Rising',
        explanation: 'Yes/No question seeking verification ends with rising intonation (↗).',
      },
      {
        id: 7,
        sentence: 'Please come here.',
        hindi: 'कृपया यहाँ आइए।',
        correctType: 'Falling',
        explanation: 'Imperative command/request typically settles with falling intonation (↘).',
      },
      {
        id: 8,
        sentence: 'Did you understand?',
        hindi: 'क्या आप समझ गए?',
        correctType: 'Rising',
        explanation: 'Yes/No question with auxiliary "Did" rises at the end (↗).',
      },
      {
        id: 9,
        sentence: 'She is my sister.',
        hindi: 'वह मेरी बहन है।',
        correctType: 'Falling',
        explanation: 'Standard factual statement ends with falling intonation (↘).',
      },
      {
        id: 10,
        sentence: 'Why are you laughing?',
        hindi: 'आप क्यों हँस रहे हैं?',
        correctType: 'Falling',
        explanation: 'WH-question seeking explanation concludes with falling intonation (↘).',
      },
    ] as Exercise1Item[],

    // Exercise 2: Read Aloud Sentences (20 items across 4 categories)
    readAloudBank: {
      falling: [
        'I am going to college.',
        'Please listen carefully.',
        'This is my classroom.',
        'What are you doing?',
        'I have completed my work.',
      ],
      rising: [
        'Are you coming with us?',
        'Do you need help?',
        'Is everything alright?',
        'Can I ask you something?',
        'Have you seen my book?',
      ],
      riseFall: [
        'What a wonderful performance!',
        "That's fantastic!",
        'How beautiful!',
        'What an amazing idea!',
        'Excellent work!',
      ],
      fallRise: [
        'I suppose so.',
        'Maybe.',
        "I think it's possible.",
        'Well, perhaps.',
        'I like it, but...',
      ],
    },

    // Exercise 3: Change the Feeling
    changeTheFeeling: [
      {
        id: 1,
        sentence: 'Really?',
        way1: 'Rising ↗: Shocked question (क्या सच में?)',
        way2: 'Falling ↘: Sarcastic disbelief or solid agreement (हाँ सच में।)',
      },
      {
        id: 2,
        sentence: 'You finished the work.',
        way1: 'Falling ↘: Factual statement of completion (तुमने काम पूरा कर लिया।)',
        way2: 'Rising ↗: Surprise questioning if it was truly finished so fast (तुमने काम पूरा भी कर लिया?)',
      },
      {
        id: 3,
        sentence: "That's great!",
        way1: 'Rise-Fall ↗↘: Heartfelt genuine excitement (शानदार!)',
        way2: 'Flat / Falling ↘: Mild, routine politeness without high enthusiasm.',
      },
      {
        id: 4,
        sentence: 'Are you sure?',
        way1: 'Rising ↗: Standard sincere check (क्या आप पक्का निश्चित हैं?)',
        way2: 'Fall-Rise ↘↗: Sceptical caution urging reconsidering before signing.',
      },
      {
        id: 5,
        sentence: 'I understand.',
        way1: 'Falling ↘: Firm comprehension (मैं समझ गया।)',
        way2: 'Fall-Rise ↘↗: Hesitant agreement (मैं समझ तो गया, लेकिन कुछ शंका बाकी है...)',
      },
    ],
  },

  // ── SECTION 9: INTONATION MCQ TEST (10 QUESTIONS) ──
  quizQuestions: [
    {
      id: 1,
      questionEn: 'What is intonation?',
      questionHi: 'Intonation क्या है?',
      options: [
        'Speaking loudly',
        'Rise and fall of voice',
        'Speaking quickly',
        'Using difficult words',
      ],
      correctIndex: 1,
      explanation: 'Intonation is the modulation of pitch (rise and fall) in the voice while speaking.',
    },
    {
      id: 2,
      questionEn: 'Which intonation is commonly used in statements?',
      questionHi: 'सामान्य कथनों में कौन-सा Intonation प्रयोग होता है?',
      options: [
        'Rising',
        'Falling',
        'Fall-Rise',
        'No change',
      ],
      correctIndex: 1,
      explanation: 'Declarative statements conclude with falling intonation (↘) to indicate completion.',
    },
    {
      id: 3,
      questionEn: 'Which intonation is commonly used in Yes/No questions?',
      questionHi: 'हाँ/ना वाले प्रश्नों में सामान्यतः कौन-सा Intonation प्रयोग होता है?',
      options: [
        'Falling',
        'Rising',
        'Rise-Fall',
        'No change',
      ],
      correctIndex: 1,
      explanation: 'Yes/No questions typically end with a rising intonation (↗) to solicit confirmation.',
    },
    {
      id: 4,
      questionEn: 'What does the symbol ↗ represent?',
      questionHi: '↗ का क्या अर्थ है?',
      options: [
        'Voice goes down',
        'Voice goes up',
        'Voice stops',
        'Voice becomes silent',
      ],
      correctIndex: 1,
      explanation: 'The upward arrow (↗) denotes rising pitch where the voice ascends at the end.',
    },
    {
      id: 5,
      questionEn: 'What does ↗↘ represent?',
      questionHi: '↗↘ किसे दर्शाता है?',
      options: [
        'Falling',
        'Rising',
        'Rise-Fall',
        'Fall-Rise',
      ],
      correctIndex: 2,
      explanation: '↗↘ signifies Rise-Fall intonation, voice ascending first and then descending.',
    },
    {
      id: 6,
      questionEn: 'Which sentence commonly uses falling intonation?',
      questionHi: 'किस वाक्य में सामान्यतः Falling Intonation आता है?',
      options: [
        'Are you ready?',
        'Do you agree?',
        'Where do you live?',
        'Is he coming?',
      ],
      correctIndex: 2,
      explanation: '"Where do you live?" is a WH-question, which naturally concludes with falling intonation (↘).',
    },
    {
      id: 7,
      questionEn: 'Why is intonation important?',
      questionHi: 'Intonation क्यों महत्वपूर्ण है?',
      options: [
        'To express feelings and intentions',
        'To increase vocabulary only',
        'To write faster',
        'To avoid grammar',
      ],
      correctIndex: 0,
      explanation: 'Intonation allows speakers to communicate feelings, attitudes, sarcasm, and real intent.',
    },
    {
      id: 8,
      questionEn: 'Which is an example of rising intonation?',
      questionHi: 'Rising Intonation का उदाहरण कौन-सा है?',
      options: [
        'I am happy.',
        'Close the door.',
        'Are you ready?',
        'She is a teacher.',
      ],
      correctIndex: 2,
      explanation: '"Are you ready?" is a Yes/No question with rising pitch (↗).',
    },
    {
      id: 9,
      questionEn: 'What can fall-rise intonation express?',
      questionHi: 'Fall-Rise Intonation क्या व्यक्त कर सकता है?',
      options: [
        'Only anger',
        'Hesitation or uncertainty',
        'Only commands',
        'Only final answers',
      ],
      correctIndex: 1,
      explanation: 'Fall-Rise intonation (↘↗) communicates reservation, hesitation, uncertainty, or politeness.',
    },
    {
      id: 10,
      questionEn: 'Should every sentence have the same intonation?',
      questionHi: 'क्या हर वाक्य में एक जैसा Intonation होना चाहिए?',
      options: [
        'Yes, always',
        'No, it changes with meaning and context',
        'Only in English exams',
        'Only in questions',
      ],
      correctIndex: 1,
      explanation: 'Intonation naturally changes according to context, speaker emotions, and communicative intent.',
    },
  ] as QuizQuestionItem[],
};

