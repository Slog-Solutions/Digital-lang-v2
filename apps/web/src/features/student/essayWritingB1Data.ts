export interface EssayRule {
  id: number;
  ruleEnglish: string;
  ruleHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface LinkingPhrase {
  phrase: string;
  hindiMeaning: string;
  usageCategory: 'beginning' | 'addition' | 'contrast' | 'cause_effect' | 'opinion' | 'conclusion';
}

export interface ModelEssay {
  id: string;
  titleEnglish: string;
  titleHindi: string;
  level: 'Easy Level / आसान स्तर' | 'Medium Level / मध्यम स्तर' | 'Advanced Level / उन्नत स्तर';
  wordCount: number;
  introductionEnglish: string;
  introductionHindi: string;
  bodyEnglish: string;
  bodyHindi: string;
  conclusionEnglish: string;
  conclusionHindi: string;
}

export interface CommonMistake {
  id: number;
  incorrect: string;
  correct: string;
  hindiMeaning: string;
  explanation: string;
}

export interface PracticeTaskTier {
  tierName: string;
  tierHindi: string;
  wordCountRange: string;
  topics: {
    id: number;
    titleEnglish: string;
    titleHindi: string;
  }[];
}

export interface EssayEvaluationResult {
  totalScore: number; // max 30
  percentage: number;
  grade: 'Outstanding (A+)' | 'Proficient (A)' | 'Good Effort (B)' | 'Needs Development (C)';
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  targetMet: boolean;
  scores: {
    wordCountScore: number; // max 6
    structureScore: number; // max 8
    vocabularyScore: number; // max 8
    grammarScore: number; // max 8
  };
  strengths: string[];
  suggestions: string[];
  detectedLinkingWords: string[];
}

export const ESSAY_WRITING_B1_DATA = {
  unitId: 'b1_u06_essay_writing',
  title: 'Essay Writing',
  hindiTitle: 'निबंध लेखन कौशल',
  level: 'Level B1 Intermediate',
  subtitle: 'Master structured essay compositions, 3-part layout (Introduction, Body, Conclusion), linking transitional devices, grammar accuracy, and complete real-time 30-mark assessments.',

  video: {
    title: 'Essay Writing Masterclass',
    description: 'Learn how to plan outlines, write compelling introductions, develop reasoned body paragraphs with examples, and craft impactful conclusions in English essays.',
    filename: 'Essay Writing final.mp4',
    primarySrc: '/videos/Essay Writing final.mp4',
    secondarySrc: '/videos/essay_writing_final.mp4',
    fallbackSrc: '/data/video/Essay Writing final.mp4',
  },

  // ── SECTION 1: WHAT IS ESSAY WRITING? ──
  definition: {
    titleEnglish: 'What is Essay Writing?',
    titleHindi: 'निबंध लेखन क्या है?',
    explanationEnglish:
      'Essay writing is the process of expressing your thoughts, ideas, opinions, and knowledge about a particular topic in a well-organised way. An essay is a collection of related sentences and paragraphs that explain a topic clearly.',
    explanationHindi:
      'निबंध लेखन का अर्थ है किसी विशेष विषय पर अपने विचारों, भावनाओं, राय और ज्ञान को व्यवस्थित तरीके से लिखना। निबंध संबंधित वाक्यों और अनुच्छेदों का समूह होता है, जिसमें किसी विषय को स्पष्ट रूप से समझाया जाता है।',
    example: {
      topicEnglish: 'My School',
      topicHindi: 'मेरा विद्यालय',
      sentences: [
        { en: 'My school is very beautiful.', hi: 'मेरा विद्यालय बहुत सुंदर है।' },
        { en: 'It has many classrooms.', hi: 'इसमें कई कक्षाएँ हैं।' },
        { en: 'My teachers are helpful and friendly.', hi: 'मेरे शिक्षक मददगार और मिलनसार हैं।' },
        { en: 'I enjoy studying at my school.', hi: 'मुझे अपने विद्यालय में पढ़ना अच्छा लगता है।' },
      ],
      closingNoteEnglish: 'These sentences can be organised into a complete essay.',
      closingNoteHindi: 'इन वाक्यों को व्यवस्थित करके एक पूरा निबंध बनाया जा सकता है।',
    },
  },

  // ── SECTION 2: STRUCTURE OF AN ESSAY ──
  structure: {
    titleEnglish: 'Structure of an Essay',
    titleHindi: 'निबंध की संरचना',
    overviewEnglish: 'A good essay generally has three main parts.',
    overviewHindi: 'एक अच्छे निबंध के सामान्यतः तीन मुख्य भाग होते हैं।',
    parts: [
      {
        partNumber: 1,
        nameEnglish: 'Introduction',
        nameHindi: 'परिचय',
        summaryEnglish: 'Introduce the topic and tell the reader what the essay is about.',
        summaryHindi: 'विषय का परिचय दें और बताएँ कि निबंध किस बारे में है।',
        explanationEnglish:
          'The introduction is the first paragraph of an essay. It introduces the topic and gives the reader a basic idea about it.',
        explanationHindi:
          'परिचय निबंध का पहला अनुच्छेद होता है। इसमें विषय का परिचय दिया जाता है और पाठक को उसके बारे में सामान्य जानकारी मिलती है।',
        sampleTopic: 'Importance of Education (शिक्षा का महत्व)',
        sampleTextEnglish:
          'Education is one of the most important parts of human life. It helps people gain knowledge, develop skills, and become responsible citizens.',
        sampleTextHindi:
          'शिक्षा मानव जीवन के सबसे महत्वपूर्ण हिस्सों में से एक है। यह लोगों को ज्ञान प्राप्त करने, कौशल विकसित करने और जिम्मेदार नागरिक बनने में मदद करती है।',
      },
      {
        partNumber: 2,
        nameEnglish: 'Body Paragraphs',
        nameHindi: 'मुख्य भाग',
        summaryEnglish: 'Explain the topic using facts, ideas, examples, and details.',
        summaryHindi: 'तथ्यों, विचारों, उदाहरणों और विवरणों की मदद से विषय को समझाएँ।',
        explanationEnglish:
          'The body is the main part of an essay. It explains the topic in detail. You can include reasons, benefits, disadvantages, examples, and personal experiences.',
        explanationHindi:
          'मुख्य भाग निबंध का सबसे महत्वपूर्ण हिस्सा होता है। इसमें विषय को विस्तार से समझाया जाता है। इसमें कारण, लाभ, नुकसान, उदाहरण और व्यक्तिगत अनुभव शामिल किए जा सकते हैं।',
        sampleTopic: 'Importance of Education (शिक्षा का महत्व)',
        sampleTextEnglish:
          'Education helps people find better career opportunities. It improves communication and problem-solving skills. Educated people can make better decisions and contribute to society.',
        sampleTextHindi:
          'शिक्षा लोगों को बेहतर करियर के अवसर प्राप्त करने में मदद करती है। यह बातचीत और समस्या-समाधान के कौशल को बेहतर बनाती है। शिक्षित लोग बेहतर निर्णय ले सकते हैं और समाज के विकास में योगदान दे सकते हैं।',
      },
      {
        partNumber: 3,
        nameEnglish: 'Conclusion',
        nameHindi: 'निष्कर्ष',
        summaryEnglish: 'Summarise the main points and end the essay properly.',
        summaryHindi: 'मुख्य बातों का सार लिखें और निबंध को उचित तरीके से समाप्त करें।',
        explanationEnglish:
          'The conclusion is the final paragraph. It summarises the main idea and gives the essay a meaningful ending.',
        explanationHindi:
          'निष्कर्ष निबंध का अंतिम अनुच्छेद होता है। इसमें मुख्य विचारों का सार दिया जाता है और निबंध को एक अच्छे अंत के साथ समाप्त किया जाता है।',
        sampleTopic: 'Importance of Education (शिक्षा का महत्व)',
        sampleTextEnglish:
          'In conclusion, education is essential for personal and social development. Everyone should get an opportunity to receive a good education.',
        sampleTextHindi:
          'अंत में, व्यक्तिगत और सामाजिक विकास के लिए शिक्षा आवश्यक है। प्रत्येक व्यक्ति को अच्छी शिक्षा प्राप्त करने का अवसर मिलना चाहिए।',
      },
    ],
  },

  // ── SECTION 3: 10 IMPORTANT RULES OF ESSAY WRITING ──
  rules: [
    {
      id: 1,
      ruleEnglish: 'Understand the topic',
      ruleHindi: 'विषय समझें',
      explanationEnglish: 'Understand what the topic is asking.',
      explanationHindi: 'समझें कि विषय में क्या पूछा गया है।',
    },
    {
      id: 2,
      ruleEnglish: 'Make an outline',
      ruleHindi: 'रूपरेखा बनाएँ',
      explanationEnglish: 'Plan your introduction, body, and conclusion.',
      explanationHindi: 'परिचय, मुख्य भाग और निष्कर्ष की योजना बनाएँ।',
    },
    {
      id: 3,
      ruleEnglish: 'Use simple English',
      ruleHindi: 'सरल अंग्रेज़ी लिखें',
      explanationEnglish: 'Prefer clear and easy sentences.',
      explanationHindi: 'स्पष्ट और आसान वाक्यों का प्रयोग करें।',
    },
    {
      id: 4,
      ruleEnglish: 'Use paragraphs',
      ruleHindi: 'अनुच्छेद बनाएँ',
      explanationEnglish: 'Write different ideas in separate paragraphs.',
      explanationHindi: 'अलग-अलग विचारों को अलग अनुच्छेदों में लिखें।',
    },
    {
      id: 5,
      ruleEnglish: 'Follow grammar rules',
      ruleHindi: 'व्याकरण के नियम अपनाएँ',
      explanationEnglish: 'Use correct tense, articles, and prepositions.',
      explanationHindi: 'सही काल, आर्टिकल और प्रीपोजिशन का प्रयोग करें।',
    },
    {
      id: 6,
      ruleEnglish: 'Avoid repetition',
      ruleHindi: 'दोहराव से बचें',
      explanationEnglish: 'Do not repeat the same idea unnecessarily.',
      explanationHindi: 'एक ही विचार को बार-बार न लिखें।',
    },
    {
      id: 7,
      ruleEnglish: 'Use linking words',
      ruleHindi: 'जोड़ने वाले शब्द प्रयोग करें',
      explanationEnglish: 'Connect sentences naturally.',
      explanationHindi: 'वाक्यों को स्वाभाविक रूप से जोड़ें।',
    },
    {
      id: 8,
      ruleEnglish: 'Check spelling',
      ruleHindi: 'वर्तनी जाँचें',
      explanationEnglish: 'Correct spelling and punctuation mistakes.',
      explanationHindi: 'वर्तनी और विराम चिह्नों की गलतियाँ सुधारें।',
    },
    {
      id: 9,
      ruleEnglish: 'Stay on topic',
      ruleHindi: 'विषय पर बने रहें',
      explanationEnglish: 'Do not write unrelated information.',
      explanationHindi: 'विषय से असंबंधित जानकारी न लिखें।',
    },
    {
      id: 10,
      ruleEnglish: 'Write a conclusion',
      ruleHindi: 'निष्कर्ष लिखें',
      explanationEnglish: 'Always finish with a meaningful ending.',
      explanationHindi: 'हमेशा एक अर्थपूर्ण निष्कर्ष लिखें।',
    },
  ] as EssayRule[],

  // ── SECTION 4: USEFUL WORDS & PHRASES ──
  linkingPhrases: [
    { phrase: 'First of all', hindiMeaning: 'सबसे पहले', usageCategory: 'beginning' },
    { phrase: 'To begin with', hindiMeaning: 'शुरुआत करने के लिए', usageCategory: 'beginning' },
    { phrase: 'In addition', hindiMeaning: 'इसके अलावा', usageCategory: 'addition' },
    { phrase: 'Moreover', hindiMeaning: 'इसके अतिरिक्त', usageCategory: 'addition' },
    { phrase: 'Furthermore', hindiMeaning: 'इसके अलावा', usageCategory: 'addition' },
    { phrase: 'For example', hindiMeaning: 'उदाहरण के लिए', usageCategory: 'addition' },
    { phrase: 'For instance', hindiMeaning: 'उदाहरण के तौर पर', usageCategory: 'addition' },
    { phrase: 'However', hindiMeaning: 'हालाँकि', usageCategory: 'contrast' },
    { phrase: 'On the other hand', hindiMeaning: 'दूसरी ओर', usageCategory: 'contrast' },
    { phrase: 'Because of this', hindiMeaning: 'इस कारण से', usageCategory: 'cause_effect' },
    { phrase: 'As a result', hindiMeaning: 'परिणामस्वरूप', usageCategory: 'cause_effect' },
    { phrase: 'Therefore', hindiMeaning: 'इसलिए', usageCategory: 'cause_effect' },
    { phrase: 'In my opinion', hindiMeaning: 'मेरी राय में', usageCategory: 'opinion' },
    { phrase: 'I believe that', hindiMeaning: 'मेरा मानना है कि', usageCategory: 'opinion' },
    { phrase: 'Finally', hindiMeaning: 'अंत में', usageCategory: 'conclusion' },
    { phrase: 'In conclusion', hindiMeaning: 'निष्कर्ष के रूप में', usageCategory: 'conclusion' },
    { phrase: 'To sum up', hindiMeaning: 'संक्षेप में', usageCategory: 'conclusion' },
  ] as LinkingPhrase[],

  linkingWordsExample: {
    withoutLinking: {
      sentencesEnglish: [
        'Exercise is good for health.',
        'Exercise makes us active.',
        'Exercise reduces stress.',
      ],
      sentencesHindi: [
        'व्यायाम स्वास्थ्य के लिए अच्छा है।',
        'व्यायाम हमें सक्रिय बनाता है।',
        'व्यायाम तनाव कम करता है।',
      ],
    },
    withLinking: {
      english:
        'Exercise is good for health. Moreover, it makes us active. As a result, it can help reduce stress.',
      hindi:
        'व्यायाम स्वास्थ्य के लिए अच्छा है। इसके अलावा, यह हमें सक्रिय बनाता है। परिणामस्वरूप, यह तनाव कम करने में मदद कर सकता है।',
    },
  },

  // ── SECTION 5: COMPLETE MODEL ESSAYS ──
  modelEssays: [
    {
      id: 'daily_routine',
      titleEnglish: 'My Daily Routine',
      titleHindi: 'मेरी दैनिक दिनचर्या',
      level: 'Easy Level / आसान स्तर',
      wordCount: 110,
      introductionEnglish:
        'A daily routine is an important part of a disciplined life. It helps us manage our time and complete our daily activities.',
      introductionHindi:
        'दैनिक दिनचर्या अनुशासित जीवन का एक महत्वपूर्ण हिस्सा है। यह हमें अपना समय व्यवस्थित करने और रोज़मर्रा के काम पूरे करने में मदद करती है।',
      bodyEnglish:
        'I wake up early in the morning at 6 AM. First, I brush my teeth and take a bath. After that, I have breakfast and get ready for my college. I attend my classes and learn new things. I return home in the afternoon and take some rest. In the evening, I complete my homework and practise English. I also spend some time with my family.',
      bodyHindi:
        'मैं सुबह 6 बजे जल्दी उठता हूँ। सबसे पहले, मैं अपने दाँत साफ करता हूँ और नहाता हूँ। उसके बाद, मैं नाश्ता करता हूँ और कॉलेज के लिए तैयार होता हूँ। मैं अपनी कक्षाओं में शामिल होता हूँ और नई चीजें सीखता हूँ। मैं दोपहर में घर लौटता हूँ और कुछ देर आराम करता हूँ। शाम को मैं अपना गृहकार्य पूरा करता हूँ और अंग्रेज़ी का अभ्यास करता हूँ। मैं अपने परिवार के साथ भी कुछ समय बिताता हूँ।',
      conclusionEnglish:
        'I believe that following a daily routine makes life organised and productive. Everyone should develop good daily habits.',
      conclusionHindi:
        'मेरा मानना है कि दैनिक दिनचर्या का पालन करने से जीवन व्यवस्थित और अधिक उत्पादक बनता है। सभी को अच्छी दैनिक आदतें विकसित करनी चाहिए।',
    },
    {
      id: 'technology',
      titleEnglish: 'Importance of Technology',
      titleHindi: 'तकनीक का महत्व',
      level: 'Medium Level / मध्यम स्तर',
      wordCount: 165,
      introductionEnglish:
        'Technology has become an essential part of modern life. It has changed the way people communicate, work, study, and solve problems. Today, technology is used in almost every field.',
      introductionHindi:
        'तकनीक आधुनिक जीवन का एक आवश्यक हिस्सा बन गई है। इसने लोगों के बातचीत करने, काम करने, पढ़ाई करने और समस्याओं को हल करने के तरीकों को बदल दिया है। आज लगभग हर क्षेत्र में तकनीक का उपयोग किया जाता है।',
      bodyEnglish:
        'One of the biggest advantages of technology is easy access to information. Students can attend online classes, read digital books, and learn new skills through the internet. Technology has also improved healthcare, transportation, banking, and business operations.\n\nHowever, excessive use of technology can create problems. Spending too much time on mobile phones may affect physical health, sleep, and concentration. Cybercrime and online fraud are also growing concerns. Therefore, people should use technology carefully and responsibly.',
      bodyHindi:
        'तकनीक का सबसे बड़ा लाभ जानकारी तक आसानी से पहुँचना है। विद्यार्थी ऑनलाइन कक्षाओं में भाग ले सकते हैं, डिजिटल किताबें पढ़ सकते हैं और इंटरनेट के माध्यम से नए कौशल सीख सकते हैं। तकनीक ने स्वास्थ्य सेवा, परिवहन, बैंकिंग और व्यावसायिक कार्यों में भी सुधार किया है।\n\nहालाँकि, तकनीक का अत्यधिक उपयोग समस्याएँ पैदा कर सकता है। मोबाइल फोन पर बहुत अधिक समय बिताने से शारीरिक स्वास्थ्य, नींद और एकाग्रता प्रभावित हो सकती है। साइबर अपराध और ऑनलाइन धोखाधड़ी भी बढ़ती हुई चिंताएँ हैं। इसलिए लोगों को तकनीक का उपयोग सावधानी और जिम्मेदारी से करना चाहिए।',
      conclusionEnglish:
        'In conclusion, technology has made human life easier and more convenient. However, we should maintain a balance and use it for positive purposes.',
      conclusionHindi:
        'अंत में, तकनीक ने मानव जीवन को आसान और सुविधाजनक बना दिया है। हालाँकि, हमें संतुलन बनाए रखना चाहिए और इसका उपयोग सकारात्मक उद्देश्यों के लिए करना चाहिए।',
    },
    {
      id: 'pollution',
      titleEnglish: 'Environmental Pollution',
      titleHindi: 'पर्यावरण प्रदूषण',
      level: 'Medium Level / मध्यम स्तर',
      wordCount: 172,
      introductionEnglish:
        'Environmental pollution is one of the major problems facing the world today. It occurs when harmful substances enter the air, water, and soil. Pollution affects humans, animals, plants, and the natural environment.',
      introductionHindi:
        'पर्यावरण प्रदूषण आज दुनिया के सामने मौजूद प्रमुख समस्याओं में से एक है। यह तब होता है जब हानिकारक पदार्थ हवा, पानी और मिट्टी में मिल जाते हैं। प्रदूषण मनुष्यों, जानवरों, पौधों और प्राकृतिक वातावरण को प्रभावित करता है।',
      bodyEnglish:
        'Air pollution is mainly caused by vehicles, factories, and the burning of fossil fuels. Water pollution occurs when waste and chemicals enter rivers, lakes, and oceans. Plastic waste also creates serious environmental problems because it takes a long time to decompose.\n\nPollution can cause respiratory diseases, contaminate drinking water, and damage ecosystems. To reduce pollution, people should use public transportation, avoid single-use plastics, plant trees, and dispose of waste properly. Governments and industries must also follow environmental regulations.',
      bodyHindi:
        'वायु प्रदूषण मुख्य रूप से वाहनों, कारखानों और जीवाश्म ईंधन जलाने के कारण होता है। जल प्रदूषण तब होता है जब कचरा और रसायन नदियों, झीलों और महासागरों में मिल जाते हैं। प्लास्टिक कचरा भी पर्यावरण की गंभीर समस्या पैदा करता है क्योंकि इसे नष्ट होने में बहुत अधिक समय लगता है।\n\nप्रदूषण से साँस संबंधी बीमारियाँ हो सकती हैं, पीने का पानी दूषित हो सकता है और प्राकृतिक पारिस्थितिकी तंत्र को नुकसान पहुँच सकता है। प्रदूषण कम करने के लिए लोगों को सार्वजनिक परिवहन का उपयोग करना चाहिए, एक बार इस्तेमाल होने वाले प्लास्टिक से बचना चाहिए, पेड़ लगाने चाहिए और कचरे का सही निपटान करना चाहिए। सरकारों और उद्योगों को भी पर्यावरण संबंधी नियमों का पालन करना चाहिए।',
      conclusionEnglish:
        'Protecting the environment is everyone\'s responsibility. Small actions taken by individuals can make a significant difference. We should work together to create a cleaner and healthier planet.',
      conclusionHindi:
        'पर्यावरण की रक्षा करना सभी की जिम्मेदारी है। व्यक्तियों द्वारा उठाए गए छोटे कदम भी बड़ा बदलाव ला सकते हैं। हमें एक स्वच्छ और स्वस्थ पृथ्वी बनाने के लिए मिलकर काम करना चाहिए।',
    },
  ] as ModelEssay[],

  // ── SECTION 6: COMMON ESSAY WRITING MISTAKES ──
  commonMistakes: [
    {
      id: 1,
      incorrect: 'He go to school.',
      correct: 'He goes to school.',
      hindiMeaning: 'वह स्कूल जाता है।',
      explanation: 'Singular subjects (he/she/it) take singular verbs with -s/-es in Simple Present.',
    },
    {
      id: 2,
      incorrect: 'Education are important.',
      correct: 'Education is important.',
      hindiMeaning: 'शिक्षा महत्वपूर्ण है।',
      explanation: 'Uncountable nouns like "education" take singular verbs (is, was, has).',
    },
    {
      id: 3,
      incorrect: 'I am agree.',
      correct: 'I agree.',
      hindiMeaning: 'मैं सहमत हूँ।',
      explanation: '"Agree" is already an active verb. Do not add auxiliary "am".',
    },
    {
      id: 4,
      incorrect: 'People is happy.',
      correct: 'People are happy.',
      hindiMeaning: 'लोग खुश हैं।',
      explanation: '"People" is a plural collective noun requiring the plural verb "are".',
    },
    {
      id: 5,
      incorrect: 'Technology have benefits.',
      correct: 'Technology has benefits.',
      hindiMeaning: 'तकनीक के लाभ हैं।',
      explanation: '"Technology" is singular; use "has" instead of "have".',
    },
    {
      id: 6,
      incorrect: 'We should helps others.',
      correct: 'We should help others.',
      hindiMeaning: 'हमें दूसरों की मदद करनी चाहिए।',
      explanation: 'Modal verbs (should, must, can, will) are always followed by the base verb form without -s.',
    },
    {
      id: 7,
      incorrect: 'Pollution are dangerous.',
      correct: 'Pollution is dangerous.',
      hindiMeaning: 'प्रदूषण खतरनाक है।',
      explanation: '"Pollution" is an abstract uncountable noun that takes a singular verb.',
    },
    {
      id: 8,
      incorrect: 'I did not went there.',
      correct: 'I did not go there.',
      hindiMeaning: 'मैं वहाँ नहीं गया।',
      explanation: 'After "did not", always use the first (base) form of the verb: "go", not "went".',
    },
  ] as CommonMistake[],

  reminders: [
    'Use capital letters at the beginning of sentences. (वाक्य की शुरुआत बड़े अक्षर से करें।)',
    'Use a full stop (.) at the end of a statement. (सामान्य वाक्य के अंत में पूर्ण विराम लगाएँ।)',
    'Use the correct tense consistently. (सही काल का प्रयोग करें।)',
    'Avoid very long and confusing sentences. (बहुत लंबे और उलझे हुए वाक्यों से बचें।)',
  ],

  // ── SECTION 7: PRACTICE TASKS ──
  practiceTiers: [
    {
      tierName: 'Task 1: Easy Level / आसान स्तर',
      tierHindi: 'आसान स्तर',
      wordCountRange: '100–120 Words / शब्द',
      topics: [
        { id: 1, titleEnglish: 'My Best Friend', titleHindi: 'मेरा सबसे अच्छा मित्र' },
        { id: 2, titleEnglish: 'My Favourite Teacher', titleHindi: 'मेरे प्रिय शिक्षक' },
        { id: 3, titleEnglish: 'My School or College', titleHindi: 'मेरा स्कूल या कॉलेज' },
        { id: 4, titleEnglish: 'My Daily Routine', titleHindi: 'मेरी दैनिक दिनचर्या' },
        { id: 5, titleEnglish: 'My Favourite Festival', titleHindi: 'मेरा पसंदीदा त्योहार' },
      ],
    },
    {
      tierName: 'Task 2: Medium Level / मध्यम स्तर',
      tierHindi: 'मध्यम स्तर',
      wordCountRange: '150–180 Words / शब्द',
      topics: [
        { id: 1, titleEnglish: 'Importance of Education', titleHindi: 'शिक्षा का महत्व' },
        { id: 2, titleEnglish: 'Importance of Time Management', titleHindi: 'समय प्रबंधन का महत्व' },
        { id: 3, titleEnglish: 'Advantages and Disadvantages of Mobile Phones', titleHindi: 'मोबाइल फोन के लाभ और नुकसान' },
        { id: 4, titleEnglish: 'Importance of Physical Fitness', titleHindi: 'शारीरिक फिटनेस का महत्व' },
        { id: 5, titleEnglish: 'Social Media and Its Impact on Students', titleHindi: 'सोशल मीडिया और विद्यार्थियों पर इसका प्रभाव' },
      ],
    },
    {
      tierName: 'Task 3: Advanced Level / उन्नत स्तर',
      tierHindi: 'उन्नत स्तर',
      wordCountRange: '200–250 Words / शब्द',
      topics: [
        { id: 1, titleEnglish: 'Artificial Intelligence: Opportunities and Challenges', titleHindi: 'कृत्रिम बुद्धिमत्ता: अवसर और चुनौतियाँ' },
        { id: 2, titleEnglish: 'Unemployment Among Youth', titleHindi: 'युवाओं में बेरोजगारी' },
        { id: 3, titleEnglish: 'Digital India and Its Benefits', titleHindi: 'डिजिटल इंडिया और इसके लाभ' },
        { id: 4, titleEnglish: 'Climate Change and Global Warming', titleHindi: 'जलवायु परिवर्तन और वैश्विक तापमान वृद्धि' },
        { id: 5, titleEnglish: 'The Role of Technology in Modern Education', titleHindi: 'आधुनिक शिक्षा में तकनीक की भूमिका' },
      ],
    },
  ] as PracticeTaskTier[],

  // ── SECTION 8: ESSAY WRITING TEST SPECIFICATION ──
  testSpec: {
    titleEnglish: 'Essay Writing Test',
    titleHindi: 'निबंध लेखन परीक्षा',
    subtitleEnglish: 'Student Writing Assessment',
    subtitleHindi: 'विद्यार्थी निबंध लेखन मूल्यांकन',
    maxMarks: 30,
    timeLimitMinutes: 25,
    topicEnglish: 'Importance of Education',
    topicHindi: 'शिक्षा का महत्व',
    targetWordCountMin: 150,
    targetWordCountMax: 180,
    instructions: [
      'Write an essay in 150–180 words. (150–180 शब्दों में निबंध लिखें।)',
      'Include an introduction, body, and conclusion. (परिचय, मुख्य भाग और निष्कर्ष शामिल करें।)',
      'Use simple and grammatically correct English. (सरल और व्याकरण की दृष्टि से सही अंग्रेज़ी का प्रयोग करें।)',
      'Give at least two examples or benefits. (कम से कम दो उदाहरण या लाभ दें।)',
      'Do not copy the sample essay verbatim. (उदाहरण वाले निबंध की नकल न करें।)',
    ],
  },
};

// ── AI ESSAY EVALUATION ENGINE ──
export function evaluateEssaySubmission(text: string): EssayEvaluationResult {
  const trimmed = text.trim();
  const words = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  // Split into paragraphs (by newline or double newline)
  const rawParagraphs = trimmed.split(/\n+/).map((p) => p.trim()).filter((p) => p.length > 0);
  const paragraphCount = rawParagraphs.length;

  // Split into sentences
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  const sentenceCount = sentences.length;

  const lowerText = trimmed.toLowerCase();

  // ── 1. Word Count Score (Max 6 marks) ──
  // Target: 150–180 words
  let wordCountScore = 0;
  if (wordCount >= 150 && wordCount <= 180) {
    wordCountScore = 6;
  } else if ((wordCount >= 135 && wordCount < 150) || (wordCount > 180 && wordCount <= 195)) {
    wordCountScore = 5;
  } else if ((wordCount >= 115 && wordCount < 135) || (wordCount > 195 && wordCount <= 220)) {
    wordCountScore = 4;
  } else if ((wordCount >= 90 && wordCount < 115) || (wordCount > 220 && wordCount <= 250)) {
    wordCountScore = 3;
  } else if (wordCount >= 50 && wordCount < 90) {
    wordCountScore = 2;
  } else if (wordCount > 0) {
    wordCountScore = 1;
  }

  // ── 2. Structure Score (Max 8 marks) ──
  // Requirements: Introduction, Body, Conclusion (at least 3 paragraphs)
  let structureScore = 0;
  const hasIntro =
    lowerText.includes('education') &&
    (lowerText.includes('important') ||
      lowerText.includes('essential') ||
      lowerText.includes('fundamental') ||
      lowerText.includes('vital') ||
      lowerText.includes('human life') ||
      lowerText.includes('society'));

  const hasConclusion =
    lowerText.includes('in conclusion') ||
    lowerText.includes('to conclude') ||
    lowerText.includes('in summary') ||
    lowerText.includes('finally') ||
    lowerText.includes('to sum up') ||
    lowerText.includes('therefore') ||
    lowerText.includes('overall') ||
    lowerText.includes('in my opinion') ||
    lowerText.includes('i believe that');

  if (paragraphCount >= 3) {
    structureScore = 6;
    if (hasIntro && hasConclusion) structureScore += 2;
    else if (hasIntro || hasConclusion) structureScore += 1;
  } else if (paragraphCount === 2) {
    structureScore = 4;
    if (hasIntro || hasConclusion) structureScore += 1;
  } else if (paragraphCount === 1 && wordCount >= 100) {
    structureScore = 3;
  } else if (wordCount > 0) {
    structureScore = 1;
  }

  // ── 3. Vocabulary & Linking Words Score (Max 8 marks) ──
  const potentialLinkingWords = [
    'first of all',
    'to begin with',
    'in addition',
    'moreover',
    'furthermore',
    'for example',
    'for instance',
    'however',
    'on the other hand',
    'because of this',
    'as a result',
    'therefore',
    'in my opinion',
    'i believe that',
    'finally',
    'in conclusion',
    'to sum up',
    'also',
    'besides',
    'further',
    'similarly',
    'specifically',
  ];

  const detectedLinkingWords: string[] = [];
  potentialLinkingWords.forEach((lw) => {
    if (lowerText.includes(lw) && !detectedLinkingWords.includes(lw)) {
      detectedLinkingWords.push(lw);
    }
  });

  let vocabularyScore = 0;
  if (detectedLinkingWords.length >= 4) {
    vocabularyScore = 8;
  } else if (detectedLinkingWords.length === 3) {
    vocabularyScore = 6;
  } else if (detectedLinkingWords.length === 2) {
    vocabularyScore = 5;
  } else if (detectedLinkingWords.length === 1) {
    vocabularyScore = 3;
  } else if (wordCount >= 50) {
    vocabularyScore = 2;
  }

  // ── 4. Grammar & Mechanics Score (Max 8 marks) ──
  let grammarScore = 8;
  const commonErrors = [
    'he go ',
    'education are',
    'i am agree',
    'people is',
    'technology have',
    'should helps',
    'pollution are',
    'did not went',
  ];

  commonErrors.forEach((err) => {
    if (lowerText.includes(err)) grammarScore = Math.max(2, grammarScore - 1.5);
  });

  // Capitalization check
  let capitalizationViolations = 0;
  sentences.forEach((s) => {
    const firstChar = s.charAt(0);
    if (firstChar && firstChar === firstChar.toLowerCase() && firstChar !== firstChar.toUpperCase()) {
      capitalizationViolations++;
    }
  });

  if (capitalizationViolations > 2) grammarScore = Math.max(2, grammarScore - 1);

  if (sentenceCount < 4 && wordCount >= 80) {
    // Run-on sentences
    grammarScore = Math.max(2, grammarScore - 1.5);
  }

  if (wordCount < 50) {
    grammarScore = Math.min(grammarScore, 3);
  }

  // ── TOTAL SCORE & PERCENTAGE ──
  const totalScore = Math.min(30, Math.round(wordCountScore + structureScore + vocabularyScore + grammarScore));
  const percentage = Math.round((totalScore / 30) * 100);

  let grade: EssayEvaluationResult['grade'] = 'Needs Development (C)';
  if (percentage >= 85) grade = 'Outstanding (A+)';
  else if (percentage >= 70) grade = 'Proficient (A)';
  else if (percentage >= 50) grade = 'Good Effort (B)';

  // ── STRENGTHS & SUGGESTIONS ──
  const strengths: string[] = [];
  const suggestions: string[] = [];

  if (wordCount >= 150 && wordCount <= 180) {
    strengths.push('Ideal length achieved: Exactly within the targeted 150–180 words.');
  } else if (wordCount > 180) {
    suggestions.push(`Essay is slightly too long (${wordCount} words). Try editing down to 150–180 words.`);
  } else if (wordCount > 0 && wordCount < 150) {
    suggestions.push(`Essay is too short (${wordCount} words). Elaborate your body paragraphs to reach at least 150 words.`);
  }

  if (paragraphCount >= 3) {
    strengths.push('Excellent layout: Clearly divided into Introduction, Body, and Conclusion paragraphs.');
  } else {
    suggestions.push('Format your essay into 3 distinct paragraphs: Introduction, Body, and Conclusion.');
  }

  if (detectedLinkingWords.length >= 3) {
    strengths.push(`Effective transitions: Used ${detectedLinkingWords.length} linking phrases (${detectedLinkingWords.slice(0, 3).join(', ')}).`);
  } else {
    suggestions.push('Incorporate more transition phrases such as "Moreover", "Furthermore", "For example", or "In conclusion".');
  }

  if (grammarScore >= 7) {
    strengths.push('Clean grammatical syntax, sentence punctuation, and capitalization hygiene.');
  } else {
    suggestions.push('Carefully check subject-verb agreement (e.g. "education is", "people are") and start each sentence with a capital letter.');
  }

  if (strengths.length === 0) {
    strengths.push('Good attempt at tackling a vital topic in English.');
  }

  return {
    totalScore,
    percentage,
    grade,
    wordCount,
    sentenceCount,
    paragraphCount,
    targetMet: wordCount >= 150 && wordCount <= 180 && paragraphCount >= 3,
    scores: {
      wordCountScore,
      structureScore,
      vocabularyScore,
      grammarScore: Math.round(grammarScore),
    },
    strengths,
    suggestions,
    detectedLinkingWords,
  };
}

