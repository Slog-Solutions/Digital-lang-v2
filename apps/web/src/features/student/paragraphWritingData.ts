export interface ParagraphStructurePart {
  id: string;
  partNumber: number;
  name: string;
  hindiName: string;
  stage: string;
  roleEnglish: string;
  roleHindi: string;
  exampleEnglish: string;
  exampleHindi: string;
  colorClass: string;
}

export interface WritingRule {
  id: number;
  rule: string;
  englishExplanation: string;
  hindiExplanation: string;
}

export interface WritingStep {
  stepNumber: number;
  titleEnglish: string;
  titleHindi: string;
  descEnglish: string;
  descHindi: string;
  iconName: string;
}

export interface ConnectingWord {
  word: string;
  hindiMeaning: string;
  exampleSentence?: string;
  category: 'order' | 'addition' | 'cause' | 'contrast' | 'conclusion';
}

export interface ModelParagraph {
  id: string;
  exampleNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  badgeColor: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
  approxWords: number;
}

export interface WritingTaskTopic {
  id: string;
  number: number;
  titleEnglish: string;
  titleHindi: string;
  guidingQuestions: string[];
}

export interface WritingTaskTier {
  id: string;
  tierNumber: number;
  level: string;
  hindiLevel: string;
  targetWordRange: string;
  badgeColor: string;
  topics: WritingTaskTopic[];
}

export interface ParagraphEvaluationResult {
  totalScore: number; // out of 20
  wordCount: number;
  targetMet: boolean;
  scoreBreakdown: {
    wordCountScore: number; // max 5
    structureScore: number; // max 5
    connectingWordsScore: number; // max 4
    topicRelevanceScore: number; // max 3
    mechanicsScore: number; // max 3
  };
  detectedConnectingWords: string[];
  connectingWordsCount: number;
  sentenceCount: number;
  feedback: {
    strengths: string[];
    improvements: string[];
    hindiSummary: string;
  };
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  gradeLabel: string;
}

