export interface PresentationPurpose {
  id: number;
  english: string;
  hindi: string;
}

export interface UsefulPhrase {
  id: number;
  english: string;
  hindi: string;
}

export interface PresentationSkillItem {
  id: number;
  skillName: string;
  englishExplanation: string;
  hindiMeaning: string;
}

export interface DoDontItem {
  id: number;
  doTextEnglish: string;
  doTextHindi: string;
  dontTextEnglish: string;
  dontTextHindi: string;
}

export interface PresentationSampleSection {
  partName: 'Introduction' | 'Main Body' | 'Conclusion';
  partNameHindi: 'परिचय' | 'मुख्य भाग' | 'निष्कर्ष';
  sentences: { en: string; hi: string }[];
}

export interface PresentationQuizMCQ {
  id: number;
  questionNumber: number;
  sentencePrompt: string;
  options: { key: 'A' | 'B' | 'C'; text: string }[];
  correctKey: 'A' | 'B' | 'C';
  explanation: string;
}

export interface ArrangeSentenceItem {
  id: number;
  text: string;
  correctOrder: number;
  labelHindi: string;
}

export interface TranslationPracticeItem {
  id: number;
  hindi: string;
  englishModel: string;
  usefulTip: string;
}

export interface PresentationTopicOption {
  id: number;
  level: 'Easy' | 'Medium' | 'Advanced';
  titleEnglish: string;
  titleHindi: string;
}

