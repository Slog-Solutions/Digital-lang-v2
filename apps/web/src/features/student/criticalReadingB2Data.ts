// Critical Reading B2 Data (Level B2 Upper Intermediate)

export interface CriticalReadingMCQ {
  id: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface CriticalReadingPassage {
  id: string;
  level: 'Easy' | 'Medium' | 'Hard';
  levelHindi: string;
  badgeColor: string;
  topicEnglish: string;
  topicHindi: string;
  suggestedTime: string;
  wordCount: number;
  englishPassage: string;
  hindiTranslation: string;
  keyVocabulary: {
    word: string;
    hindi: string;
    definition: string;
  }[];
  questions: CriticalReadingMCQ[];
}

export interface SkillDetail {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  descriptionEnglish: string;
  descriptionHindi: string;
  examplePassage?: string;
  exampleQuestion?: string;
  exampleAnswerEnglish?: string;
  exampleAnswerHindi?: string;
  subCategories?: {
    term: string;
    hindi: string;
    meaning: string;
  }[];
  criticalCheck?: {
    question: string;
    hindiQuestion: string;
    answer: string;
    hindiAnswer: string;
  };
}

export const CRITICAL_READING_B2_DATA = {
  level: 'CEFR B2 · Upper Intermediate',
  unitId: 'b2_u04_critical_reading',
  title: 'Critical Reading',
  hindiTitle: 'आलोचनात्मक पठन',
  subheading: 'Learn to read actively: question claims, differentiate verifiable facts from personal opinions, uncover author bias, make logical inferences, and evaluate evidence.',

  // ── VIDEO MASTERCLASS CONFIG ──
  video: {
    title: 'Critical Reading & Textual Analysis Masterclass',
    hindiTitle: 'आलोचनात्मक पठन एवं विश्लेषण मास्टरक्लास',
    description: 'Learn how to dissect persuasive articles, detect hidden assumptions, recognize cognitive bias, and evaluate textual evidence with academic rigor.',
    primarySrc: '/videos/Critical Reading final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    durationText: '15:10 min',
    tag: 'Analytical Reading',
  },

  // ── SECTION 1: WHAT IS CRITICAL READING? ──
  explanation: {
    english: "Critical reading means reading a passage carefully, understanding its meaning, checking the information, and thinking about whether the writer's ideas are correct, logical, and supported by facts.",
    hindi: "Critical Reading का अर्थ है किसी लेख या passage को ध्यान से पढ़ना, उसका अर्थ समझना, दी गई जानकारी की जाँच करना और यह सोचना कि लेखक के विचार सही, तार्किक और तथ्यों पर आधारित हैं या नहीं।",
    simpleMeaningEnglish: "Do not just read the words. Understand, question, and analyse them.",
    simpleMeaningHindi: "केवल शब्दों को न पढ़ें। उन्हें समझें, सवाल पूछें और उनका विश्लेषण करें।",
  },

  // ── SECTION 2: WHY IS CRITICAL READING IMPORTANT? ──
  importancePoints: [
    {
      id: 1,
      english: 'It improves understanding.',
      hindi: 'यह समझने की क्षमता बढ़ाता है।',
      icon: 'BookOpen',
    },
    {
      id: 2,
      english: 'It develops logical thinking.',
      hindi: 'यह तार्किक सोच विकसित करता है।',
      icon: 'Brain',
    },
    {
      id: 3,
      english: 'It helps identify false information.',
      hindi: 'यह गलत जानकारी पहचानने में मदद करता है।',
      icon: 'ShieldCheck',
    },
    {
      id: 4,
      english: 'It improves decision-making.',
      hindi: 'यह निर्णय लेने की क्षमता बेहतर बनाता है।',
      icon: 'TrendingUp',
    },
    {
      id: 5,
      english: "It helps us understand the writer's purpose.",
      hindi: 'यह लेखक का उद्देश्य समझने में मदद करता है।',
      icon: 'Target',
    },
    {
      id: 6,
      english: 'It improves vocabulary and communication.',
      hindi: 'यह शब्दावली और बातचीत की क्षमता बढ़ाता है।',
      icon: 'MessageSquare',
    },
  ],

  // ── SECTION 3: MAIN SKILLS OF CRITICAL READING (6 SKILLS) ──
  skills: [
    {
      id: 1,
      titleEnglish: '1. Identify the Main Idea',
      titleHindi: 'मुख्य विचार पहचानना',
      descriptionEnglish: 'Find out what the passage is mainly about at its core.',
      descriptionHindi: 'पता लगाएँ कि पूरा passage मुख्य रूप से किस विषय के बारे में है।',
      examplePassage: '"Reading books improves knowledge, develops imagination, and increases vocabulary."',
      exampleQuestion: 'What is the main idea?',
      exampleAnswerEnglish: 'Reading books has many benefits.',
      exampleAnswerHindi: 'किताबें पढ़ने के कई फायदे हैं।',
    },
    {
      id: 2,
      titleEnglish: "2. Identify the Writer's Purpose",
      titleHindi: 'लेखक का उद्देश्य समझना',
      descriptionEnglish: 'Understand why the writer has written the passage and what reaction they seek from the reader.',
      descriptionHindi: 'समझें कि लेखक ने यह passage क्यों लिखा है।',
      subCategories: [
        { term: 'To inform', hindi: 'जानकारी देना', meaning: 'Provides objective facts, figures, and definitions.' },
        { term: 'To explain', hindi: 'समझाना', meaning: 'Clarifies how a process, mechanism, or idea works.' },
        { term: 'To persuade', hindi: 'मनाना / प्रभावित करना', meaning: 'Urges the reader to adopt a specific viewpoint or take action.' },
        { term: 'To entertain', hindi: 'मनोरंजन करना', meaning: 'Engages emotions, humor, or storytelling.' },
        { term: 'To criticize', hindi: 'आलोचना करना', meaning: 'Points out shortcomings, faults, or flaws in an idea or system.' },
      ],
    },
    {
      id: 3,
      titleEnglish: '3. Separate Facts and Opinions',
      titleHindi: 'तथ्य और राय में अंतर करना',
      descriptionEnglish: 'A Fact is verifiable information that can be checked or proven. An Opinion is a subjective thought, feeling, or belief.',
      descriptionHindi: 'तथ्य (Fact) वह है जिसे जाँचा या साबित किया जा सकता है। राय (Opinion) किसी व्यक्ति का व्यक्तिगत विचार या विश्वास होता है।',
      subCategories: [
        {
          term: 'Fact (तथ्य)',
          hindi: 'जाँचा या साबित किया जा सकने वाला विवरण',
          meaning: 'Example: "The Earth revolves around the Sun." (पृथ्वी सूर्य के चारों ओर घूमती है।)',
        },
        {
          term: 'Opinion (राय)',
          hindi: 'व्यक्तिगत विचार, भावना या पसंद',
          meaning: 'Example: "Science is the most interesting subject." (विज्ञान सबसे दिलचस्प विषय है।)',
        },
      ],
    },
    {
      id: 4,
      titleEnglish: '4. Identify Bias',
      titleHindi: 'पक्षपात पहचानना',
      descriptionEnglish: 'Bias means showing unfair support or prejudice for one person, group, product, or idea while disregarding alternatives.',
      descriptionHindi: 'Bias का अर्थ है किसी व्यक्ति, समूह, वस्तु या विचार का बिना निष्पक्षता के समर्थन करना और दूसरों की अनुचित उपेक्षा करना।',
      examplePassage: '"This is the only good mobile phone. All other brands are useless."',
      exampleQuestion: 'Is this statement neutral?',
      exampleAnswerEnglish: 'No. It shows strong bias because it unfairly praises one product while dismissing all alternatives without evidence.',
      exampleAnswerHindi: 'नहीं। यह पक्षपात दिखाता है क्योंकि इसमें एक उत्पाद का पक्षपातपूर्ण समर्थन और बाकी की अनुचित आलोचना की गई है।',
    },
    {
      id: 5,
      titleEnglish: '5. Make Inferences',
      titleHindi: 'छिपे हुए अर्थ को समझना',
      descriptionEnglish: 'An inference is a logical conclusion reached using contextual clues from the passage and background reasoning.',
      descriptionHindi: 'Inference का अर्थ है passage में दिए गए संकेतों और अपनी सामान्य समझ के आधार पर किसी तार्किक निष्कर्ष तक पहुँचना।',
      examplePassage: '"Ravi entered the classroom with wet clothes and a dripping umbrella."',
      exampleQuestion: 'What can you infer?',
      exampleAnswerEnglish: 'It was probably raining outside when Ravi was traveling.',
      exampleAnswerHindi: 'संभवतः बाहर बारिश हो रही थी।',
    },
    {
      id: 6,
      titleEnglish: '6. Evaluate Evidence',
      titleHindi: 'प्रमाणों की जाँच करना',
      descriptionEnglish: 'Check whether the writer has provided enough reliable facts, data, or authoritative citations to substantiate their claims.',
      descriptionHindi: 'जाँचें कि लेखक ने अपने दावे को साबित करने के लिए पर्याप्त तथ्य, आंकड़े या प्रमाण दिए हैं या नहीं।',
      examplePassage: '"Online learning is better than classroom learning because it saves travel time."',
      criticalCheck: {
        question: 'Is saving travel time enough evidence to prove that online learning is always better?',
        hindiQuestion: 'क्या केवल यात्रा का समय बचना यह साबित करने के लिए पर्याप्त है कि ऑनलाइन पढ़ाई हमेशा बेहतर है?',
        answer: 'No. We must also weigh peer interaction, practical laboratory work, screen fatigue, student discipline, and comprehension outcomes.',
        hindiAnswer: 'नहीं। हमें बातचीत, व्यावहारिक शिक्षा, स्क्रीन थकान, अनुशासन और सीखने के परिणामों पर भी विचार करना चाहिए।',
      },
    },
  ] as SkillDetail[],

  // ── SECTION 4: IMPORTANT QUESTIONS TO ASK WHILE READING ──
  questionsToAsk: [
    { id: 1, english: 'What is the main idea?', hindi: 'मुख्य विचार क्या है?' },
    { id: 2, english: "What is the writer's purpose?", hindi: 'लेखक का उद्देश्य क्या है?' },
    { id: 3, english: 'Is this a fact or an opinion?', hindi: 'क्या यह तथ्य है या राय?' },
    { id: 4, english: 'What evidence supports this idea?', hindi: 'इस विचार के समर्थन में क्या प्रमाण है?' },
    { id: 5, english: 'Is the information reliable?', hindi: 'क्या यह जानकारी विश्वसनीय है?' },
    { id: 6, english: 'Is the writer biased?', hindi: 'क्या लेखक पक्षपाती है?' },
    { id: 7, english: 'What can I conclude?', hindi: 'मैं क्या निष्कर्ष निकाल सकता हूँ?' },
    { id: 8, english: 'Do I agree with the writer? Why?', hindi: 'क्या मैं लेखक से सहमत हूँ? क्यों?' },
  ],

  // ── SECTION 5: STEPS TO IMPROVE CRITICAL READING ──
  stepsToImprove: [
    { step: 1, english: 'Read the passage carefully.', hindi: 'Passage को ध्यान से पढ़ें।' },
    { step: 2, english: 'Find the main idea.', hindi: 'मुख्य विचार पहचानें।' },
    { step: 3, english: 'Underline important information.', hindi: 'महत्वपूर्ण जानकारी को रेखांकित करें।' },
    { step: 4, english: 'Identify facts and opinions.', hindi: 'तथ्यों और राय में अंतर करें।' },
    { step: 5, english: 'Question the information.', hindi: 'दी गई जानकारी पर सवाल उठाएँ।' },
    { step: 6, english: 'Check the evidence.', hindi: 'प्रमाणों की जाँच करें।' },
    { step: 7, english: 'Write your own conclusion.', hindi: 'अपना निष्कर्ष लिखें।' },
  ],

  // ── SECTION 6: 3 PRACTICE PASSAGES (EASY, MEDIUM, HARD) ──
  passages: [
    // PASSAGE 1: EASY LEVEL
    {
      id: 'passage_easy',
      level: 'Easy',
      levelHindi: 'सरल स्तर',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      topicEnglish: 'The Importance of Reading',
      topicHindi: 'पढ़ने का महत्व',
      suggestedTime: '4–5 minutes',
      wordCount: 88,
      englishPassage:
        'Reading is one of the best habits a person can develop. It helps people learn new things and improve their language skills. Students who read regularly often develop better vocabulary and writing skills. However, reading without understanding is not very useful. A good reader does not simply read words but also thinks about their meaning. Reading different types of books also helps people understand different ideas and cultures.',
      hindiTranslation:
        'पढ़ना उन सबसे अच्छी आदतों में से एक है जिन्हें कोई व्यक्ति अपना सकता है। यह लोगों को नई चीजें सीखने और अपनी भाषा की क्षमता सुधारने में मदद करता है। जो विद्यार्थी नियमित रूप से पढ़ते हैं, उनकी शब्दावली और लिखने की क्षमता अक्सर बेहतर होती है। हालाँकि, बिना समझे पढ़ना बहुत उपयोगी नहीं है। एक अच्छा पाठक केवल शब्द नहीं पढ़ता, बल्कि उनके अर्थ के बारे में भी सोचता है। अलग-अलग प्रकार की किताबें पढ़ने से लोगों को विभिन्न विचारों और संस्कृतियों को समझने में भी मदद मिलती है।',
      keyVocabulary: [
        { word: 'Habit', hindi: 'आदत', definition: 'A settled or regular tendency or practice.' },
        { word: 'Vocabulary', hindi: 'शब्दावली', definition: 'The body of words used in a particular language.' },
        { word: 'Cultures', hindi: 'संस्कृतियाँ', definition: 'The ideas, customs, and social behavior of a society.' },
      ],
      questions: [
        {
          id: 101,
          question: 'What is the main idea of the passage?',
          options: [
            { key: 'A', text: 'Reading is a waste of time.' },
            { key: 'B', text: 'Reading develops knowledge and skills.' },
            { key: 'C', text: 'Students should only read textbooks.' },
            { key: 'D', text: 'Writing is more important than reading.' },
          ],
          correctKey: 'B',
          explanation: 'The passage highlights that reading helps people learn new things, build vocabulary, and understand different ideas.',
        },
        {
          id: 102,
          question: 'According to the passage, what makes someone a good reader?',
          options: [
            { key: 'A', text: 'Reading very quickly.' },
            { key: 'B', text: 'Reading many pages.' },
            { key: 'C', text: 'Thinking about the meaning.' },
            { key: 'D', text: 'Memorising every sentence.' },
          ],
          correctKey: 'C',
          explanation: 'The text states: "A good reader does not simply read words but also thinks about their meaning."',
        },
        {
          id: 103,
          question: 'What can we infer about students who read regularly?',
          options: [
            { key: 'A', text: 'They may improve their language skills.' },
            { key: 'B', text: 'They never make mistakes.' },
            { key: 'C', text: 'They do not need teachers.' },
            { key: 'D', text: 'They only enjoy stories.' },
          ],
          correctKey: 'A',
          explanation: 'Regular reading provides exposure to new vocabulary and sentence structures, improving language skills.',
        },
        {
          id: 104,
          question: 'Which statement is an opinion?',
          options: [
            { key: 'A', text: 'Reading helps improve vocabulary.' },
            { key: 'B', text: 'Reading is one of the best habits.' },
            { key: 'C', text: 'Books contain written information.' },
            { key: 'D', text: 'People read different types of books.' },
          ],
          correctKey: 'B',
          explanation: '"Reading is one of the best habits" is a subjective value judgment (opinion), whereas the others are verifiable statements.',
        },
        {
          id: 105,
          question: 'What is the writer mainly trying to do?',
          options: [
            { key: 'A', text: 'Entertain readers with a story.' },
            { key: 'B', text: 'Explain the benefits of reading.' },
            { key: 'C', text: 'Criticise students.' },
            { key: 'D', text: 'Advertise a book.' },
          ],
          correctKey: 'B',
          explanation: 'The author\'s primary communicative goal is explaining the positive advantages of reading.',
        },
      ],
    },

    // PASSAGE 2: MEDIUM LEVEL
    {
      id: 'passage_medium',
      level: 'Medium',
      levelHindi: 'मध्यम स्तर',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      topicEnglish: 'Social Media and Students',
      topicHindi: 'सोशल मीडिया और विद्यार्थी',
      suggestedTime: '6–7 minutes',
      wordCount: 122,
      englishPassage:
        'Social media has become an important part of students\' daily lives. It allows them to communicate, share information, and learn about different topics. Educational videos and online discussions can support classroom learning. However, excessive use of social media can create problems. Some students spend hours watching short videos instead of studying or completing assignments. They may also believe information without checking whether it is true. Therefore, students should learn to use social media responsibly. It is not necessary to avoid social media completely, but it is important to control the time spent on it and verify information before trusting it.',
      hindiTranslation:
        'सोशल मीडिया विद्यार्थियों के दैनिक जीवन का एक महत्वपूर्ण हिस्सा बन गया है। यह उन्हें बातचीत करने, जानकारी साझा करने और अलग-अलग विषयों के बारे में सीखने की सुविधा देता है। शैक्षणिक वीडियो और ऑनलाइन चर्चाएँ कक्षा में होने वाली पढ़ाई में सहायता कर सकती हैं। हालाँकि, सोशल मीडिया का अत्यधिक उपयोग समस्याएँ पैदा कर सकता है। कुछ विद्यार्थी पढ़ाई करने या असाइनमेंट पूरा करने के बजाय घंटों छोटे वीडियो देखते रहते हैं। वे यह जाँचे बिना भी जानकारी पर विश्वास कर सकते हैं कि वह सही है या नहीं। इसलिए विद्यार्थियों को सोशल मीडिया का जिम्मेदारी से उपयोग करना सीखना चाहिए। सोशल मीडिया से पूरी तरह दूर रहना आवश्यक नहीं है, लेकिन उस पर बिताए जाने वाले समय को नियंत्रित करना और जानकारी पर विश्वास करने से पहले उसकी जाँच करना महत्वपूर्ण है।',
      keyVocabulary: [
        { word: 'Excessive', hindi: 'अत्यधिक', definition: 'More than is necessary, normal, or desirable.' },
        { word: 'Verify', hindi: 'जाँच करना / प्रमाणित करना', definition: 'Make sure or demonstrate that something is true or accurate.' },
        { word: 'Responsibly', hindi: 'जिम्मेदारी से', definition: 'In a sensible and trustworthy manner.' },
      ],
      questions: [
        {
          id: 201,
          question: "What is the writer's main argument?",
          options: [
            { key: 'A', text: 'Social media should be banned.' },
            { key: 'B', text: 'Students should use social media responsibly.' },
            { key: 'C', text: 'Students should stop studying.' },
            { key: 'D', text: 'Social media is only for entertainment.' },
          ],
          correctKey: 'B',
          explanation: 'The writer argues that avoiding social media completely is not necessary, but students must use it responsibly and verify information.',
        },
        {
          id: 202,
          question: 'Which benefit of social media is mentioned?',
          options: [
            { key: 'A', text: 'It removes the need for teachers.' },
            { key: 'B', text: 'It guarantees good marks.' },
            { key: 'C', text: 'It provides educational information.' },
            { key: 'D', text: 'It makes every student successful.' },
          ],
          correctKey: 'C',
          explanation: 'The passage notes: "Educational videos and online discussions can support classroom learning."',
        },
        {
          id: 203,
          question: 'What problem can excessive social media use create?',
          options: [
            { key: 'A', text: 'Better concentration.' },
            { key: 'B', text: 'More physical exercise.' },
            { key: 'C', text: 'Less time for studies.' },
            { key: 'D', text: 'Improved sleep.' },
          ],
          correctKey: 'C',
          explanation: 'Spending hours on short videos leaves students with less time for studying and assignments.',
        },
        {
          id: 204,
          question: 'Which statement best represents critical thinking?',
          options: [
            { key: 'A', text: 'Believe every online post.' },
            { key: 'B', text: 'Share every message immediately.' },
            { key: 'C', text: 'Check information before trusting it.' },
            { key: 'D', text: 'Avoid all educational videos.' },
          ],
          correctKey: 'C',
          explanation: 'Critical readers always verify sources and validate claims before accepting them as true.',
        },
        {
          id: 205,
          question: 'Is the writer completely against social media?',
          options: [
            { key: 'A', text: 'Yes, social media should be banned.' },
            { key: 'B', text: 'No, the writer supports responsible use.' },
            { key: 'C', text: 'Yes, because it has no benefits.' },
            { key: 'D', text: 'The writer does not discuss social media.' },
          ],
          correctKey: 'B',
          explanation: 'The author advocates a balanced stance: moderate usage and information verification rather than a total ban.',
        },
      ],
    },

    // PASSAGE 3: HARD LEVEL
    {
      id: 'passage_hard',
      level: 'Hard',
      levelHindi: 'कठिन स्तर',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
      topicEnglish: 'Artificial Intelligence in Education',
      topicHindi: 'शिक्षा में आर्टिफिशियल इंटेलिजेंस',
      suggestedTime: '8–10 minutes',
      wordCount: 198,
      englishPassage:
        'Artificial Intelligence (AI) is changing the way students learn. AI-based tools can explain difficult concepts, provide personalised practice, and give immediate feedback. These features may help students learn at their own pace. However, the growing use of AI also raises important questions. If students depend too much on AI-generated answers, they may stop developing their own problem-solving abilities. Furthermore, AI systems can sometimes provide incorrect or misleading information. This means students must not accept every answer without checking it.\n\nSome people believe AI will eventually replace teachers. However, this view ignores the human side of education. Teachers do more than provide information; they motivate students, understand their difficulties, and develop communication and social skills. AI can support teachers, but it cannot automatically replace every responsibility they perform. The most effective approach may be to combine AI tools with human guidance. Students should use AI as a learning assistant rather than a substitute for their own thinking.',
      hindiTranslation:
        'आर्टिफिशियल इंटेलिजेंस (AI) विद्यार्थियों के सीखने के तरीके को बदल रहा है। AI आधारित उपकरण कठिन विषयों को समझा सकते हैं, व्यक्तिगत अभ्यास प्रदान कर सकते हैं और तुरंत प्रतिक्रिया दे सकते हैं। ये सुविधाएँ विद्यार्थियों को अपनी गति से सीखने में मदद कर सकती हैं। हालाँकि, AI के बढ़ते उपयोग से कुछ महत्वपूर्ण सवाल भी पैदा होते हैं। यदि विद्यार्थी AI द्वारा बनाए गए उत्तरों पर बहुत अधिक निर्भर हो जाते हैं, तो वे अपनी समस्या हल करने की क्षमता विकसित करना बंद कर सकते हैं। इसके अलावा, AI सिस्टम कभी-कभी गलत या भ्रामक जानकारी भी दे सकते हैं। इसका अर्थ है कि विद्यार्थियों को हर उत्तर की जाँच किए बिना उस पर विश्वास नहीं करना चाहिए।\n\nकुछ लोगों का मानना है कि भविष्य में AI शिक्षकों की जगह ले लेगा। हालाँकि, यह विचार शिक्षा के मानवीय पहलू को नजरअंदाज करता है। शिक्षक केवल जानकारी नहीं देते; वे विद्यार्थियों को प्रेरित करते हैं, उनकी कठिनाइयों को समझते हैं और बातचीत तथा सामाजिक कौशल विकसित करने में मदद करते हैं। AI शिक्षकों की सहायता कर सकता है, लेकिन वह अपने आप उनकी हर जिम्मेदारी नहीं निभा सकता। सबसे प्रभावी तरीका AI उपकरणों को मानवीय मार्गदर्शन के साथ उपयोग करना हो सकता है। विद्यार्थियों को AI का उपयोग सीखने में सहायता के रूप में करना चाहिए, न कि अपनी सोच का विकल्प बनाना चाहिए।',
      keyVocabulary: [
        { word: 'Personalised', hindi: 'व्यक्तिगत / अनुकूलित', definition: 'Designed or produced to meet individual requirements.' },
        { word: 'Substitute', hindi: 'विकल्प / स्थानापन्न', definition: 'A person or thing acting or serving in place of another.' },
        { word: 'Misleading', hindi: 'भ्रामक', definition: 'Giving the wrong impression or deceptive information.' },
      ],
      questions: [
        {
          id: 301,
          question: 'What is the central argument of the passage?',
          options: [
            { key: 'A', text: 'AI should completely replace teachers.' },
            { key: 'B', text: 'AI should not be used in education.' },
            { key: 'C', text: 'AI should support learning along with human guidance.' },
            { key: 'D', text: 'Students should depend entirely on technology.' },
          ],
          correctKey: 'C',
          explanation: 'The passage synthesizes that the most effective approach combines AI educational tools with human mentorship.',
        },
        {
          id: 302,
          question: 'What can happen if students depend too much on AI?',
          options: [
            { key: 'A', text: 'They may improve every skill automatically.' },
            { key: 'B', text: 'Their independent problem-solving skills may weaken.' },
            { key: 'C', text: 'They will never make mistakes.' },
            { key: 'D', text: 'They will no longer need education.' },
          ],
          correctKey: 'B',
          explanation: 'The author cautions that over-reliance stops students from developing their own problem-solving abilities.',
        },
        {
          id: 303,
          question: 'Why does the writer question the idea that AI will replace teachers?',
          options: [
            { key: 'A', text: 'AI tools are always expensive.' },
            { key: 'B', text: 'Teachers only provide information.' },
            { key: 'C', text: 'Teachers also provide motivation and human understanding.' },
            { key: 'D', text: 'Students do not like technology.' },
          ],
          correctKey: 'C',
          explanation: 'Teachers provide emotional motivation, empathy for learning hurdles, and social development that algorithms cannot replicate.',
        },
        {
          id: 304,
          question: 'Which assumption is challenged by the passage?',
          options: [
            { key: 'A', text: 'AI can provide immediate feedback.' },
            { key: 'B', text: 'AI can sometimes give incorrect answers.' },
            { key: 'C', text: 'AI can perform every responsibility of a teacher.' },
            { key: 'D', text: 'AI can help students practise.' },
          ],
          correctKey: 'C',
          explanation: 'The assumption that AI can replace human teachers ignores interpersonal and motivational responsibilities.',
        },
        {
          id: 305,
          question: 'What does the writer suggest students should do?',
          options: [
            { key: 'A', text: 'Copy AI answers without checking.' },
            { key: 'B', text: 'Stop using AI completely.' },
            { key: 'C', text: 'Use AI as an assistant and think independently.' },
            { key: 'D', text: 'Allow AI to make all decisions.' },
          ],
          correctKey: 'C',
          explanation: 'The text recommends: "Students should use AI as a learning assistant rather than a substitute for their own thinking."',
        },
        {
          id: 306,
          question: 'Which is the strongest example of critical reading?',
          options: [
            { key: 'A', text: 'Accepting an AI answer because it sounds professional.' },
            { key: 'B', text: 'Checking an AI answer against reliable sources.' },
            { key: 'C', text: 'Copying an answer without understanding it.' },
            { key: 'D', text: 'Assuming AI is always correct.' },
          ],
          correctKey: 'B',
          explanation: 'Verifying computer-generated claims against authoritative reference material exemplifies critical reading.',
        },
        {
          id: 307,
          question: "What is the writer's attitude towards AI?",
          options: [
            { key: 'A', text: 'Completely negative.' },
            { key: 'B', text: 'Completely positive.' },
            { key: 'C', text: 'Balanced and cautious.' },
            { key: 'D', text: 'Uninterested.' },
          ],
          correctKey: 'C',
          explanation: 'The writer values AI\'s speed and personalization while highlighting factual inaccuracies and cognitive dependence.',
        },
      ],
    },
  ] as CriticalReadingPassage[],

  // ── SECTION 7: MASTER ANSWER KEY SUMMARY ──
  answerKeySummary: [
    { level: 'Easy', answers: '1-B, 2-C, 3-A, 4-B, 5-B' },
    { level: 'Medium', answers: '1-B, 2-C, 3-C, 4-C, 5-B' },
    { level: 'Hard', answers: '1-C, 2-B, 3-C, 4-C, 5-C, 6-B, 7-C' },
  ],

  // ── SECTION 8: CLASSROOM ACTIVITY (THINK, QUESTION AND EXPLAIN) ──
  classroomActivity: {
    title: 'Classroom Activity: Think, Question and Explain',
    titleHindi: 'कक्षा गतिविधि: सोचें, सवाल पूछें और समझाएँ',
    instructionEnglish: 'Read a short article or news report and answer these 8 analytical questions.',
    instructionHindi: 'एक छोटा लेख या समाचार पढ़ें और नीचे दिए गए 8 प्रश्नों के उत्तर दें।',
    prompts: [
      { id: 1, promptEnglish: '1. What is the topic of the article?', promptHindi: 'लेख का विषय क्या है?' },
      { id: 2, promptEnglish: '2. What is the main message?', promptHindi: 'मुख्य संदेश क्या है?' },
      { id: 3, promptEnglish: '3. What facts are provided?', promptHindi: 'कौन-से तथ्य दिए गए हैं?' },
      { id: 4, promptEnglish: "4. What are the writer's opinions?", promptHindi: 'लेखक की क्या राय है?' },
      { id: 5, promptEnglish: '5. Is the information trustworthy?', promptHindi: 'क्या जानकारी विश्वसनीय है?' },
      { id: 6, promptEnglish: '6. What information is missing?', promptHindi: 'कौन-सी जानकारी छूटी हुई है?' },
      { id: 7, promptEnglish: '7. Do you agree with the writer? Give a reason.', promptHindi: 'क्या आप लेखक से सहमत हैं? कारण बताइए।' },
      { id: 8, promptEnglish: '8. What is your final conclusion?', promptHindi: 'आपका अंतिम निष्कर्ष क्या है?' },
    ],
  },
};