export const PARAGRAPH_WRITING_DATA = {
  unitId: 'a2_u07_paragraph_writing',
  title: 'Paragraph Writing',
  hindiTitle: 'अनुच्छेद लेखन',
  level: 'Level A2 Elementary',
  subtitle: 'Master paragraph architecture, 10 composition rules, transition connectors, and practical evaluated writing.',

  video: {
    title: 'Paragraph Writing Masterclass',
    description: 'Learn how to organize your ideas, construct strong topic sentences, connect paragraphs smoothly, and write clear English compositions.',
    filename: 'Paragraph Writing final.mp4',
    primarySrc: '/videos/Paragraph Writing final.mp4',
    secondarySrc: '/videos/paragraph_writing.mp4',
    fallbackSrc: '/videos/level_a2_paragraph_writing.mp4',
  },

  section1Definition: {
    headingEnglish: '1. What is Paragraph Writing?',
    headingHindi: 'Paragraph Writing क्या है?',
    english: 'Paragraph writing means writing a group of sentences about one particular topic. All sentences should be connected and explain the same main idea.',
    hindi: 'Paragraph Writing का मतलब है किसी एक विषय पर कई वाक्य लिखना। सभी वाक्य एक-दूसरे से जुड़े होने चाहिए और एक ही मुख्य विषय के बारे में जानकारी देनी चाहिए।',
    example: {
      topicEnglish: 'My School',
      topicHindi: 'मेरा विद्यालय',
      englishText: 'My school is very beautiful. It has many classrooms. There is a big playground in my school. My teachers are very helpful. I love my school.',
      hindiText: 'मेरा विद्यालय बहुत सुंदर है। इसमें कई कक्षाएँ हैं। मेरे विद्यालय में एक बड़ा खेल का मैदान है। मेरे शिक्षक बहुत मददगार हैं। मुझे अपना विद्यालय बहुत पसंद है.',
    },
  },

  section2Structure: {
    headingEnglish: '2. Structure of a Paragraph',
    headingHindi: 'Paragraph की संरचना',
    summaryEnglish: 'A good paragraph generally has three main parts.',
    summaryHindi: 'एक अच्छे Paragraph के मुख्य रूप से तीन भाग होते हैं।',
    parts: [
      {
        id: 'part_intro',
        partNumber: 1,
        name: 'Introduction',
        hindiName: 'परिचय',
        stage: 'Beginning (शुरुआत)',
        roleEnglish: 'Introduce the topic in one or two sentences.',
        roleHindi: 'विषय का परिचय एक या दो वाक्यों में दें।',
        exampleEnglish: 'My name is Rahul. I am a student.',
        exampleHindi: 'मेरा नाम राहुल है। मैं एक छात्र हूँ।',
        colorClass: 'border-blue-200 bg-blue-50/60 text-blue-900',
      },
      {
        id: 'part_body',
        partNumber: 2,
        name: 'Main Body',
        hindiName: 'मुख्य भाग',
        stage: 'Middle (मध्य भाग)',
        roleEnglish: 'Explain the topic with details, facts, examples, and experiences.',
        roleHindi: 'विषय के बारे में विस्तार से जानकारी, उदाहरण और अपने अनुभव लिखें।',
        exampleEnglish: 'I study in a college. I have many friends. I enjoy learning new things.',
        exampleHindi: 'मैं एक कॉलेज में पढ़ता हूँ। मेरे कई दोस्त हैं। मुझे नई चीजें सीखना अच्छा लगता है।',
        colorClass: 'border-student-primary/25 bg-student-soft/70 text-student-primary',
      },
      {
        id: 'part_conclusion',
        partNumber: 3,
        name: 'Conclusion',
        hindiName: 'निष्कर्ष',
        stage: 'Ending (समापन)',
        roleEnglish: 'End the paragraph with a final thought or opinion.',
        roleHindi: 'अंत में अपनी राय या अंतिम विचार लिखें।',
        exampleEnglish: 'I am proud of my college.',
        exampleHindi: 'मुझे अपने कॉलेज पर गर्व है।',
        colorClass: 'border-emerald-200 bg-emerald-50/60 text-emerald-900',
      },
    ] as ParagraphStructurePart[],
  },

  section3Rules: {
    headingEnglish: '3. Rules of Paragraph Writing',
    headingHindi: 'Paragraph Writing के नियम',
    rules: [
      {
        id: 1,
        rule: 'One Topic',
        englishExplanation: 'Write about one topic only.',
        hindiExplanation: 'एक ही विषय पर लिखें।',
      },
      {
        id: 2,
        rule: 'Clear Beginning',
        englishExplanation: 'Start with an introduction.',
        hindiExplanation: 'शुरुआत परिचय से करें।',
      },
      {
        id: 3,
        rule: 'Simple Sentences',
        englishExplanation: 'Use easy and meaningful sentences.',
        hindiExplanation: 'सरल और अर्थपूर्ण वाक्य लिखें।',
      },
      {
        id: 4,
        rule: 'Correct Grammar',
        englishExplanation: 'Use correct tenses and verbs.',
        hindiExplanation: 'सही Tense और Verb का प्रयोग करें।',
      },
      {
        id: 5,
        rule: 'Sentence Connection',
        englishExplanation: 'Connect sentences logically.',
        hindiExplanation: 'वाक्यों को सही क्रम में जोड़ें।',
      },
      {
        id: 6,
        rule: 'Punctuation',
        englishExplanation: 'Use full stops and commas correctly.',
        hindiExplanation: 'पूर्ण विराम और अल्पविराम सही लगाएँ।',
      },
      {
        id: 7,
        rule: 'Avoid Repetition',
        englishExplanation: 'Do not repeat the same idea.',
        hindiExplanation: 'एक ही बात बार-बार न लिखें।',
      },
      {
        id: 8,
        rule: 'Conclusion',
        englishExplanation: 'End with a meaningful sentence.',
        hindiExplanation: 'अंत में अच्छा निष्कर्ष लिखें।',
      },
      {
        id: 9,
        rule: 'Word Limit',
        englishExplanation: 'Follow the given word limit.',
        hindiExplanation: 'दिए गए शब्दों की सीमा का पालन करें।',
      },
      {
        id: 10,
        rule: 'Check Errors',
        englishExplanation: 'Read and correct your paragraph.',
        hindiExplanation: 'लिखने के बाद गलतियाँ सुधारें।',
      },
    ] as WritingRule[],
  },

  section4Steps: {
    headingEnglish: '4. How to Write a Paragraph?',
    headingHindi: 'Paragraph कैसे लिखें?',
    summaryEnglish: 'Follow these 6 easy steps.',
    summaryHindi: 'इन 6 आसान चरणों का पालन करें।',
    steps: [
      {
        stepNumber: 1,
        titleEnglish: 'Choose a Topic',
        titleHindi: 'विषय चुनें',
        descEnglish: 'First, understand what you have to write about.',
        descHindi: 'सबसे पहले समझें कि आपको किस विषय पर लिखना है।',
        iconName: 'Target',
      },
      {
        stepNumber: 2,
        titleEnglish: 'Think of Ideas',
        titleHindi: 'विचार सोचें',
        descEnglish: 'Think of 4–5 points related to the topic.',
        descHindi: 'विषय से जुड़े 4–5 मुख्य बिंदु सोचें।',
        iconName: 'Lightbulb',
      },
      {
        stepNumber: 3,
        titleEnglish: 'Make an Introduction',
        titleHindi: 'परिचय लिखें',
        descEnglish: 'Write one or two opening sentences.',
        descHindi: 'शुरुआत में विषय का परिचय दें।',
        iconName: 'Sparkles',
      },
      {
        stepNumber: 4,
        titleEnglish: 'Explain the Topic',
        titleHindi: 'विषय समझाएँ',
        descEnglish: 'Explain your ideas using simple sentences.',
        descHindi: 'अपने विचारों को सरल वाक्यों में समझाएँ।',
        iconName: 'AlignLeft',
      },
      {
        stepNumber: 5,
        titleEnglish: 'Write a Conclusion',
        titleHindi: 'निष्कर्ष लिखें',
        descEnglish: 'Finish with your opinion or final thought.',
        descHindi: 'अंत में अपनी राय या अंतिम विचार लिखें।',
        iconName: 'CheckCircle',
      },
      {
        stepNumber: 6,
        titleEnglish: 'Check Your Paragraph',
        titleHindi: 'जाँच करें',
        descEnglish: 'Check spelling, grammar, punctuation, and sentence structure.',
        descHindi: 'Spelling, Grammar और वाक्यों की जाँच करें।',
        iconName: 'CheckCheck',
      },
    ] as WritingStep[],
  },

  section5ConnectingWords: {
    headingEnglish: '5. Useful Words and Connecting Sentences',
    headingHindi: 'उपयोगी शब्द और वाक्यों को जोड़ने वाले शब्द',
    summaryEnglish: 'These words help connect sentences and make your paragraph better.',
    summaryHindi: 'इन शब्दों की मदद से आप अपने वाक्यों को आसानी से जोड़ सकते हैं।',
    words: [
      { word: 'Firstly', hindiMeaning: 'सबसे पहले', category: 'order' },
      { word: 'Secondly', hindiMeaning: 'दूसरी बात', category: 'order' },
      { word: 'Also', hindiMeaning: 'इसके अलावा', category: 'addition' },
      { word: 'Moreover', hindiMeaning: 'इसके अतिरिक्त', category: 'addition' },
      { word: 'Because', hindiMeaning: 'क्योंकि', category: 'cause' },
      { word: 'For example', hindiMeaning: 'उदाहरण के लिए', category: 'addition' },
      { word: 'However', hindiMeaning: 'हालाँकि', category: 'contrast' },
      { word: 'Therefore', hindiMeaning: 'इसलिए', category: 'cause' },
      { word: 'Finally', hindiMeaning: 'अंत में', category: 'order' },
      { word: 'In conclusion', hindiMeaning: 'निष्कर्ष के रूप में', category: 'conclusion' },
    ] as ConnectingWord[],
    example: {
      titleEnglish: 'Example of using connecting words:',
      titleHindi: 'Connecting words का प्रयोग करने का उदाहरण:',
      englishText: 'I wake up early in the morning. Firstly, I brush my teeth. Then, I take a bath. After that, I have breakfast. Finally, I go to college.',
      hindiText: 'मैं सुबह जल्दी उठता हूँ। सबसे पहले मैं अपने दाँत साफ करता हूँ। फिर मैं नहाता हूँ। उसके बाद मैं नाश्ता करता हूँ। अंत में मैं कॉलेज जाता हूँ।',
    },
  },

  section6Examples: [
    {
      id: 'ex_1',
      exampleNumber: 1,
      titleEnglish: 'My Daily Routine',
      titleHindi: 'मेरी दिनचर्या',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      englishText: 'My name is Rahul. I am a student. I wake up early in the morning. First, I brush my teeth and take a bath. Then, I have my breakfast. I go to college and attend my classes. In the evening, I play games and spend time with my family. At night, I complete my homework and go to bed. I always try to follow a healthy daily routine.',
      hindiText: 'मेरा नाम राहुल है। मैं एक विद्यार्थी हूँ। मैं सुबह जल्दी उठता हूँ। सबसे पहले मैं अपने दाँत साफ करता हूँ और नहाता हूँ। फिर मैं नाश्ता करता हूँ। मैं कॉलेज जाता हूँ और अपनी कक्षाओं में भाग लेता हूँ। शाम को मैं खेलता हूँ और अपने परिवार के साथ समय बिताता हूँ। रात में मैं अपना होमवर्क पूरा करता हूँ और सो जाता हूँ। मैं हमेशा एक अच्छी दिनचर्या का पालन करने की कोशिश करता हूँ।',
      audioKey: 'ex_daily_routine',
      approxWords: 76,
    },
    {
      id: 'ex_2',
      exampleNumber: 2,
      titleEnglish: 'My College',
      titleHindi: 'मेरा कॉलेज',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      englishText: 'My college is a wonderful place for learning. It has a beautiful building and many classrooms. There is a library, a computer lab, and a playground. My teachers are knowledgeable and helpful. I have many good friends in my college. We study together and participate in different activities. My college helps me improve my knowledge and skills. I feel proud to be a student of my college.',
      hindiText: 'मेरा कॉलेज पढ़ाई के लिए एक शानदार जगह है। इसकी इमारत सुंदर है और इसमें कई कक्षाएँ हैं। यहाँ एक पुस्तकालय, कंप्यूटर लैब और खेल का मैदान है। मेरे शिक्षक ज्ञानवान और मददगार हैं। मेरे कॉलेज में मेरे कई अच्छे दोस्त हैं। हम साथ में पढ़ाई करते हैं और विभिन्न गतिविधियों में भाग लेते हैं। मेरा कॉलेज मेरे ज्ञान और कौशल को बेहतर बनाने में मदद करता है। मुझे अपने कॉलेज का विद्यार्थी होने पर गर्व है।',
      audioKey: 'ex_my_college',
      approxWords: 75,
    },
    {
      id: 'ex_3',
      exampleNumber: 3,
      titleEnglish: 'Importance of Education',
      titleHindi: 'शिक्षा का महत्व',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      englishText: 'Education plays an important role in our lives. It gives us knowledge and helps us understand the world. Education teaches us good manners, discipline, and responsibility. It also helps us develop our skills and achieve our goals. An educated person can make better decisions in life. Education is not only about getting good marks but also about learning useful things. Every child should get an opportunity to study. Education is the key to a better future.',
      hindiText: 'शिक्षा हमारे जीवन में महत्वपूर्ण भूमिका निभाती है। यह हमें ज्ञान देती है और दुनिया को समझने में मदद करती है। शिक्षा हमें अच्छे संस्कार, अनुशासन और जिम्मेदारी सिखाती है। यह हमारे कौशल को विकसित करने और लक्ष्य प्राप्त करने में भी मदद करती है। एक शिक्षित व्यक्ति जीवन में बेहतर निर्णय ले सकता है। शिक्षा केवल अच्छे अंक प्राप्त करने के बारे में नहीं है, बल्कि उपयोगी चीजें सीखने के बारे में भी है। हर बच्चे को पढ़ने का अवसर मिलना चाहिए। शिक्षा बेहतर भविष्य की कुंजी है।',
      audioKey: 'ex_importance_education',
      approxWords: 79,
    },
    {
      id: 'ex_4',
      exampleNumber: 4,
      titleEnglish: 'Importance of Technology',
      titleHindi: 'तकनीक का महत्व',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      englishText: 'Technology has become an important part of our daily lives. We use technology in education, communication, healthcare, and business. Mobile phones and computers help us connect with people around the world. Students can learn new things through online classes and educational websites. Technology also saves time and makes our work easier. However, excessive use of technology can be harmful to our health and studies. We should use technology wisely and responsibly. Technology is useful when we use it for the right purpose.',
      hindiText: 'तकनीक हमारे दैनिक जीवन का एक महत्वपूर्ण हिस्सा बन गई है। हम शिक्षा, संचार, स्वास्थ्य और व्यापार में तकनीक का उपयोग करते हैं। मोबाइल फोन और कंप्यूटर हमें दुनिया भर के लोगों से जुड़ने में मदद करते हैं। विद्यार्थी ऑनलाइन कक्षाओं और शैक्षिक वेबसाइटों के माध्यम से नई चीजें सीख सकते हैं। तकनीक समय बचाती है और हमारे काम को आसान बनाती है। हालाँकि, तकनीक का अधिक उपयोग हमारे स्वास्थ्य और पढ़ाई के लिए हानिकारक हो सकता है। हमें तकनीक का समझदारी और जिम्मेदारी से उपयोग करना चाहिए। तकनीक तब उपयोगी होती है जब हम इसका सही उद्देश्य के लिए उपयोग करते हैं।',
      audioKey: 'ex_importance_technology',
      approxWords: 87,
    },
    {
      id: 'ex_5',
      exampleNumber: 5,
      titleEnglish: 'Environmental Pollution',
      titleHindi: 'पर्यावरण प्रदूषण',
      difficulty: 'Hard',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
      englishText: "Environmental pollution is one of the major problems in the modern world. It affects the air, water, and soil around us. Smoke from vehicles and factories causes air pollution, while plastic waste and chemicals pollute water bodies. Pollution is harmful to humans, animals, and plants. It can cause serious health problems and damage the environment. We should take steps to reduce pollution. We can plant more trees, avoid single-use plastic, use public transport, and keep our surroundings clean. Protecting the environment is everyone's responsibility. A clean environment is necessary for a healthy and happy life.",
      hindiText: 'पर्यावरण प्रदूषण आधुनिक दुनिया की प्रमुख समस्याओं में से एक है। यह हमारे आसपास की हवा, पानी और मिट्टी को प्रभावित करता है। वाहनों और कारखानों से निकलने वाला धुआँ वायु प्रदूषण का कारण बनता है, जबकि प्लास्टिक कचरा और रसायन जल स्रोतों को प्रदूषित करते हैं। प्रदूषण मनुष्यों, जानवरों और पौधों के लिए हानिकारक है। इससे गंभीर स्वास्थ्य समस्याएँ हो सकती हैं और पर्यावरण को नुकसान पहुँचता है। हमें प्रदूषण कम करने के लिए कदम उठाने चाहिए। हम अधिक पेड़ लगा सकते हैं, एक बार इस्तेमाल होने वाले प्लास्टिक से बच सकते हैं, सार्वजनिक परिवहन का उपयोग कर सकते हैं और अपने आसपास सफाई रख सकते हैं। पर्यावरण की रक्षा करना सभी की जिम्मेदारी है। स्वस्थ और खुशहाल जीवन के लिए स्वच्छ पर्यावरण आवश्यक है।',
      audioKey: 'ex_env_pollution',
      approxWords: 97,
    },
  ] as ModelParagraph[],

  section7Tasks: [
    {
      id: 'tier_easy',
      tierNumber: 1,
      level: 'Task 1: Easy Level',
      hindiLevel: 'सरल स्तर (शुरुआती)',
      targetWordRange: '60–80 words',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      topics: [
        {
          id: 'topic_1',
          number: 1,
          titleEnglish: 'My Best Friend',
          titleHindi: 'मेरा सबसे अच्छा दोस्त',
          guidingQuestions: ['What is your friend’s name?', 'What qualities do they have?', 'Why do you like spending time with them?'],
        },
        {
          id: 'topic_2',
          number: 2,
          titleEnglish: 'My Family',
          titleHindi: 'मेरा परिवार',
          guidingQuestions: ['How many members are in your family?', 'What do your parents do?', 'How do you support each other?'],
        },
        {
          id: 'topic_3',
          number: 3,
          titleEnglish: 'My Favourite Food',
          titleHindi: 'मेरा पसंदीदा भोजन',
          guidingQuestions: ['What is your favorite dish?', 'Who prepares it for you?', 'Why do you love its taste?'],
        },
        {
          id: 'topic_4',
          number: 4,
          titleEnglish: 'My Daily Routine',
          titleHindi: 'मेरी दिनचर्या',
          guidingQuestions: ['When do you wake up?', 'What are your daily morning activities?', 'How do you spend your evening?'],
        },
        {
          id: 'topic_5',
          number: 5,
          titleEnglish: 'My Favourite Teacher',
          titleHindi: 'मेरे पसंदीदा शिक्षक',
          guidingQuestions: ['Which subject do they teach?', 'How do they explain lessons?', 'How have they inspired you?'],
        },
      ],
    },
    {
      id: 'tier_medium',
      tierNumber: 2,
      level: 'Task 2: Medium Level',
      hindiLevel: 'मध्यम स्तर (इंटरमीडिएट)',
      targetWordRange: '100–120 words',
      badgeColor: 'bg-blue-50 text-blue-800 border-blue-200',
      topics: [
        {
          id: 'topic_6',
          number: 1,
          titleEnglish: 'Importance of Time',
          titleHindi: 'समय का महत्व',
          guidingQuestions: ['Why is time considered precious?', 'How does punctuality lead to success?', 'What happens when time is wasted?'],
        },
        {
          id: 'topic_7',
          number: 2,
          titleEnglish: 'Benefits of Reading Books',
          titleHindi: 'किताबें पढ़ने के लाभ',
          guidingQuestions: ['How does reading enhance vocabulary?', 'In what ways does it spark imagination?', 'Why should it be a daily habit?'],
        },
        {
          id: 'topic_8',
          number: 3,
          titleEnglish: 'My Favourite Festival',
          titleHindi: 'मेरा पसंदीदा त्योहार',
          guidingQuestions: ['Which festival do you celebrate most enthusiastically?', 'What rituals and foods are involved?', 'What message does it bring?'],
        },
        {
          id: 'topic_9',
          number: 4,
          titleEnglish: 'Advantages and Disadvantages of Mobile Phones',
          titleHindi: 'मोबाइल फोन के फायदे और नुकसान',
          guidingQuestions: ['How do smartphones aid learning and communication?', 'What risks arise from excessive screen time?', 'How can we use them responsibly?'],
        },
        {
          id: 'topic_10',
          number: 5,
          titleEnglish: 'Importance of Communication Skills',
          titleHindi: 'संचार कौशल का महत्व',
          guidingQuestions: ['Why is clear speaking essential in career and studies?', 'How does active listening build strong relationships?', 'How can students improve their fluency?'],
        },
      ],
    },
    {
      id: 'tier_hard',
      tierNumber: 3,
      level: 'Task 3: Advanced Level',
      hindiLevel: 'उन्नत स्तर (एडवांस्ड)',
      targetWordRange: '120–150 words',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
      topics: [
        {
          id: 'topic_11',
          number: 1,
          titleEnglish: 'Artificial Intelligence in Daily Life',
          titleHindi: 'दैनिक जीवन में कृत्रिम बुद्धिमत्ता',
          guidingQuestions: ['Where do we encounter AI today (maps, assistants, education)?', 'What productivity benefits does it provide?', 'What ethical balance is necessary?'],
        },
        {
          id: 'topic_12',
          number: 2,
          titleEnglish: 'Environmental Protection',
          titleHindi: 'पर्यावरण संरक्षण',
          guidingQuestions: ['What are the major threats to ecosystems today?', 'What practical habits can youth adopt?', 'How does community action create change?'],
        },
        {
          id: 'topic_13',
          number: 3,
          titleEnglish: 'Social Media: Advantages and Disadvantages',
          titleHindi: 'सोशल मीडिया: फायदे और नुकसान',
          guidingQuestions: ['How does social media connect global communities?', 'What challenges does it cause (misinformation, distractions)?', 'How can users maintain digital well-being?'],
        },
        {
          id: 'topic_14',
          number: 4,
          titleEnglish: 'The Importance of Discipline in Student Life',
          titleHindi: 'विद्यार्थी जीवन में अनुशासन का महत्व',
          guidingQuestions: ['How does self-discipline structure study routines?', 'In what ways does it build long-term character?', 'Why is discipline more reliable than motivation?'],
        },
        {
          id: 'topic_15',
          number: 5,
          titleEnglish: 'Unemployment Among Youth',
          titleHindi: 'युवाओं में बेरोजगारी',
          guidingQuestions: ['What factors contribute to youth unemployment?', 'Why is practical skill acquisition critical?', 'How can entrepreneurship and vocational training help?'],
        },
      ],
    },
  ] as WritingTaskTier[],

  section8Test: {
    headingEnglish: '8. Practical Writing Test',
    headingHindi: 'व्यावहारिक लेखन परीक्षा',
    badge: 'Student Practice',
    totalMarks: 20,
    timeLimitMinutes: 20,
    questionEnglish: 'Write a paragraph on "My Future Goals".',
    questionHindi: 'प्रश्न: "मेरे भविष्य के लक्ष्य" विषय पर एक अनुच्छेद लिखिए।',
    instructions: [
      'Write 100–120 words.',
      'Use simple English.',
      'Include an introduction, main body, and conclusion.',
      'Use at least three connecting words.',
      'Check grammar and spelling.',
    ],
    instructionsHindi: [
      '100–120 शब्दों में लिखें।',
      'सरल अंग्रेजी का प्रयोग करें।',
      'परिचय, मुख्य भाग और निष्कर्ष शामिल करें।',
      'कम से कम तीन connecting words का उपयोग करें।',
      'Grammar और spelling की जाँच करें।',
    ],
    minWords: 100,
    maxWords: 120,
    sampleModelAnswer: {
      title: 'Model Answer: My Future Goals (112 Words)',
      paragraphText: 'Everyone has a dream in life, and having clear goals gives our life direction and purpose. My primary future goal is to become a successful software engineer and build helpful digital tools for education. Firstly, I am focusing on my studies and consistently learning computer programming languages. Secondly, I believe that hard work, continuous practice, and dedication are the foundation of any great achievement. Furthermore, I want to use my technical skills to support underprivileged students in rural schools. In conclusion, I know the journey requires patience and discipline, but I am determined to work hard every day to turn my dreams into reality.',
      breakdown: {
        intro: 'Everyone has a dream in life, and having clear goals gives our life direction and purpose. My primary future goal is to become a successful software engineer and build helpful digital tools for education.',
        body: 'Firstly, I am focusing on my studies and consistently learning computer programming languages. Secondly, I believe that hard work, continuous practice, and dedication are the foundation of any great achievement. Furthermore, I want to use my technical skills to support underprivileged students in rural schools.',
        conclusion: 'In conclusion, I know the journey requires patience and discipline, but I am determined to work hard every day to turn my dreams into reality.',
        connectorsUsed: ['Firstly', 'Secondly', 'Furthermore', 'In conclusion'],
      },
    },
  },
};