export const PRESENTATION_B2_DATA = {
  unitId: 'b2_u01_presentations',
  title: 'Presentation Skills',
  hindiTitle: 'प्रेजेंटेशन कौशल',
  level: 'Level B2 Upper Intermediate',
  subtitle: 'Master professional stage presence, audience rapport, slide delivery, 3-part layout (Intro, Body, Conclusion), handling Q&As, and delivering complete presentations.',

  video: {
    title: 'Presentation Masterclass',
    description: 'Learn executive stage delivery, structuring compelling slides, voice modulation, confident body language, and handling audience Q&A like a pro.',
    filename: 'Presentation final.mp4',
    primarySrc: '/videos/Presentation final.mp4',
    secondarySrc: '/videos/presentation_final.mp4',
    fallbackSrc: '/data/video/Presentation final.mp4',
  },

  // ── SECTION 1: WHAT IS A PRESENTATION? ──
  definition: {
    english: 'A presentation is a way of sharing information, ideas, or knowledge with an audience in an organised and interesting manner.',
    hindi: 'प्रेजेंटेशन किसी जानकारी, विचार या ज्ञान को व्यवस्थित और रोचक तरीके से लोगों के सामने प्रस्तुत करने का तरीका है।',
    examples: [
      {
        english: 'A student presenting a college project.',
        hindi: 'एक विद्यार्थी अपने कॉलेज प्रोजेक्ट को प्रस्तुत कर रहा है।',
      },
      {
        english: 'A teacher explaining a topic using slides.',
        hindi: 'एक शिक्षक स्लाइड्स की मदद से किसी विषय को समझा रहा है।',
      },
      {
        english: 'An employee explaining a business plan.',
        hindi: 'एक कर्मचारी बिजनेस प्लान समझा रहा है।',
      },
    ],
  },

  // ── SECTION 2: PURPOSE OF A PRESENTATION ──
  purposes: [
    { id: 1, english: 'To share information', hindi: 'जानकारी साझा करना' },
    { id: 2, english: 'To explain a topic', hindi: 'किसी विषय को समझाना' },
    { id: 3, english: 'To convince people', hindi: 'लोगों को समझाना या सहमत करना' },
    { id: 4, english: 'To teach something', hindi: 'कुछ सिखाना' },
    { id: 5, english: 'To present ideas', hindi: 'विचार प्रस्तुत करना' },
    { id: 6, english: 'To report project results', hindi: 'प्रोजेक्ट के परिणाम बताना' },
  ] as PresentationPurpose[],

  // ── SECTION 3: STRUCTURE OF A GOOD PRESENTATION ──
  structure: {
    overviewEnglish: 'A good presentation generally has three main parts.',
    overviewHindi: 'एक अच्छे प्रेजेंटेशन के सामान्यतः तीन मुख्य भाग होते हैं।',
    intro: {
      nameEnglish: 'A. Introduction',
      nameHindi: 'परिचय',
      instructionsEnglish: 'Start your presentation by greeting the audience and introducing your topic.',
      instructionsHindi: 'श्रोताओं का अभिवादन करके और अपने विषय का परिचय देकर शुरुआत करें।',
      phrases: [
        { id: 1, english: 'Good morning, everyone.', hindi: 'आप सभी को सुप्रभात।' },
        { id: 2, english: 'Good afternoon, everyone.', hindi: 'आप सभी को नमस्कार।' },
        { id: 3, english: 'First of all, thank you for giving me this opportunity.', hindi: 'सबसे पहले, मुझे यह अवसर देने के लिए धन्यवाद।' },
        { id: 4, english: 'My name is Rahul.', hindi: 'मेरा नाम राहुल है।' },
        { id: 5, english: 'Today, I am going to talk about Artificial Intelligence.', hindi: 'आज मैं आर्टिफिशियल इंटेलिजेंस के बारे में बात करने जा रहा हूँ।' },
        { id: 6, english: 'My topic is very interesting and useful.', hindi: 'मेरा विषय बहुत रोचक और उपयोगी है।' },
        { id: 7, english: "Let's begin with a brief introduction.", hindi: 'आइए, एक संक्षिप्त परिचय से शुरुआत करते हैं।' },
      ],
    },
    body: {
      nameEnglish: 'B. Main Body',
      nameHindi: 'मुख्य भाग',
      instructionsEnglish: 'Explain your topic step by step. Use examples and simple language.',
      instructionsHindi: 'अपने विषय को एक-एक करके समझाएँ। उदाहरणों और सरल भाषा का उपयोग करें।',
      phrases: [
        { id: 1, english: 'First, let me explain the basic concept.', hindi: 'सबसे पहले, मैं मूल अवधारणा समझाता हूँ।' },
        { id: 2, english: "Now, let's move to the next point.", hindi: 'अब अगले बिंदु पर चलते हैं।' },
        { id: 3, english: 'There are three important points to understand.', hindi: 'समझने के लिए तीन महत्वपूर्ण बिंदु हैं।' },
        { id: 4, english: 'For example, consider this situation.', hindi: 'उदाहरण के लिए, इस स्थिति पर विचार कीजिए।' },
        { id: 5, english: 'Let me explain this with an example.', hindi: 'मैं इसे एक उदाहरण से समझाता हूँ।' },
        { id: 6, english: 'As you can see on this slide...', hindi: 'जैसा कि आप इस स्लाइड में देख सकते हैं...' },
        { id: 7, english: 'Another important point is...', hindi: 'एक अन्य महत्वपूर्ण बिंदु है...' },
        { id: 8, english: 'This brings us to our next topic.', hindi: 'इससे हम अपने अगले विषय पर पहुँचते हैं।' },
      ],
    },
    conclusion: {
      nameEnglish: 'C. Conclusion',
      nameHindi: 'निष्कर्ष',
      instructionsEnglish: 'Summarise your main points and finish your presentation politely.',
      instructionsHindi: 'अपने मुख्य बिंदुओं का सारांश दें और विनम्रता से प्रेजेंटेशन समाप्त करें।',
      phrases: [
        { id: 1, english: 'To conclude, I would like to say that...', hindi: 'अंत में, मैं कहना चाहूँगा कि...' },
        { id: 2, english: "Let's summarise the important points.", hindi: 'आइए, महत्वपूर्ण बिंदुओं का सारांश देखते हैं।' },
        { id: 3, english: 'This is all about my topic.', hindi: 'मेरे विषय के बारे में इतना ही।' },
        { id: 4, english: 'Thank you for your time and attention.', hindi: 'आपके समय और ध्यान के लिए धन्यवाद।' },
        { id: 5, english: 'I hope you enjoyed my presentation.', hindi: 'आशा है कि आपको मेरा प्रेजेंटेशन पसंद आया होगा।' },
        { id: 6, english: 'Now, I am ready to answer your questions.', hindi: 'अब मैं आपके प्रश्नों के उत्तर देने के लिए तैयार हूँ।' },
      ],
    },
  },

  // ── SECTION 4: IMPORTANT PRESENTATION SKILLS ──
  skills: [
    {
      id: 1,
      skillName: 'Confidence',
      englishExplanation: 'Speak without fear.',
      hindiMeaning: 'बिना डरे आत्मविश्वास से बोलना।',
    },
    {
      id: 2,
      skillName: 'Eye Contact',
      englishExplanation: 'Look at your audience while speaking.',
      hindiMeaning: 'बोलते समय श्रोताओं की ओर देखना।',
    },
    {
      id: 3,
      skillName: 'Body Language',
      englishExplanation: 'Use natural gestures and posture.',
      hindiMeaning: 'हाथों के स्वाभाविक इशारों और सही मुद्रा का उपयोग करना।',
    },
    {
      id: 4,
      skillName: 'Voice Modulation',
      englishExplanation: 'Change your voice according to meaning.',
      hindiMeaning: 'अर्थ के अनुसार आवाज में उतार-चढ़ाव लाना।',
    },
    {
      id: 5,
      skillName: 'Clarity',
      englishExplanation: 'Speak clearly and correctly.',
      hindiMeaning: 'स्पष्ट और सही तरीके से बोलना।',
    },
    {
      id: 6,
      skillName: 'Time Management',
      englishExplanation: 'Complete your presentation on time.',
      hindiMeaning: 'निर्धारित समय में प्रेजेंटेशन पूरा करना।',
    },
    {
      id: 7,
      skillName: 'Audience Engagement',
      englishExplanation: 'Keep the audience interested.',
      hindiMeaning: 'श्रोताओं की रुचि बनाए रखना।',
    },
  ] as PresentationSkillItem[],

  // ── SECTION 5: DO'S AND DON'TS ──
  dosAndDonts: [
    {
      id: 1,
      doTextEnglish: 'Speak clearly.',
      doTextHindi: 'स्पष्ट बोलें।',
      dontTextEnglish: 'Do not speak too fast.',
      dontTextHindi: 'बहुत तेज न बोलें।',
    },
    {
      id: 2,
      doTextEnglish: 'Maintain eye contact.',
      doTextHindi: 'आँखों से संपर्क बनाए रखें।',
      dontTextEnglish: 'Do not look only at the slides.',
      dontTextHindi: 'केवल स्लाइड्स को न देखें।',
    },
    {
      id: 3,
      doTextEnglish: 'Use simple language.',
      doTextHindi: 'सरल भाषा का उपयोग करें।',
      dontTextEnglish: 'Do not use difficult words unnecessarily.',
      dontTextHindi: 'बिना जरूरत कठिन शब्द न बोलें।',
    },
    {
      id: 4,
      doTextEnglish: 'Practise before presenting.',
      doTextHindi: 'पहले अभ्यास करें।',
      dontTextEnglish: 'Do not read everything from slides.',
      dontTextHindi: 'स्लाइड्स से सब कुछ न पढ़ें।',
    },
    {
      id: 5,
      doTextEnglish: 'Keep slides simple.',
      doTextHindi: 'स्लाइड्स सरल रखें।',
      dontTextEnglish: 'Do not overcrowd slides with text.',
      dontTextHindi: 'स्लाइड्स में बहुत अधिक टेक्स्ट न भरें।',
    },
    {
      id: 6,
      doTextEnglish: 'Respect your audience.',
      doTextHindi: 'श्रोताओं का सम्मान करें।',
      dontTextEnglish: 'Do not interrupt questions.',
      dontTextHindi: 'प्रश्न पूछने वाले को बीच में न रोकें।',
    },
  ] as DoDontItem[],

  // ── SECTION 6: HANDLING QUESTIONS ──
  handlingQuestions: {
    noteEnglish: 'During a presentation, the audience may ask questions. You should answer politely and confidently.',
    noteHindi: 'प्रेजेंटेशन के दौरान श्रोता आपसे प्रश्न पूछ सकते हैं। आपको विनम्रता और आत्मविश्वास से उत्तर देना चाहिए।',
    phrases: [
      { id: 1, english: 'Thank you for your question.', hindi: 'आपके प्रश्न के लिए धन्यवाद।' },
      { id: 2, english: "That's a very good question.", hindi: 'यह बहुत अच्छा प्रश्न है।' },
      { id: 3, english: 'Let me explain that.', hindi: 'मुझे इसे समझाने दीजिए।' },
      { id: 4, english: 'According to my understanding...', hindi: 'मेरी समझ के अनुसार...' },
      { id: 5, english: 'Could you please repeat the question?', hindi: 'क्या आप कृपया प्रश्न दोबारा बता सकते हैं?' },
      { id: 6, english: 'I am not completely sure, but I think...', hindi: 'मुझे पूरी तरह निश्चित नहीं है, लेकिन मेरा मानना है कि...' },
      { id: 7, english: 'I will try to explain it simply.', hindi: 'मैं इसे सरल तरीके से समझाने की कोशिश करूँगा।' },
    ],
  },

  // ── SECTION 7: SAMPLE PRESENTATION ──
  samplePresentation: {
    topicEnglish: 'Importance of English in Daily Life',
    topicHindi: 'दैनिक जीवन में अंग्रेजी का महत्व',
    sections: [
      {
        partName: 'Introduction',
        partNameHindi: 'परिचय',
        sentences: [
          { en: 'Good morning, everyone.', hi: 'आप सभी को सुप्रभात।' },
          {
            en: 'My name is Rahul. Today, I am going to talk about the importance of English in daily life.',
            hi: 'मेरा नाम राहुल है। आज मैं दैनिक जीवन में अंग्रेजी के महत्व के बारे में बात करने जा रहा हूँ।',
          },
        ],
      },
      {
        partName: 'Main Body',
        partNameHindi: 'मुख्य भाग',
        sentences: [
          {
            en: 'English is an important language around the world. It helps us communicate with people from different countries.',
            hi: 'अंग्रेजी दुनिया की एक महत्वपूर्ण भाषा है। यह हमें अलग-अलग देशों के लोगों से बातचीत करने में मदद करती है।',
          },
          {
            en: 'English is useful in education, business, technology, and job interviews.',
            hi: 'अंग्रेजी शिक्षा, व्यापार, तकनीक और नौकरी के इंटरव्यू में उपयोगी है।',
          },
          {
            en: 'It also helps us improve our confidence and communication skills.',
            hi: 'यह हमारे आत्मविश्वास और बातचीत करने के कौशल को बेहतर बनाने में भी मदद करती है।',
          },
        ],
      },
      {
        partName: 'Conclusion',
        partNameHindi: 'निष्कर्ष',
        sentences: [
          {
            en: 'To conclude, English is not just a language; it is also a useful communication skill.',
            hi: 'अंत में, अंग्रेजी केवल एक भाषा नहीं है, बल्कि बातचीत करने का एक उपयोगी कौशल भी है।',
          },
          {
            en: 'We should practise speaking English every day.',
            hi: 'हमें प्रतिदिन अंग्रेजी बोलने का अभ्यास करना चाहिए।',
          },
          {
            en: 'Thank you for your time and attention.',
            hi: 'आपके समय और ध्यान के लिए धन्यवाद।',
          },
        ],
      },
    ] as PresentationSampleSection[],
  },

  // ── SECTION 8: PRACTICE EXERCISES ──
  exercise1MCQs: [
    {
      id: 1,
      questionNumber: 1,
      sentencePrompt: 'Good morning, ________.',
      options: [
        { key: 'A', text: 'everyone' },
        { key: 'B', text: 'yesterday' },
        { key: 'C', text: 'tomorrow' },
      ],
      correctKey: 'A',
      explanation: '"Good morning, everyone." is the standard polite greeting used to open presentations.',
    },
    {
      id: 2,
      questionNumber: 2,
      sentencePrompt: 'Today, I am going to ________ about technology.',
      options: [
        { key: 'A', text: 'talked' },
        { key: 'B', text: 'talk' },
        { key: 'C', text: 'talking' },
      ],
      correctKey: 'B',
      explanation: 'After the infinitive "to", use the base form of the verb ("to talk").',
    },
    {
      id: 3,
      questionNumber: 3,
      sentencePrompt: 'First, let me ________ the basic concept.',
      options: [
        { key: 'A', text: 'explained' },
        { key: 'B', text: 'explaining' },
        { key: 'C', text: 'explain' },
      ],
      correctKey: 'C',
      explanation: 'The verb structure "let me + base verb" requires the base form "explain".',
    },
    {
      id: 4,
      questionNumber: 4,
      sentencePrompt: 'To ________, I would like to say that practice is important.',
      options: [
        { key: 'A', text: 'conclude' },
        { key: 'B', text: 'beginning' },
        { key: 'C', text: 'start' },
      ],
      correctKey: 'A',
      explanation: '"To conclude" is the established phrase for wrapping up and summarising an argument.',
    },
    {
      id: 5,
      questionNumber: 5,
      sentencePrompt: 'Thank you for your time and ________.',
      options: [
        { key: 'A', text: 'attention' },
        { key: 'B', text: 'sleeping' },
        { key: 'C', text: 'running' },
      ],
      correctKey: 'A',
      explanation: '"Thank you for your time and attention" is the customary courteous sign-off to audiences.',
    },
  ] as PresentationQuizMCQ[],

  exercise2Sentences: [
    { id: 1, text: 'Thank you for your attention.', correctOrder: 5, labelHindi: 'समापन धन्यवाद' },
    { id: 2, text: 'Good morning, everyone.', correctOrder: 1, labelHindi: 'प्रारंभिक अभिवादन' },
    { id: 3, text: 'Today, I am going to talk about computers.', correctOrder: 2, labelHindi: 'विषय का परिचय' },
    { id: 4, text: 'Computers are useful in education and business.', correctOrder: 3, labelHindi: 'मुख्य विवरण' },
    { id: 5, text: 'To conclude, computers make our work easier.', correctOrder: 4, labelHindi: 'निष्कर्ष सारांश' },
  ] as ArrangeSentenceItem[],

  exercise3Translations: [
    {
      id: 1,
      hindi: 'आज मैं पर्यावरण के बारे में बात करने जा रहा हूँ।',
      englishModel: 'Today, I am going to talk about the environment.',
      usefulTip: 'Use "am going to talk about" for announcing your presentation topic.',
    },
    {
      id: 2,
      hindi: 'सबसे पहले, मैं इस विषय का परिचय दूँगा।',
      englishModel: 'First of all, I will introduce this topic.',
      usefulTip: '"First of all" is a crisp way to signpost your presentation structure.',
    },
    {
      id: 3,
      hindi: 'अब हम अगले बिंदु पर चलते हैं।',
      englishModel: "Now, let's move to the next point.",
      usefulTip: 'Transition smoothly between slide sections with "let\'s move to...".',
    },
    {
      id: 4,
      hindi: 'आपके प्रश्न के लिए धन्यवाद।',
      englishModel: 'Thank you for your question.',
      usefulTip: 'Always acknowledge questions politely before formulating your answer.',
    },
    {
      id: 5,
      hindi: 'अंत में, मैं कहना चाहूँगा कि शिक्षा बहुत महत्वपूर्ण है।',
      englishModel: 'To conclude, I would like to say that education is very important.',
      usefulTip: '"To conclude, I would like to say that..." frames an authoritative closing.',
    },
  ] as TranslationPracticeItem[],

  exercise4Topics: [
    { id: 1, level: 'Easy', titleEnglish: 'My Daily Routine', titleHindi: 'मेरी दैनिक दिनचर्या' },
    { id: 2, level: 'Easy', titleEnglish: 'My College', titleHindi: 'मेरा कॉलेज' },
    { id: 3, level: 'Easy', titleEnglish: 'My Favourite Teacher', titleHindi: 'मेरे प्रिय शिक्षक' },
    { id: 4, level: 'Medium', titleEnglish: 'Importance of Education', titleHindi: 'शिक्षा का महत्व' },
    { id: 5, level: 'Medium', titleEnglish: 'Social Media: Advantages and Disadvantages', titleHindi: 'सोशल मीडिया के लाभ और नुकसान' },
    { id: 6, level: 'Medium', titleEnglish: 'Importance of Communication Skills', titleHindi: 'संचार कौशल का महत्व' },
    { id: 7, level: 'Advanced', titleEnglish: 'Artificial Intelligence: Benefits and Risks', titleHindi: 'आर्टिफिशियल इंटेलिजेंस: लाभ और जोखिम' },
    { id: 8, level: 'Advanced', titleEnglish: 'Technology and the Future of Jobs', titleHindi: 'तकनीक और नौकरियों का भविष्य' },
  ] as PresentationTopicOption[],
};

