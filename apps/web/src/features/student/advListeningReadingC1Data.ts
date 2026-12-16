// Level C1 Advanced - Advanced Listening and Reading Lesson Data
// Unit: c1_u03_adv_listening_reading

export interface SkillItem {
  id: number;
  skillEnglish: string;
  skillHindi: string;
  meaningEnglish: string;
  meaningHindi: string;
}

export interface ActivityItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  descEnglish: string;
  descHindi: string;
}

export interface ComprehensionQuestion {
  id: number;
  questionEnglish: string;
  questionHindi: string;
  modelAnswerEnglish: string;
  modelAnswerHindi: string;
}

export interface ReadingPassage {
  id: number;
  levelTag: 'Medium–Advanced' | 'Advanced';
  topicEnglish: string;
  topicHindi: string;
  passageEnglish: string;
  passageHindi: string;
  vocabulary: { id: number; word: string; hindiMeaning: string }[];
  questions: ComprehensionQuestion[];
}

export interface ComparisonItem {
  id: number;
  listeningAspect: string;
  readingAspect: string;
}

export interface AssessmentActivityItem {
  id: number;
  activity: string;
  taskEnglish: string;
  taskHindi: string;
}

export interface StudentTaskItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  instructionEnglish: string;
  instructionHindi: string;
}