export interface ParagraphEvaluationOptions {
  topicTitle?: string;
  guidingQuestions?: string[];
  minWords?: number;
  maxWords?: number;
}

/**
 * Intelligent paragraph evaluator function that grades user text out of 20 marks.
 */
export function evaluateParagraphSubmission(
  text: string,
  options?: ParagraphEvaluationOptions
): ParagraphEvaluationResult {
  const minWords = options?.minWords ?? 100;
  const maxWords = options?.maxWords ?? 120;
  const topicTitle = options?.topicTitle?.trim() || 'My Future Goals';
  const isCustomTopic = Boolean(options?.topicTitle && options.topicTitle.trim() !== 'My Future Goals');

  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  // Split into sentences (by . ! ?)
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = sentences.length;

  // 1. Word Count Score (Max 5 marks)
  let wordCountScore = 0;
  const slightlyBelow = Math.max(15, minWords - 15);
  const farBelow = Math.max(15, minWords - 30);
  if (wordCount >= minWords && wordCount <= maxWords) {
    wordCountScore = 5;
  } else if ((wordCount >= slightlyBelow && wordCount < minWords) || (wordCount > maxWords && wordCount <= maxWords + 15)) {
    wordCountScore = 4;
  } else if ((wordCount >= farBelow && wordCount < slightlyBelow) || (wordCount > maxWords + 15 && wordCount <= maxWords + 35)) {
    wordCountScore = 3;
  } else if (wordCount >= 30 && wordCount < farBelow) {
    wordCountScore = 2;
  } else if (wordCount > 0) {
    wordCountScore = 1;
  }

  // 2. Connecting Words Detection (Max 4 marks)
  const candidateConnectors = [
    'firstly',
    'secondly',
    'thirdly',
    'also',
    'moreover',
    'because',
    'for example',
    'for instance',
    'however',
    'therefore',
    'finally',
    'in conclusion',
    'furthermore',
    'in addition',
    'after that',
    'then',
    'besides',
    'as a result',
    'hence',
    'on the other hand',
    'although',
    'meanwhile',
    'in summary',
  ];

  const lowerText = trimmed.toLowerCase();
  const detectedConnectingWords: string[] = [];

  candidateConnectors.forEach((conn) => {
    // Regex boundary check
    const regex = new RegExp(`\\b${conn}\\b`, 'i');
    if (regex.test(lowerText) && !detectedConnectingWords.includes(conn)) {
      detectedConnectingWords.push(conn);
    }
  });

  const connectingWordsCount = detectedConnectingWords.length;
  let connectingWordsScore = 0;
  if (connectingWordsCount >= 3) {
    connectingWordsScore = 4;
  } else if (connectingWordsCount === 2) {
    connectingWordsScore = 3;
  } else if (connectingWordsCount === 1) {
    connectingWordsScore = 2;
  } else if (wordCount > 20) {
    connectingWordsScore = 1;
  }

  // 3. Structure Score (Max 5 marks)
  // Check intro, body, conclusion indicators
  let structureScore = 0;
  const topicWords = topicTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'for', 'with', 'from', 'into'].includes(w));

  const hasIntroOpener = isCustomTopic
    ? topicWords.some((w) => new RegExp(`\\b${w}\\b`, 'i').test(sentences[0] || '')) ||
      /\b(important|favorite|favourite|essential|daily|life|everyone|today|nowadays|one of)\b/i.test(
        sentences[0] || ''
      ) ||
      wordCount >= 40
    : /\b(my goal|my aim|my dream|future|everyone has|in my life|i want to|i aspire|my primary|having goals)\b/i.test(
        sentences[0] || ''
      ) || /\b(goal|dream|aim|future)\b/i.test(lowerText);

  const hasConclusionCloser =
    sentences.length > 2 &&
    /\b(in conclusion|finally|therefore|to conclude|in summary|i am determined|work hard|achieve my|i will|overall|must|should)\b/i.test(
      sentences[sentences.length - 1] || ''
    );

  if (sentenceCount >= 5 && hasIntroOpener && hasConclusionCloser) {
    structureScore = 5;
  } else if (sentenceCount >= 4 && (hasIntroOpener || hasConclusionCloser)) {
    structureScore = 4;
  } else if (sentenceCount >= 3) {
    structureScore = 3;
  } else if (sentenceCount >= 2) {
    structureScore = 2;
  } else if (sentenceCount >= 1) {
    structureScore = 1;
  }

  // 4. Topic Relevance & Vocabulary Score (Max 3 marks)
  const defaultRelevanceKeywords = [
    'goal',
    'goals',
    'future',
    'career',
    'aim',
    'dream',
    'aspire',
    'achieve',
    'become',
    'engineer',
    'doctor',
    'teacher',
    'officer',
    'developer',
    'business',
    'hard work',
    'study',
    'effort',
    'success',
    'successful',
    'skills',
    'dedication',
    'passion',
    'life',
    'parents',
    'family',
    'learn',
    'practice',
  ];

  const stopWords = new Set([
    'what', 'when', 'where', 'which', 'how', 'why', 'who', 'does', 'have', 'has', 'had',
    'your', 'you', 'they', 'their', 'them', 'with', 'from', 'into', 'about', 'that', 'this',
    'there', 'many', 'most', 'ways', 'should', 'can', 'could', 'are', 'the', 'and', 'for',
  ]);

  const customKeywords = isCustomTopic
    ? Array.from(
        new Set(
          [topicTitle, ...(options?.guidingQuestions ?? [])]
            .join(' ')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter((w) => w.length >= 3 && !stopWords.has(w))
        )
      )
    : [];

  const activeKeywords = isCustomTopic && customKeywords.length > 0 ? customKeywords : defaultRelevanceKeywords;

  let keywordHits = 0;
  activeKeywords.forEach((kw) => {
    if (new RegExp(`\\b${kw}\\b`, 'i').test(lowerText)) {
      keywordHits++;
    }
  });

  let topicRelevanceScore = 0;
  if (keywordHits >= (isCustomTopic ? 3 : 4)) {
    topicRelevanceScore = 3;
  } else if (keywordHits >= 2) {
    topicRelevanceScore = 2;
  } else if (keywordHits >= 1 || (isCustomTopic && wordCount >= minWords)) {
    topicRelevanceScore = 1;
  }

  // 5. Mechanics, Capitalization & Punctuation (Max 3 marks)
  let mechanicsScore = 0;
  const properlyCapitalized = sentences.filter((s) => /^[A-Z]/.test(s)).length;
  const hasPunctuation = /[.!?]/.test(trimmed);

  if (properlyCapitalized >= Math.min(3, sentenceCount) && hasPunctuation && wordCount >= 30) {
    mechanicsScore = 3;
  } else if (properlyCapitalized >= 1 && hasPunctuation) {
    mechanicsScore = 2;
  } else if (wordCount > 0) {
    mechanicsScore = 1;
  }

  const totalScore = Math.min(
    20,
    wordCountScore + structureScore + connectingWordsScore + topicRelevanceScore + mechanicsScore
  );

  // Grade Assignment
  let grade: 'A+' | 'A' | 'B' | 'C' | 'D' = 'C';
  let gradeLabel = 'Good Effort (अच्छा प्रयास!)';
  if (totalScore >= 18) {
    grade = 'A+';
    gradeLabel = 'Exceptional & Fluent (उत्कृष्ट प्रदर्शन!)';
  } else if (totalScore >= 15) {
    grade = 'A';
    gradeLabel = 'Very Good (बहुत अच्छा प्रदर्शन!)';
  } else if (totalScore >= 12) {
    grade = 'B';
    gradeLabel = 'Good Foundation (संतोषजनक कार्य!)';
  } else if (totalScore >= 8) {
    grade = 'C';
    gradeLabel = 'Needs Revision (पुनः अभ्यास करें!)';
  } else {
    grade = 'D';
    gradeLabel = 'Incomplete (अधूरा प्रयास!)';
  }

  // Constructive Feedback
  const strengths: string[] = [];
  const improvements: string[] = [];

  if (wordCount >= minWords && wordCount <= maxWords) {
    strengths.push(`Perfect word limit compliance (${wordCount} words within ${minWords}–${maxWords} range).`);
  } else if (wordCount < minWords) {
    improvements.push(`Paragraph is currently ${wordCount} words. Expand with 2–3 more explanatory sentences to hit the ${minWords}–${maxWords} target.`);
  } else {
    improvements.push(`Paragraph is slightly long (${wordCount} words). Condense minor details to stay within ${minWords}–${maxWords} words.`);
  }

  if (connectingWordsCount >= 3) {
    strengths.push(`Excellent use of transitions: used ${connectingWordsCount} connecting words (${detectedConnectingWords.slice(0, 4).join(', ')}).`);
  } else {
    improvements.push(`Include at least three connecting words (such as "Firstly", "Moreover", "Because", "Therefore", "In conclusion").`);
  }

  if (hasIntroOpener && hasConclusionCloser) {
    strengths.push('Strong three-tier structure with recognizable introductory opening and concluding reflection.');
  } else if (!hasIntroOpener) {
    improvements.push(`Add a clear introductory sentence at the beginning introducing "${topicTitle}".`);
  } else if (!hasConclusionCloser) {
    improvements.push('End your paragraph with a decisive conclusion or final thought summarizing your main point.');
  }

  if (topicRelevanceScore === 3) {
    strengths.push(`High thematic relevance to "${topicTitle}" with strong topic vocabulary.`);
  }

  let hindiSummary = '';
  if (totalScore >= 16) {
    hindiSummary = 'शानदार! आपने विषय, संरचना और connecting words का बहुत प्रभावशाली और सटीक उपयोग किया है।';
  } else if (totalScore >= 12) {
    hindiSummary = 'अच्छा प्रयास! आपके विचार स्पष्ट हैं, बस शब्दों की संख्या और कम से कम 3 connecting words जोड़ने पर ध्यान दें।';
  } else {
    hindiSummary = `अनुच्छेद को 3 भागों (परिचय, मुख्य भाग और निष्कर्ष) में लिखें और ${minWords}–${maxWords} शब्दों के लक्ष्य को पूरा करें।`;
  }

  return {
    totalScore,
    wordCount,
    targetMet: wordCount >= minWords && wordCount <= maxWords,
    scoreBreakdown: {
      wordCountScore,
      structureScore,
      connectingWordsScore,
      topicRelevanceScore,
      mechanicsScore,
    },
    detectedConnectingWords,
    connectingWordsCount,
    sentenceCount,
    feedback: {
      strengths,
      improvements,
      hindiSummary,
    },
    grade,
    gradeLabel,
  };
}