export const ADV_LISTENING_READING_C1_DATA = {
  level: 'CEFR C1 · Advanced',
  unitId: 'c1_u03_adv_listening_reading',
  title: 'Advanced Listening and Reading',
  hindiTitle: 'उन्नत श्रवण एवं पठन कौशल',
  subheading: 'Master complex discourse comprehension: advanced listening for implicit meaning and diverse accents, analytical reading techniques, multi-passage comprehension, vocabulary extraction, and synthesis workshops.',

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Advanced Listening and Reading Masterclass (उन्नत श्रवण एवं पठन कौशल)',
    hindiTitle: 'एडवांस्ड लिसनिंग एवं रीडिंग मास्टरक्लास',
    description: 'Master higher-order receptive skills: identifying nuanced speaker tone, unstated assumptions, critical fact-checking, skimming and scanning strategies, and structural argument dissection.',
    primarySrc: '/videos/Advanced Listening and Reading final.mp4',
    secondarySrc: '/videos/adv_listening_reading_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    durationText: '21:10 min',
    tag: 'Receptive Fluency & Critical Synthesis',
  },

  // ── PART 1: ADVANCED LISTENING ──
  part1Listening: {
    titleEnglish: 'Part 1: Advanced Listening',
    titleHindi: 'भाग 1: उन्नत श्रवण कौशल',
    definitionEnglish: 'Advanced listening means listening carefully to longer and more complex conversations, speeches, interviews, discussions, and presentations to understand their complete meaning.',
    definitionHindi: 'Advanced Listening का अर्थ है लंबी और कठिन बातचीत, भाषण, इंटरव्यू, चर्चा और प्रेजेंटेशन को ध्यानपूर्वक सुनकर उनका पूरा अर्थ समझना।',

    exampleScenario: {
      introEnglish: 'Suppose two people are discussing online education.',
      introHindi: 'मान लीजिए दो लोग ऑनलाइन शिक्षा पर चर्चा कर रहे हैं।',
      speaker1: 'Online education provides flexibility, but students sometimes struggle to maintain discipline.',
      speaker1Hindi: 'ऑनलाइन शिक्षा सुविधा प्रदान करती है, लेकिन विद्यार्थी कभी-कभी अनुशासन बनाए रखने में संघर्ष करते हैं।',
      speaker2: 'I agree. However, with proper planning and regular interaction, students can learn effectively.',
      speaker2Hindi: 'मैं सहमत हूँ। हालाँकि, सही योजना और नियमित संवाद से विद्यार्थी प्रभावी रूप से सीख सकते हैं।',
      listenerChecklist: [
        { id: 1, qEnglish: 'What are they discussing?', qHindi: 'वे किस विषय पर चर्चा कर रहे हैं?', answer: 'The effectiveness and discipline challenges of online education.' },
        { id: 2, qEnglish: 'What are the advantages?', qHindi: 'इसके क्या फायदे हैं?', answer: 'Flexibility and convenience in learning.' },
        { id: 3, qEnglish: 'What problem is mentioned?', qHindi: 'किस समस्या का उल्लेख किया गया है?', answer: 'Students struggling to maintain self-discipline.' },
        { id: 4, qEnglish: "What is the second speaker's opinion?", qHindi: 'दूसरे वक्ता की क्या राय है?', answer: 'Proper planning and interaction enable effective learning.' },
      ],
    },

    skills: [
      { id: 1, skillEnglish: 'Listening for Main Ideas', skillHindi: 'मुख्य विचार समझना', meaningEnglish: 'Understanding the main topic', meaningHindi: 'मुख्य विचार समझना' },
      { id: 2, skillEnglish: 'Listening for Specific Information', skillHindi: 'विशेष जानकारी पहचानना', meaningEnglish: 'Finding particular details', meaningHindi: 'विशेष जानकारी पहचानना' },
      { id: 3, skillEnglish: "Understanding Speaker's Tone", skillHindi: 'आवाज से भाव समझना', meaningEnglish: 'Identifying feelings through voice', meaningHindi: 'आवाज से भाव समझना' },
      { id: 4, skillEnglish: 'Identifying Opinions', skillHindi: 'व्यक्तिगत राय पहचानना', meaningEnglish: 'Understanding personal views', meaningHindi: 'व्यक्तिगत राय पहचानना' },
      { id: 5, skillEnglish: 'Understanding Implied Meaning', skillHindi: 'छिपे हुए अर्थ को समझना', meaningEnglish: 'Understanding indirect messages', meaningHindi: 'छिपे हुए अर्थ को समझना' },
      { id: 6, skillEnglish: 'Note-Taking', skillHindi: 'नोट्स बनाना', meaningEnglish: 'Writing important points while listening', meaningHindi: 'सुनते समय जरूरी बातें लिखना' },
      { id: 7, skillEnglish: 'Critical Listening', skillHindi: 'आलोचनात्मक श्रवण', meaningEnglish: 'Evaluating the information', meaningHindi: 'जानकारी का विश्लेषण करना' },
      { id: 8, skillEnglish: 'Listening to Different Accents', skillHindi: 'अलग-अलग लहजे समझना', meaningEnglish: 'Understanding different speaking styles', meaningHindi: 'अलग-अलग लहजे समझना' },
    ] as SkillItem[],

    activities: [
      { id: 1, titleEnglish: '1. News Listening', titleHindi: 'समाचार श्रवण', descEnglish: 'Listen to English news broadcasts and identify important facts, figures, and international developments.', descHindi: 'अंग्रेजी समाचार सुनकर जरूरी जानकारी और आँकड़े पहचानना।' },
      { id: 2, titleEnglish: '2. Interview Listening', titleHindi: 'साक्षात्कार श्रवण', descEnglish: 'Listen to executive and expert interviews and track question-response flow and tone.', descHindi: 'इंटरव्यू सुनकर प्रश्न और उत्तर को गहराई से समझना।' },
      { id: 3, titleEnglish: '3. Podcast Listening', titleHindi: 'पॉडकास्ट श्रवण', descEnglish: 'Listen to longer discussions and narrative deep-dives on technical and cultural topics.', descHindi: 'अलग-अलग विषयों पर विस्तृत पॉडकास्ट सुनना।' },
      { id: 4, titleEnglish: '4. Lecture Listening', titleHindi: 'शैक्षणिक व्याख्यान', descEnglish: 'Listen to university and academic lectures and capture structured structured notes.', descHindi: 'शैक्षणिक व्याख्यान सुनकर मुख्य बिंदुओं के नोट्स बनाना।' },
      { id: 5, titleEnglish: '5. Debate Listening', titleHindi: 'वाद-विवाद श्रवण', descEnglish: 'Analyze argumentation, evidence strength, and rebuttals from opposing sides.', descHindi: 'बहस में दोनों पक्षों के तर्क और खंडन समझना।' },
      { id: 6, titleEnglish: '6. Accent Recognition', titleHindi: 'लहजा पहचान', descEnglish: 'Accustom ears to Indian, British, North American, and Australian English cadences.', descHindi: 'अलग-अलग वैश्विक अंग्रेजी लहजों को सहजता से समझना।' },
    ] as ActivityItem[],

    exampleLecture: {
      topicEnglish: 'The Impact of Technology on Education',
      topicHindi: 'शिक्षा पर तकनीक का प्रभाव',
      transcriptEnglish: `Technology has significantly changed the way students learn. In the past, students mainly depended on textbooks, classroom lectures, and libraries. Today, they can access educational videos, online courses, digital libraries, and interactive learning platforms.

However, technology also creates certain challenges. Many students become distracted by social media, online games, and unnecessary notifications. Therefore, using technology effectively requires discipline and proper time management.

Technology cannot completely replace teachers because teachers provide guidance, motivation, and personal interaction. The best learning experience comes from combining traditional teaching methods with modern technology.`,
      transcriptHindi: `तकनीक ने विद्यार्थियों के सीखने के तरीके में महत्वपूर्ण बदलाव किया है। पहले विद्यार्थी मुख्य रूप से पाठ्यपुस्तकों, कक्षा में दिए जाने वाले व्याख्यानों और पुस्तकालयों पर निर्भर रहते थे। आज वे शैक्षणिक वीडियो, ऑनलाइन कोर्स, डिजिटल लाइब्रेरी और इंटरैक्टिव लर्निंग प्लेटफॉर्म का उपयोग कर सकते हैं।

हालाँकि, तकनीक कुछ चुनौतियाँ भी पैदा करती है। कई विद्यार्थी सोशल मीडिया, ऑनलाइन गेम और अनावश्यक नोटिफिकेशन के कारण अपना ध्यान भटका लेते हैं। इसलिए तकनीक का प्रभावी उपयोग करने के लिए अनुशासन और सही समय प्रबंधन आवश्यक है।

तकनीक शिक्षकों की जगह पूरी तरह नहीं ले सकती क्योंकि शिक्षक मार्गदर्शन, प्रेरणा और व्यक्तिगत बातचीत प्रदान करते हैं। सीखने का सबसे अच्छा अनुभव पारंपरिक शिक्षण विधियों और आधुनिक तकनीक को मिलाकर प्राप्त होता है।`,
      questions: [
        {
          id: 1,
          questionEnglish: '1. How has technology changed the way students learn?',
          questionHindi: '1. तकनीक ने विद्यार्थियों के सीखने के तरीके को कैसे बदला है?',
          modelAnswerEnglish: 'It replaced sole reliance on textbooks with access to online videos, digital libraries, and interactive platforms.',
          modelAnswerHindi: 'इसने पाठ्यपुस्तकों पर निर्भरता घटाकर ऑनलाइन वीडियो, डिजिटल लाइब्रेरी और इंटरैक्टिव प्लेटफॉर्म उपलब्ध कराए हैं।',
        },
        {
          id: 2,
          questionEnglish: '2. What resources can students access today?',
          questionHindi: '2. आज विद्यार्थी किन संसाधनों का उपयोग कर सकते हैं?',
          modelAnswerEnglish: 'Educational videos, online courses, digital libraries, and interactive learning applications.',
          modelAnswerHindi: 'शैक्षणिक वीडियो, ऑनलाइन कोर्स, डिजिटल लाइब्रेरी और इंटरैक्टिव लर्निंग प्लेटफॉर्म।',
        },
        {
          id: 3,
          questionEnglish: '3. What are the major distractions caused by technology?',
          questionHindi: '3. तकनीक के कारण कौन-सी मुख्य बाधाएँ उत्पन्न होती हैं?',
          modelAnswerEnglish: 'Social media, online video games, and non-stop unnecessary mobile notifications.',
          modelAnswerHindi: 'सोशल मीडिया, ऑनलाइन गेम और अनावश्यक मोबाइल नोटिफिकेशन।',
        },
        {
          id: 4,
          questionEnglish: "4. Why can't technology completely replace teachers?",
          questionHindi: '4. तकनीक शिक्षकों की जगह पूरी तरह क्यों नहीं ले सकती?',
          modelAnswerEnglish: 'Because teachers provide irreplaceable human guidance, moral motivation, and empathetic personal interaction.',
          modelAnswerHindi: 'क्योंकि शिक्षक मानवीय मार्गदर्शन, प्रेरणा और व्यक्तिगत बातचीत प्रदान करते हैं।',
        },
        {
          id: 5,
          questionEnglish: '5. What combination provides the best learning experience?',
          questionHindi: '5. सीखने का सबसे अच्छा अनुभव किसके संयोजन से मिलता है?',
          modelAnswerEnglish: 'Combining traditional classroom pedagogy and human mentorship with modern digital technology.',
          modelAnswerHindi: 'पारंपरिक कक्षा शिक्षण और मानवीय मार्गदर्शन को आधुनिक डिजिटल तकनीक के साथ जोड़कर।',
        },
      ] as ComprehensionQuestion[],
    },

    practiceTopics: [
      { id: 1, topicEnglish: 'Climate Change and Global Warming', topicHindi: 'जलवायु परिवर्तन और वैश्विक तापमान वृद्धि' },
      { id: 2, topicEnglish: 'Artificial Intelligence in Daily Life', topicHindi: 'दैनिक जीवन में कृत्रिम बुद्धिमत्ता' },
      { id: 3, topicEnglish: 'Digital Privacy and Security', topicHindi: 'डिजिटल गोपनीयता और सुरक्षा' },
      { id: 4, topicEnglish: 'The Future of Employment', topicHindi: 'रोजगार का भविष्य' },
      { id: 5, topicEnglish: 'Social Media and Mental Focus', topicHindi: 'सोशल मीडिया और मानसिक एकाग्रता' },
      { id: 6, topicEnglish: 'Environmental Protection', topicHindi: 'पर्यावरण संरक्षण' },
      { id: 7, topicEnglish: 'Importance of Financial Literacy', topicHindi: 'वित्तीय साक्षरता का महत्व' },
      { id: 8, topicEnglish: 'Online Education vs Traditional Education', topicHindi: 'ऑनलाइन शिक्षा बनाम पारंपरिक शिक्षा' },
      { id: 9, topicEnglish: 'Space Exploration', topicHindi: 'अंतरिक्ष अन्वेषण' },
      { id: 10, topicEnglish: 'Leadership and Teamwork', topicHindi: 'नेतृत्व और टीमवर्क' },
    ],
  },

  // ── PART 2: ADVANCED READING ──
  part2Reading: {
    titleEnglish: 'Part 2: Advanced Reading',
    titleHindi: 'भाग 2: उन्नत पठन कौशल',
    definitionEnglish: 'Advanced reading means reading and understanding complex passages, articles, reports, stories, and informational texts. It involves understanding the main idea, identifying important details, analysing arguments, and understanding the writer\'s message.',
    definitionHindi: 'Advanced Reading का अर्थ है कठिन लेख, समाचार, रिपोर्ट, कहानियाँ और अन्य पाठ पढ़कर उन्हें अच्छी तरह समझना। इसमें केवल शब्दों को पढ़ना ही नहीं, बल्कि मुख्य विचार, महत्वपूर्ण जानकारी, लेखक की राय और छिपे हुए संदेश को समझना भी शामिल है।',

    skills: [
      { id: 1, skillEnglish: 'Skimming', skillHindi: 'तेजी से पढ़ना', meaningEnglish: 'Reading quickly to understand the main idea', meaningHindi: 'मुख्य विचार जानने के लिए जल्दी पढ़ना' },
      { id: 2, skillEnglish: 'Scanning', skillHindi: 'विशेष जानकारी खोजना', meaningEnglish: 'Searching for specific information', meaningHindi: 'विशेष जानकारी ढूँढना' },
      { id: 3, skillEnglish: 'Critical Reading', skillHindi: 'आलोचनात्मक पठन', meaningEnglish: 'Analysing and evaluating a text', meaningHindi: 'पाठ का विश्लेषण करना' },
      { id: 4, skillEnglish: 'Inferential Reading', skillHindi: 'अनुमान आधारित पठन', meaningEnglish: 'Understanding hidden meanings', meaningHindi: 'छिपे हुए अर्थ समझना' },
      { id: 5, skillEnglish: 'Vocabulary in Context', skillHindi: 'संदर्भ में शब्दावली', meaningEnglish: 'Understanding words through sentences', meaningHindi: 'वाक्य के आधार पर शब्दों का अर्थ समझना' },
      { id: 6, skillEnglish: 'Identifying Main Ideas', skillHindi: 'मुख्य विचार पहचानना', meaningEnglish: 'Finding the central message', meaningHindi: 'मुख्य विचार पहचानना' },
      { id: 7, skillEnglish: "Identifying Author's Purpose", skillHindi: "लेखक का उद्देश्य समझना", meaningEnglish: 'Understanding why the author wrote the text', meaningHindi: 'लेखक का उद्देश्य समझना' },
      { id: 8, skillEnglish: 'Fact and Opinion', skillHindi: 'तथ्य और राय में भेद', meaningEnglish: 'Separating facts from personal views', meaningHindi: 'तथ्य और राय में अंतर करना' },
      { id: 9, skillEnglish: 'Summarising', skillHindi: 'संक्षिप्त सार लिखना', meaningEnglish: 'Explaining a passage briefly', meaningHindi: 'पाठ का संक्षिप्त सार लिखना' },
      { id: 10, skillEnglish: 'Drawing Conclusions', skillHindi: 'तार्किक निष्कर्ष निकालना', meaningEnglish: 'Reaching a logical understanding', meaningHindi: 'तार्किक निष्कर्ष निकालना' },
    ] as SkillItem[],

    techniques: [
      { id: 1, titleEnglish: '1. Skimming (तेजी से पढ़ना)', descEnglish: 'Read the passage quickly to understand what it is mainly about without stopping at unfamiliar vocabulary.', descHindi: 'किसी लेख को जल्दी पढ़कर उसका मुख्य विषय समझना।' },
      { id: 2, titleEnglish: '2. Scanning (विशेष जानकारी खोजना)', descEnglish: 'Look specifically for targeted data such as dates, names, statistical numbers, or locations.', descHindi: 'लेख में किसी विशेष जानकारी जैसे तारीख, नाम, संख्या या स्थान को खोजना।' },
      { id: 3, titleEnglish: '3. Close Reading (ध्यानपूर्वक पढ़ना)', descEnglish: 'Read every important sentence carefully to unpack tone, nuances, syntax, and deeper connotations.', descHindi: 'हर महत्वपूर्ण वाक्य को ध्यान से पढ़कर उसका पूरा अर्थ समझना।' },
      { id: 4, titleEnglish: '4. Critical Reading (आलोचनात्मक पठन)', descEnglish: 'Evaluate whether the premises are logical, unbiased, and substantiated with credible empirical evidence.', descHindi: 'यह सोचना कि दी गई जानकारी तार्किक, विश्वसनीय और प्रमाणों पर आधारित है या नहीं।' },
      { id: 5, titleEnglish: '5. Inferential Reading (अनुमान आधारित पठन)', descEnglish: 'Read between the lines to deduce insights that the author implies rather than explicitly states.', descHindi: 'ऐसी बात को समझना जिसे लेखक ने सीधे नहीं कहा है, लेकिन जिसका संकेत दिया है।' },
    ],

    passages: [
      {
        id: 1,
        levelTag: 'Medium–Advanced',
        topicEnglish: 'The Changing World of Work',
        topicHindi: 'कार्यस्थल की बदलती दुनिया',
        passageEnglish: `The modern workplace is changing rapidly due to technological developments, globalisation, and changing employee expectations. In the past, many employees spent their entire careers working for a single organisation. Today, professionals frequently change jobs, explore different industries, and develop new skills to remain competitive.

Remote working has also become an important part of modern employment. It allows employees to work from different locations and provides greater flexibility. However, it can also create challenges related to communication, teamwork, and maintaining a healthy work-life balance.

Employers now look for more than academic qualifications. They value communication skills, problem-solving abilities, adaptability, and teamwork. Therefore, continuous learning has become essential for professional growth.`,
        passageHindi: `तकनीकी विकास, वैश्वीकरण और कर्मचारियों की बदलती अपेक्षाओं के कारण आधुनिक कार्यस्थल तेजी से बदल रहा है। पहले कई कर्मचारी अपना पूरा करियर एक ही संगठन में काम करते हुए बिताते थे। आज पेशेवर लोग अक्सर नौकरी बदलते हैं, अलग-अलग क्षेत्रों में काम करने का अवसर खोजते हैं और प्रतिस्पर्धा में बने रहने के लिए नए कौशल विकसित करते हैं।

रिमोट वर्किंग भी आधुनिक रोजगार का एक महत्वपूर्ण हिस्सा बन गई है। यह कर्मचारियों को अलग-अलग स्थानों से काम करने की सुविधा देती है और अधिक लचीलापन प्रदान करती है। हालाँकि, इससे संचार, टीमवर्क और काम तथा व्यक्तिगत जीवन के बीच संतुलन बनाए रखने में चुनौतियाँ भी आ सकती हैं।

आज नियोक्ता केवल शैक्षणिक योग्यताओं को महत्व नहीं देते। वे संचार कौशल, समस्या समाधान की क्षमता, परिस्थितियों के अनुसार ढलने की योग्यता और टीमवर्क को भी महत्व देते हैं। इसलिए व्यावसायिक विकास के लिए लगातार सीखते रहना आवश्यक हो गया है।`,
        vocabulary: [
          { id: 1, word: 'Workplace', hindiMeaning: 'कार्यस्थल' },
          { id: 2, word: 'Technological', hindiMeaning: 'तकनीकी' },
          { id: 3, word: 'Globalisation', hindiMeaning: 'वैश्वीकरण' },
          { id: 4, word: 'Expectations', hindiMeaning: 'अपेक्षाएँ' },
          { id: 5, word: 'Competitive', hindiMeaning: 'प्रतिस्पर्धी' },
          { id: 6, word: 'Flexibility', hindiMeaning: 'लचीलापन' },
          { id: 7, word: 'Adaptability', hindiMeaning: 'अनुकूलन क्षमता' },
          { id: 8, word: 'Qualifications', hindiMeaning: 'योग्यताएँ' },
          { id: 9, word: 'Continuous', hindiMeaning: 'निरंतर' },
          { id: 10, word: 'Professional Growth', hindiMeaning: 'व्यावसायिक विकास' },
        ],
        questions: [
          {
            id: 1,
            questionEnglish: '1. Why is the modern workplace changing rapidly?',
            questionHindi: '1. आधुनिक कार्यस्थल तेजी से क्यों बदल रहा है?',
            modelAnswerEnglish: 'Due to fast technological breakthroughs, global economic integration, and shifting employee expectations.',
            modelAnswerHindi: 'तकनीकी विकास, वैश्वीकरण और कर्मचारियों की बदलती अपेक्षाओं के कारण।',
          },
          {
            id: 2,
            questionEnglish: '2. How has remote working changed employment?',
            questionHindi: '2. रिमोट वर्किंग ने रोजगार को कैसे बदला है?',
            modelAnswerEnglish: 'It enables employees to work remotely from any location with elevated scheduling flexibility.',
            modelAnswerHindi: 'यह कर्मचारियों को किसी भी स्थान से काम करने और अधिक समय लचीलापन प्रदान करता है।',
          },
          {
            id: 3,
            questionEnglish: '3. What challenges can remote working create?',
            questionHindi: '3. रिमोट वर्किंग से कौन-सी चुनौतियाँ उत्पन्न हो सकती हैं?',
            modelAnswerEnglish: 'Barriers in spontaneous team communication, asynchronous coordination, and work-life boundary blur.',
            modelAnswerHindi: 'संचार में रुकावट, टीमवर्क में कठिनाई और काम व निजी जीवन के बीच संतुलन बिगड़ने का खतरा।',
          },
          {
            id: 4,
            questionEnglish: '4. What qualities do employers value besides academic qualifications?',
            questionHindi: '4. शैक्षणिक योग्यता के अलावा नियोक्ता किन गुणों को महत्व देते हैं?',
            modelAnswerEnglish: 'Interpersonal communication, analytical problem solving, agile adaptability, and cross-functional teamwork.',
            modelAnswerHindi: 'संचार कौशल, समस्या समाधान क्षमता, अनुकूलनशीलता और टीमवर्क।',
          },
          {
            id: 5,
            questionEnglish: '5. Why is continuous learning important?',
            questionHindi: '5. लगातार सीखते रहना क्यों महत्वपूर्ण है?',
            modelAnswerEnglish: 'To stay relevant, competitive, and capable of adapting to evolving market and technology requirements.',
            modelAnswerHindi: 'बदलते उद्योग में प्रतिस्पर्धी बने रहने और निरंतर व्यावसायिक विकास के लिए।',
          },
        ],
      },
      {
        id: 2,
        levelTag: 'Advanced',
        topicEnglish: 'The Importance of Critical Thinking',
        topicHindi: 'आलोचनात्मक सोच का महत्व',
        passageEnglish: `We live in an age where information is available everywhere. People receive news, opinions, advertisements, and personal experiences through websites and social media platforms. Although easy access to information has many advantages, it also creates the risk of believing incorrect or misleading content.

Critical thinking helps individuals examine information before accepting it as true. Instead of believing everything they read or hear, critical thinkers ask questions, compare different sources, and look for supporting evidence. They also recognise that personal opinions are not always the same as facts.

For example, a popular social media post may contain an attractive headline but provide no reliable evidence. A critical reader does not immediately share such information. Instead, they investigate its source and check whether other trustworthy sources support the same claim.

Critical thinking is useful not only in education but also in professional and personal life. It helps people make informed decisions, solve problems, and avoid unnecessary misunderstandings.`,
        passageHindi: `हम ऐसे युग में रहते हैं जहाँ जानकारी हर जगह उपलब्ध है। लोग वेबसाइट और सोशल मीडिया प्लेटफॉर्म के माध्यम से समाचार, विचार, विज्ञापन और व्यक्तिगत अनुभव प्राप्त करते हैं। हालाँकि, जानकारी तक आसानी से पहुँचने के कई फायदे हैं, लेकिन इससे गलत या भ्रामक सामग्री पर विश्वास करने का खतरा भी पैदा होता है।

आलोचनात्मक सोच लोगों को किसी जानकारी को सही मानने से पहले उसकी जाँच करने में मदद करती है। हर पढ़ी या सुनी हुई बात पर विश्वास करने के बजाय, आलोचनात्मक सोच रखने वाले लोग प्रश्न पूछते हैं, अलग-अलग स्रोतों की तुलना करते हैं और समर्थन करने वाले प्रमाण खोजते हैं। वे यह भी समझते हैं कि व्यक्तिगत राय हमेशा तथ्यों के समान नहीं होती।

उदाहरण के लिए, सोशल मीडिया पर किसी लोकप्रिय पोस्ट में आकर्षक शीर्षक हो सकता है, लेकिन उसके समर्थन में कोई विश्वसनीय प्रमाण नहीं हो सकता। एक जागरूक पाठक ऐसी जानकारी को तुरंत साझा नहीं करता। इसके बजाय, वह उसके स्रोत की जाँच करता है और यह देखता है कि क्या अन्य विश्वसनीय स्रोत भी उसी दावे का समर्थन करते हैं।

आलोचनात्मक सोच केवल शिक्षा में ही नहीं, बल्कि व्यावसायिक और व्यक्तिगत जीवन में भी उपयोगी है। यह लोगों को सही जानकारी के आधार पर निर्णय लेने, समस्याओं को हल करने और अनावश्यक गलतफहमियों से बचने में मदद करती है।`,
        vocabulary: [
          { id: 1, word: 'Information', hindiMeaning: 'जानकारी' },
          { id: 2, word: 'Misleading', hindiMeaning: 'भ्रामक' },
          { id: 3, word: 'Critical Thinking', hindiMeaning: 'आलोचनात्मक सोच' },
          { id: 4, word: 'Examine', hindiMeaning: 'जाँच करना' },
          { id: 5, word: 'Evidence', hindiMeaning: 'प्रमाण' },
          { id: 6, word: 'Reliable', hindiMeaning: 'विश्वसनीय' },
          { id: 7, word: 'Claim', hindiMeaning: 'दावा' },
          { id: 8, word: 'Investigate', hindiMeaning: 'जाँच-पड़ताल करना' },
          { id: 9, word: 'Informed Decisions', hindiMeaning: 'जानकारी के आधार पर निर्णय' },
          { id: 10, word: 'Misunderstandings', hindiMeaning: 'गलतफहमियाँ' },
        ],
        questions: [
          {
            id: 1,
            questionEnglish: '1. What is the main risk of having easy access to information?',
            questionHindi: '1. जानकारी तक आसानी से पहुँचने का मुख्य खतरा क्या है?',
            modelAnswerEnglish: 'The risk of uncritically believing false, exaggerated, or deliberately misleading disinformation.',
            modelAnswerHindi: 'गलत, भ्रामक या असत्यापित जानकारी पर बिना सोचे-समझे विश्वास करने का जोखिम।',
          },
          {
            id: 2,
            questionEnglish: '2. How do critical thinkers examine information?',
            questionHindi: '2. आलोचनात्मक सोच रखने वाले लोग जानकारी की जाँच कैसे करते हैं?',
            modelAnswerEnglish: 'By asking probing questions, cross-verifying across independent sources, and seeking empirical evidence.',
            modelAnswerHindi: 'प्रश्न पूछकर, विभिन्न विश्वसनीय स्रोतों की तुलना करके और प्रमाणों की पुष्टि करके।',
          },
          {
            id: 3,
            questionEnglish: '3. What is the difference between facts and personal opinions?',
            questionHindi: '3. तथ्यों और व्यक्तिगत विचारों में क्या अंतर है?',
            modelAnswerEnglish: 'Facts are objectively verifiable realities; opinions are subjective perspectives, emotions, and beliefs.',
            modelAnswerHindi: 'तथ्य वस्तुनिष्ठ और प्रमाणित सत्य होते हैं, जबकि राय व्यक्तिगत दृष्टिकोण और भावनाएँ होती हैं।',
          },
          {
            id: 4,
            questionEnglish: '4. Why should we verify information before sharing it?',
            questionHindi: '4. जानकारी साझा करने से पहले उसकी पुष्टि क्यों करनी चाहिए?',
            modelAnswerEnglish: 'To prevent spreading misinformation, creating panic, or harming personal credibility.',
            modelAnswerHindi: 'भ्रामक सूचनाओं के फैलाव को रोकने और अपनी विश्वसनीयता बनाए रखने के लिए।',
          },
          {
            id: 5,
            questionEnglish: '5. How does critical thinking help in daily life?',
            questionHindi: '5. आलोचनात्मक सोच दैनिक जीवन में कैसे मदद करती है?',
            modelAnswerEnglish: 'It helps in making prudent financial and career choices, resolving disputes, and avoiding manipulation.',
            modelAnswerHindi: 'तार्किक निर्णय लेने, समस्याओं को सुलझाने और गलतफहमियों से बचने में सहायता करती है।',
          },
        ],
      },
      {
        id: 3,
        levelTag: 'Advanced',
        topicEnglish: 'Environmental Responsibility',
        topicHindi: 'पर्यावरण के प्रति जिम्मेदारी',
        passageEnglish: `Environmental protection is no longer a responsibility limited to governments and environmental organisations. Individuals, businesses, and communities all have an important role in protecting natural resources. Rapid industrialisation, excessive consumption, and deforestation have contributed to environmental problems such as air pollution, water shortages, and climate change.

Many people believe that environmental protection requires expensive technology and large government programmes. However, small individual actions can also create meaningful changes. Reducing plastic consumption, saving electricity, using public transportation, and planting trees are simple ways to reduce environmental damage.

Businesses also need to adopt sustainable practices. They can reduce waste, use renewable energy, and develop environmentally friendly products. Long-term environmental protection requires cooperation between governments, industries, and ordinary citizens.`,
        passageHindi: `पर्यावरण की सुरक्षा अब केवल सरकारों और पर्यावरण संगठनों की जिम्मेदारी नहीं रह गई है। प्राकृतिक संसाधनों की रक्षा करने में व्यक्तियों, व्यवसायों और समुदायों सभी की महत्वपूर्ण भूमिका है। तेजी से हो रहे औद्योगीकरण, अत्यधिक उपभोग और वनों की कटाई ने वायु प्रदूषण, पानी की कमी और जलवायु परिवर्तन जैसी पर्यावरणीय समस्याओं को बढ़ावा दिया है।

कई लोग मानते हैं कि पर्यावरण की सुरक्षा के लिए महँगी तकनीक और बड़े सरकारी कार्यक्रमों की आवश्यकता होती है। हालाँकि, व्यक्तियों द्वारा किए गए छोटे-छोटे प्रयास भी महत्वपूर्ण बदलाव ला सकते हैं। प्लास्टिक का उपयोग कम करना, बिजली बचाना, सार्वजनिक परिवहन का उपयोग करना और पेड़ लगाना पर्यावरण को होने वाले नुकसान को कम करने के सरल तरीके हैं।

व्यवसायों को भी टिकाऊ तरीकों को अपनाने की आवश्यकता है। वे कचरा कम कर सकते हैं, नवीकरणीय ऊर्जा का उपयोग कर सकते हैं और पर्यावरण के अनुकूल उत्पाद विकसित कर सकते हैं। लंबे समय तक पर्यावरण की सुरक्षा के लिए सरकारों, उद्योगों और आम नागरिकों के बीच सहयोग आवश्यक है।`,
        vocabulary: [
          { id: 1, word: 'Environmental', hindiMeaning: 'पर्यावरणीय' },
          { id: 2, word: 'Industrialisation', hindiMeaning: 'औद्योगीकरण' },
          { id: 3, word: 'Deforestation', hindiMeaning: 'वनों की कटाई' },
          { id: 4, word: 'Sustainable', hindiMeaning: 'टिकाऊ / संपोषणीय' },
          { id: 5, word: 'Cooperation', hindiMeaning: 'सहयोग' },
        ],
        questions: [
          {
            id: 1,
            questionEnglish: '1. Who is responsible for protecting the environment?',
            questionHindi: '1. पर्यावरण की रक्षा करने की जिम्मेदारी किसकी है?',
            modelAnswerEnglish: 'Governments, commercial enterprises, local communities, and every individual citizen collectively.',
            modelAnswerHindi: 'सरकारें, उद्योग-व्यवसाय, समुदाय और प्रत्येक आम नागरिक संयुक्त रूप से।',
          },
          {
            id: 2,
            questionEnglish: '2. What are the major causes of environmental problems?',
            questionHindi: '2. पर्यावरणीय समस्याओं के मुख्य कारण क्या हैं?',
            modelAnswerEnglish: 'Unbridled industrial pollution, rampant consumerism, deforestation, and fossil fuel emissions.',
            modelAnswerHindi: 'तीव्र औद्योगीकरण, अत्यधिक उपभोग, वनों की कटाई और प्रदूषण।',
          },
          {
            id: 3,
            questionEnglish: '3. Mention three individual actions that can protect the environment.',
            questionHindi: '3. पर्यावरण की रक्षा करने के तीन व्यक्तिगत उपाय बताइए।',
            modelAnswerEnglish: 'Cutting single-use plastics, conserving household electricity, using public transit, and planting trees.',
            modelAnswerHindi: 'प्लास्टिक का कम उपयोग, बिजली की बचत, सार्वजनिक परिवहन का उपयोग और पौधारोपण।',
          },
          {
            id: 4,
            questionEnglish: '4. How can businesses contribute to environmental protection?',
            questionHindi: '4. व्यवसाय पर्यावरण संरक्षण में कैसे योगदान दे सकते हैं?',
            modelAnswerEnglish: 'By minimizing packaging waste, transitioning to renewable energy, and crafting eco-friendly products.',
            modelAnswerHindi: 'कचरा कम करके, नवीकरणीय ऊर्जा अपनाकर और पर्यावरण-अनुकूल उत्पाद बनाकर।',
          },
          {
            id: 5,
            questionEnglish: '5. Why is cooperation necessary for long-term environmental protection?',
            questionHindi: '5. लंबे समय तक पर्यावरण की रक्षा के लिए सहयोग क्यों आवश्यक है?',
            modelAnswerEnglish: 'Because ecological damage is global and systemic; no single entity can resolve it without concerted coalition.',
            modelAnswerHindi: 'क्योंकि पर्यावरणीय संकट वैश्विक हैं और सामूहिक साझेदारी के बिना स्थायी समाधान संभव नहीं है।',
          },
        ],
      },
    ] as ReadingPassage[],
  },

  // ── SECTION 7: ADVANCED LISTENING VS ADVANCED READING ──
  comparison: [
    { id: 1, listeningAspect: 'Understanding spoken English', readingAspect: 'Understanding written English' },
    { id: 2, listeningAspect: 'Listening to interviews', readingAspect: 'Reading articles' },
    { id: 3, listeningAspect: 'Understanding different accents', readingAspect: 'Understanding complex vocabulary' },
    { id: 4, listeningAspect: "Identifying speaker's tone", readingAspect: "Identifying author's tone" },
    { id: 5, listeningAspect: 'Listening to podcasts', readingAspect: 'Reading newspapers' },
    { id: 6, listeningAspect: 'Understanding conversations', readingAspect: 'Understanding paragraphs' },
    { id: 7, listeningAspect: 'Taking listening notes', readingAspect: 'Summarising written texts' },
  ] as ComparisonItem[],

  // ── SECTION 8: LAB ASSESSMENT ACTIVITIES ──
  assessmentActivities: [
    { id: 1, activity: 'Audio Comprehension', taskEnglish: 'Listen and answer questions', taskHindi: 'ऑडियो सुनकर उत्तर देना' },
    { id: 2, activity: 'Video Comprehension', taskEnglish: 'Watch and understand a video', taskHindi: 'वीडियो देखकर समझना' },
    { id: 3, activity: 'Note-Taking', taskEnglish: 'Write important points', taskHindi: 'महत्वपूर्ण बातें लिखना' },
    { id: 4, activity: 'Speaker Identification', taskEnglish: 'Identify different speakers', taskHindi: 'अलग-अलग वक्ताओं को पहचानना' },
    { id: 5, activity: 'Audio Summarisation', taskEnglish: 'Summarise an audio recording', taskHindi: 'ऑडियो का सार लिखना' },
    { id: 6, activity: 'Article Analysis', taskEnglish: 'Analyse a written article', taskHindi: 'लेख का विश्लेषण करना' },
    { id: 7, activity: 'Fact vs Opinion', taskEnglish: 'Identify facts and opinions', taskHindi: 'तथ्य और राय पहचानना' },
    { id: 8, activity: 'Vocabulary Extraction', taskEnglish: 'Find difficult words', taskHindi: 'कठिन शब्द ढूँढना' },
    { id: 9, activity: 'Passage Summarisation', taskEnglish: 'Write a short summary', taskHindi: 'पाठ का संक्षिप्त सार लिखना' },
    { id: 10, activity: 'Inference Questions', taskEnglish: 'Understand hidden meanings', taskHindi: 'छिपे हुए अर्थ समझना' },
  ] as AssessmentActivityItem[],

  // ── SECTION 9: STUDENT PRACTICE TASKS ──
  studentTasks: [
    {
      id: 1,
      titleEnglish: 'Task 1: News Synthesis',
      titleHindi: 'कार्य 1: समाचार विश्लेषण',
      instructionEnglish: 'Listen to a 3-minute English news recording and write five important points.',
      instructionHindi: '3 मिनट का अंग्रेजी समाचार सुनकर पाँच महत्वपूर्ण बिंदु लिखें।',
    },
    {
      id: 2,
      titleEnglish: 'Task 2: Speaker Opinion Dissection',
      titleHindi: 'कार्य 2: वक्ता की राय का विश्लेषण',
      instructionEnglish: "Listen to an interview and identify the speaker's core stance and supporting arguments.",
      instructionHindi: 'एक साक्षात्कार सुनें और वक्ता की राय तथा मुख्य तर्क पहचानें।',
    },
    {
      id: 3,
      titleEnglish: 'Task 3: Debate Arguments Mapping',
      titleHindi: 'कार्य 3: वाद-विवाद तर्क तुलना',
      instructionEnglish: 'Listen to a debate and write arguments from both sides in parallel columns.',
      instructionHindi: 'एक बहस सुनें और दोनों पक्षों के तर्कों को समानांतर रूप से लिखें।',
    },
    {
      id: 4,
      titleEnglish: 'Task 4: Podcast Executive Summary',
      titleHindi: 'कार्य 4: पॉडकास्ट कार्यकारी सारांश',
      instructionEnglish: 'Listen to an English podcast segment and prepare a concise 100-word summary.',
      instructionHindi: 'एक अंग्रेजी पॉडकास्ट सुनें और 100 शब्दों का संक्षिप्त सारांश तैयार करें।',
    },
    {
      id: 5,
      titleEnglish: 'Task 5: Conversation Problem & Solution',
      titleHindi: 'कार्य 5: समस्या एवं समाधान की पहचान',
      instructionEnglish: 'Listen to a workplace conversation and identify the central conflict and agreed resolution.',
      instructionHindi: 'एक कार्यस्थल बातचीत सुनें और उसमें उठाई गई समस्या तथा समाधान को पहचानें।',
    },
  ] as StudentTaskItem[],
};

