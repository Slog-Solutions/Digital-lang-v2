export interface NarrationStructurePart {
  partNumber: number;
  name: string;
  hindiName: string;
  roleEnglish: string;
  roleHindi: string;
  exampleEnglish: string;
  colorClass: string;
}

export interface NarrationTenseRule {
  id: number;
  tense: string;
  whenToUse: string;
  example: string;
  hindiExplanation: string;
}

export interface NarrationVocabularyWord {
  english: string;
  hindi: string;
  category: 'transition' | 'emotion' | 'reflection' | 'time';
}

export interface ModelNarration {
  id: string;
  exampleNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  badgeColor: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
  approxWords: number;
}

export interface SpeakingTopic {
  id: string;
  number: number;
  titleEnglish: string;
  titleHindi: string;
}

export interface SequencingEvent {
  id: string;
  text: string;
  correctOrderIndex: number; // 0-based
}

export interface NarrationQuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const NARRATION_EXPERIENCES_DATA = {
  unitId: 'b1_u01_narration',
  title: 'Narration and Experiences',
  hindiTitle: 'घटना और अनुभवों का वर्णन',
  level: 'Level B1 Intermediate',
  subtitle: 'Master chronological storytelling, 5-part narrative blueprints, emotional reflections, and recorded personal experiences.',

  video: {
    title: 'Narration and Experiences Masterclass',
    description: 'Learn how to describe past incidents, sequence actions with past tenses, articulate emotions, and deliver natural personal narratives.',
    filename: 'Narration and Experiences final.mp4',
    primarySrc: '/videos/Narration and Experiences final.mp4',
    secondarySrc: '/videos/narration_and_experiences.mp4',
    fallbackSrc: '/videos/level_b1_narration.mp4',
  },

  section1NarrationDef: {
    headingEnglish: '1. What is Narration?',
    headingHindi: 'Narration क्या है?',
    english: 'Narration means telling or describing an event, incident, story, or experience in your own words. It explains what happened, where it happened, when it happened, and who was involved.',
    hindi: 'Narration का अर्थ है किसी घटना, कहानी या अनुभव को अपने शब्दों में बताना। इसमें हम बताते हैं कि क्या हुआ, कहाँ हुआ, कब हुआ और उस घटना में कौन-कौन शामिल था।',
    example: {
      titleEnglish: 'Example of Narration:',
      titleHindi: 'Narration का उदाहरण:',
      englishText: 'Yesterday, I went to the market with my father. We bought some vegetables and fruits. After shopping, we ate snacks together. It was a wonderful experience.',
      hindiText: 'कल मैं अपने पिता के साथ बाजार गया। हमने कुछ सब्जियाँ और फल खरीदे। खरीदारी के बाद हमने साथ में नाश्ता किया। यह एक शानदार अनुभव था।',
    },
  },

  section2ExperiencesDef: {
    headingEnglish: '2. What are Experiences?',
    headingHindi: 'Experiences क्या होते हैं?',
    english: 'An experience is something that happens to us in our life. It can be happy, sad, exciting, interesting, or challenging. We share our experiences to tell others what we learned or felt.',
    hindi: 'Experience का मतलब है जीवन में हमारे साथ होने वाली कोई घटना या अनुभव। यह खुशी, दुख, उत्साह, रोमांच या चुनौती से जुड़ा हो सकता है। हम अपने अनुभव दूसरों को बताते हैं ताकि वे जान सकें कि हमने क्या महसूस किया और क्या सीखा।',
    examples: [
      { english: 'My first day at college', hindi: 'कॉलेज का मेरा पहला दिन' },
      { english: 'My first journey by train', hindi: 'ट्रेन से मेरी पहली यात्रा' },
      { english: 'A memorable birthday', hindi: 'एक यादगार जन्मदिन' },
      { english: 'My experience of helping someone', hindi: 'किसी की मदद करने का मेरा अनुभव' },
      { english: 'A difficult day in my life', hindi: 'मेरे जीवन का एक कठिन दिन' },
    ],
  },

  section3Structure: {
    headingEnglish: '3. Structure of Narration',
    headingHindi: 'Narration कैसे लिखें या बोलें?',
    summaryEnglish: 'A good narration generally has five parts.',
    summaryHindi: 'एक अच्छा Narration सामान्यतः पाँच भागों में होता है।',
    parts: [
      {
        partNumber: 1,
        name: 'Introduction',
        hindiName: 'परिचय',
        roleEnglish: 'Introduce the event and tell when or where it happened.',
        roleHindi: 'घटना का परिचय दें और बताएँ कि यह कब और कहाँ हुई।',
        exampleEnglish: 'Last Sunday, I visited a beautiful park.',
        colorClass: 'border-blue-200 bg-blue-50/60 text-blue-900',
      },
      {
        partNumber: 2,
        name: 'Background',
        hindiName: 'पृष्ठभूमि',
        roleEnglish: 'Explain who was with you and why you were there.',
        roleHindi: 'बताएँ कि आपके साथ कौन था और आप वहाँ क्यों गए थे।',
        exampleEnglish: 'I went there with my family to enjoy the weekend.',
        colorClass: 'border-student-primary/25 bg-student-soft/70 text-student-primary',
      },
      {
        partNumber: 3,
        name: 'Main Event',
        hindiName: 'मुख्य घटना',
        roleEnglish: 'Explain what happened step by step.',
        roleHindi: 'पूरी घटना को क्रम से समझाएँ।',
        exampleEnglish: 'We played games, took photographs, and enjoyed snacks.',
        colorClass: 'border-teal-200 bg-teal-50/70 text-teal-900',
      },
      {
        partNumber: 4,
        name: 'Feelings',
        hindiName: 'भावनाएँ',
        roleEnglish: 'Explain how you felt during the experience.',
        roleHindi: 'बताएँ कि उस समय आपको कैसा महसूस हुआ।',
        exampleEnglish: 'I felt very happy and relaxed.',
        colorClass: 'border-amber-200 bg-amber-50/60 text-amber-900',
      },
      {
        partNumber: 5,
        name: 'Conclusion',
        hindiName: 'निष्कर्ष',
        roleEnglish: 'End with what you learned or how you remember the event.',
        roleHindi: 'अंत में बताएँ कि आपने क्या सीखा या वह घटना आपको क्यों याद है।',
        exampleEnglish: 'It was a memorable day, and I will always remember it.',
        colorClass: 'border-emerald-200 bg-emerald-50/60 text-emerald-900',
      },
    ] as NarrationStructurePart[],
  },

  section4Tenses: {
    headingEnglish: '4. Important Tenses Used in Narration',
    headingHindi: 'Narration में Tenses का प्रयोग',
    summaryHindi: 'Narration में अलग-अलग Tenses का प्रयोग होता है।',
    importantRuleEnglish: 'When narrating a past experience, Simple Past Tense is generally used.',
    importantRuleHindi: 'जब हम अपने पुराने अनुभव बताते हैं, तो सामान्यतः Simple Past Tense का प्रयोग करते हैं।',
    tenses: [
      {
        id: 1,
        tense: 'Simple Past',
        whenToUse: 'Completed events',
        example: 'I visited Delhi.',
        hindiExplanation: 'बीते समय में पूरे हो चुके काम के लिए (V2 form)',
      },
      {
        id: 2,
        tense: 'Past Continuous',
        whenToUse: 'Ongoing past activity',
        example: 'I was travelling.',
        hindiExplanation: 'अतीत में जारी किसी गतिविधि को बताने के लिए (was/were + ing)',
      },
      {
        id: 3,
        tense: 'Past Perfect',
        whenToUse: 'Earlier past action',
        example: 'I had finished my work.',
        hindiExplanation: 'किसी अन्य भूतकालिक कार्य से पहले पूर्ण कार्य के लिए (had + V3)',
      },
      {
        id: 4,
        tense: 'Simple Present',
        whenToUse: 'General facts or lessons',
        example: 'I enjoy travelling.',
        hindiExplanation: 'सामान्य सत्य, आदत या जीवन के सबक को व्यक्त करने के लिए',
      },
      {
        id: 5,
        tense: 'Simple Future',
        whenToUse: 'Future plans',
        example: 'I will visit again.',
        hindiExplanation: 'भविष्य की योजनाओं या इरादों को बताने के लिए (will + V1)',
      },
    ] as NarrationTenseRule[],
  },

  section5Vocabulary: {
    headingEnglish: '5. Useful Vocabulary for Narration',
    headingHindi: 'Narration के लिए उपयोगी शब्दावली',
    summaryHindi: 'इन शब्दों की मदद से आप अपनी कहानी या अनुभव को बेहतर तरीके से बता सकते हैं।',
    words: [
      { english: 'Suddenly', hindi: 'अचानक', category: 'transition' },
      { english: 'Unfortunately', hindi: 'दुर्भाग्यवश', category: 'transition' },
      { english: 'Fortunately', hindi: 'सौभाग्य से', category: 'transition' },
      { english: 'Excited', hindi: 'उत्साहित', category: 'emotion' },
      { english: 'Nervous', hindi: 'घबराया हुआ', category: 'emotion' },
      { english: 'Surprised', hindi: 'हैरान', category: 'emotion' },
      { english: 'Memorable', hindi: 'यादगार', category: 'reflection' },
      { english: 'Experience', hindi: 'अनुभव', category: 'reflection' },
      { english: 'Incident', hindi: 'घटना', category: 'time' },
      { english: 'Finally', hindi: 'अंत में', category: 'transition' },
      { english: 'At that moment', hindi: 'उस समय', category: 'time' },
      { english: 'After a while', hindi: 'थोड़ी देर बाद', category: 'time' },
      { english: 'I realized', hindi: 'मुझे एहसास हुआ', category: 'reflection' },
      { english: 'I learned', hindi: 'मैंने सीखा', category: 'reflection' },
      { english: 'I will never forget', hindi: 'मैं कभी नहीं भूलूँगा', category: 'reflection' },
    ] as NarrationVocabularyWord[],
  },

  section6Examples: [
    {
      id: 'ex_college_first_day',
      exampleNumber: 1,
      titleEnglish: 'My First Day at College',
      titleHindi: 'कॉलेज का मेरा पहला दिन',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      englishText: 'My first day at college was very special. I woke up early in the morning and got ready for college. I was very excited but also a little nervous. When I reached college, I saw many new students. I met some classmates and introduced myself to them. Our teachers welcomed us and explained the college rules. I also visited the library and computer lab. Everyone was friendly and helpful. At the end of the day, I felt happy and confident. It was a wonderful beginning of my college life.',
      hindiText: 'कॉलेज का मेरा पहला दिन बहुत खास था। मैं सुबह जल्दी उठा और कॉलेज जाने के लिए तैयार हुआ। मैं बहुत उत्साहित था, लेकिन थोड़ा घबराया हुआ भी था। जब मैं कॉलेज पहुँचा, तो मैंने कई नए विद्यार्थियों को देखा। मैं कुछ सहपाठियों से मिला और अपना परिचय दिया। हमारे शिक्षकों ने हमारा स्वागत किया और कॉलेज के नियम समझाए। मैंने पुस्तकालय और कंप्यूटर लैब भी देखी। सभी लोग मिलनसार और मददगार थे। दिन के अंत में मैं खुश और आत्मविश्वास से भरा हुआ महसूस कर रहा था। यह मेरे कॉलेज जीवन की एक शानदार शुरुआत थी।',
      audioKey: 'ex_college_day',
      approxWords: 95,
    },
    {
      id: 'ex_memorable_journey',
      exampleNumber: 2,
      titleEnglish: 'A Memorable Journey',
      titleHindi: 'एक यादगार यात्रा',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      englishText: 'Last summer, I went to Nainital with my family. We travelled by car and enjoyed the beautiful mountain views. The weather was pleasant, and the roads were surrounded by green trees. We visited Naini Lake and enjoyed a boat ride. We also clicked many photographs and tried local food. In the evening, we walked around the market and bought some gifts. I enjoyed every moment of the journey. It was a refreshing experience because I got an opportunity to spend quality time with my family. I will always remember this trip.',
      hindiText: 'पिछली गर्मियों में मैं अपने परिवार के साथ नैनीताल गया। हमने कार से यात्रा की और पहाड़ों के सुंदर दृश्यों का आनंद लिया। मौसम सुहावना था और सड़कों के आसपास हरे पेड़ थे। हमने नैनी झील देखी और नाव की सवारी का आनंद लिया। हमने कई तस्वीरें भी खींचीं और स्थानीय भोजन का स्वाद लिया। शाम को हमने बाजार में घूमकर कुछ उपहार खरीदे। मैंने यात्रा के हर पल का आनंद लिया। यह एक ताज़गी भरा अनुभव था क्योंकि मुझे अपने परिवार के साथ अच्छा समय बिताने का अवसर मिला। मैं इस यात्रा को हमेशा याद रखूँगा।',
      audioKey: 'ex_journey',
      approxWords: 96,
    },
    {
      id: 'ex_unexpected_incident',
      exampleNumber: 3,
      titleEnglish: 'An Unexpected Incident',
      titleHindi: 'एक अप्रत्याशित घटना',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      englishText: "One day, I was returning home from college when I saw an old man standing near the road. He looked confused and was unable to cross the busy street. I stopped and asked him if he needed help. He told me that he wanted to reach the other side of the road. I carefully helped him cross the street. He thanked me and gave me his blessings. I felt very happy because I had helped someone in need. This small incident taught me that kindness does not require money or special skills. Sometimes, a little help can make a big difference in someone's life.",
      hindiText: 'एक दिन मैं कॉलेज से घर लौट रहा था, तभी मैंने सड़क के पास एक बुजुर्ग व्यक्ति को खड़े देखा। वह परेशान लग रहे थे और व्यस्त सड़क पार नहीं कर पा रहे थे। मैं रुका और उनसे पूछा कि क्या उन्हें मदद चाहिए। उन्होंने बताया कि उन्हें सड़क के दूसरी तरफ जाना है। मैंने सावधानी से उनकी सड़क पार करने में मदद की। उन्होंने मुझे धन्यवाद दिया और आशीर्वाद दिया। मुझे बहुत खुशी हुई क्योंकि मैंने किसी जरूरतमंद की मदद की थी। इस छोटी-सी घटना ने मुझे सिखाया कि दयालु होने के लिए पैसे या विशेष कौशल की आवश्यकता नहीं होती। कभी-कभी थोड़ी-सी मदद भी किसी के जीवन में बड़ा बदलाव ला सकती है।',
      audioKey: 'ex_incident',
      approxWords: 104,
    },
    {
      id: 'ex_difficult_day',
      exampleNumber: 4,
      titleEnglish: 'A Difficult Day in My Life',
      titleHindi: 'मेरे जीवन का एक कठिन दिन',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      englishText: 'I remember a difficult day when I had an important examination. I woke up late because my alarm did not ring. I quickly got ready and left for the examination centre. Unfortunately, there was heavy traffic on the road. I became nervous because I was worried about reaching late. Fortunately, I reached the centre just before the examination started. I took a deep breath and started writing my answers. Although the examination was challenging, I completed it on time. That day taught me the importance of time management, preparation, and staying calm during difficult situations.',
      hindiText: 'मुझे एक कठिन दिन याद है जब मेरी एक महत्वपूर्ण परीक्षा थी। मैं देर से उठा क्योंकि मेरा अलार्म नहीं बजा। मैंने जल्दी से तैयारी की और परीक्षा केंद्र के लिए निकल गया। दुर्भाग्यवश, रास्ते में बहुत ज्यादा ट्रैफिक था। मैं घबरा गया क्योंकि मुझे देर से पहुँचने की चिंता हो रही थी। सौभाग्य से, मैं परीक्षा शुरू होने से ठीक पहले केंद्र पहुँच गया। मैंने गहरी साँस ली और अपने उत्तर लिखने शुरू किए। हालाँकि परीक्षा कठिन थी, लेकिन मैंने उसे समय पर पूरा कर लिया। उस दिन मैंने समय प्रबंधन, तैयारी और कठिन परिस्थितियों में शांत रहने का महत्व सीखा।',
      audioKey: 'ex_difficult_day',
      approxWords: 104,
    },
    {
      id: 'ex_changed_thinking',
      exampleNumber: 5,
      titleEnglish: 'An Experience That Changed My Thinking',
      titleHindi: 'एक अनुभव जिसने मेरी सोच बदल दी',
      difficulty: 'Advanced',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
      englishText: 'A few months ago, I participated in a group activity at my college. Initially, I was hesitant to speak in front of others because I lacked confidence. My teammates encouraged me to share my ideas. I slowly started participating in discussions and expressing my opinions. At first, I made a few mistakes, but nobody laughed at me. Instead, everyone supported me and helped me improve. By the end of the activity, I felt more confident and comfortable communicating with others. This experience changed my thinking about making mistakes. I realized that mistakes are a natural part of learning and that confidence develops through practice.',
      hindiText: 'कुछ महीने पहले मैंने अपने कॉलेज में एक समूह गतिविधि में भाग लिया। शुरुआत में मैं दूसरों के सामने बोलने से हिचकिचा रहा था क्योंकि मुझमें आत्मविश्वास की कमी थी। मेरे साथियों ने मुझे अपने विचार साझा करने के लिए प्रोत्साहित किया। धीरे-धीरे मैंने चर्चाओं में भाग लेना और अपनी राय व्यक्त करना शुरू किया। शुरुआत में मुझसे कुछ गलतियाँ हुईं, लेकिन किसी ने मेरा मजाक नहीं उड़ाया। इसके बजाय सभी ने मेरा समर्थन किया और मुझे बेहतर बनने में मदद की। गतिविधि के अंत तक मैं अधिक आत्मविश्वासी हो गया और दूसरों से बातचीत करने में सहज महसूस करने लगा। इस अनुभव ने गलतियों के प्रति मेरी सोच बदल दी। मुझे एहसास हुआ कि गलतियाँ सीखने का स्वाभाविक हिस्सा हैं और अभ्यास से आत्मविश्वास विकसित होता है।',
      audioKey: 'ex_thinking',
      approxWords: 112,
    },
  ] as ModelNarration[],

  section7SpeakingPractice: {
    headingEnglish: '7. Speaking Practice: Tell Your Experience',
    headingHindi: 'मौखिक अभ्यास: अपने अनुभव साझा करें',
    summaryHindi: 'इस गतिविधि में विद्यार्थी को किसी एक विषय पर बिना पढ़े अपने अनुभव बताने होंगे।',
    instructions: [
      'Select one topic.',
      'Think about the event for one minute.',
      'Speak for 1–2 minutes.',
      'Use past tense wherever necessary.',
      'Explain your feelings and what you learned.',
    ],
    instructionsHindi: [
      'एक विषय चुनें।',
      'एक मिनट के लिए घटना के बारे में सोचें।',
      '1–2 मिनट तक बोलें।',
      'जहाँ आवश्यक हो भूतकाल (Past Tense) का प्रयोग करें।',
      'अपनी भावनाएँ और जो सीखा उसे विस्तार से बताएँ।',
    ],
    topics: [
      { id: 'sp_1', number: 1, titleEnglish: 'My First Day at College', titleHindi: 'कॉलेज का पहला दिन' },
      { id: 'sp_2', number: 2, titleEnglish: 'My First Stage Performance', titleHindi: 'मेरी पहली मंच प्रस्तुति' },
      { id: 'sp_3', number: 3, titleEnglish: 'A Day I Will Never Forget', titleHindi: 'एक ऐसा दिन जिसे मैं कभी नहीं भूलूँगा' },
      { id: 'sp_4', number: 4, titleEnglish: 'My First Train Journey', titleHindi: 'मेरी पहली ट्रेन यात्रा' },
      { id: 'sp_5', number: 5, titleEnglish: 'A Time When I Helped Someone', titleHindi: 'जब मैंने किसी की मदद की' },
      { id: 'sp_6', number: 6, titleEnglish: 'My Favourite Childhood Memory', titleHindi: 'बचपन की मेरी पसंदीदा याद' },
      { id: 'sp_7', number: 7, titleEnglish: 'A Funny Incident', titleHindi: 'एक मजेदार घटना' },
      { id: 'sp_8', number: 8, titleEnglish: 'A Difficult Situation I Faced', titleHindi: 'एक कठिन परिस्थिति जिसका मैंने सामना किया' },
      { id: 'sp_9', number: 9, titleEnglish: 'My Last Birthday', titleHindi: 'मेरा पिछला जन्मदिन' },
      { id: 'sp_10', number: 10, titleEnglish: 'An Unexpected Surprise', titleHindi: 'एक अप्रत्याशित सरप्राइज' },
    ] as SpeakingTopic[],
  },

  section8Tasks: {
    task1CompleteStory: {
      titleEnglish: 'Task 1: Complete the Story',
      titleHindi: 'कहानी पूरी करें',
      difficulty: 'Easy',
      topic: 'A Rainy Day',
      templateLeading: 'Yesterday, I was going to college when suddenly it started raining. I did not have an umbrella. I ',
      blanks: [
        { id: 'b1', label: 'What did you do first?', hint: 'e.g. took shelter under a shop shed' },
        { id: 'b2', label: 'After some time, ...', hint: 'e.g. the rain became heavier' },
        { id: 'b3', label: 'Fortunately, ...', hint: 'e.g. my friend arrived with a large umbrella' },
        { id: 'b4', label: 'Finally, ...', hint: 'e.g. we reached our classroom together' },
        { id: 'b5', label: 'It was ...', hint: 'e.g. an exciting and unforgettable morning' },
      ],
      sampleCompleted: 'Yesterday, I was going to college when suddenly it started raining. I did not have an umbrella. I ran and took shelter under a small tea stall. After some time, the wind blew harder and the rain became heavier. Fortunately, my classmate Rahul passed by on his scooter and gave me a ride. Finally, we reached our college campus safe and dry just in time. It was an exciting and memorable adventure.',
    },
    task2Arranging: {
      titleEnglish: 'Task 2: Arrange the Events in Correct Order',
      titleHindi: 'वाक्यों को सही क्रम में व्यवस्थित करें',
      difficulty: 'Medium',
      instructionHindi: 'इन वाक्यों को सही क्रम में लगाकर एक कहानी बनाएँ।',
      events: [
        { id: 'e1', text: 'I booked my train ticket.', correctOrderIndex: 0 },
        { id: 'e2', text: 'I packed my bags.', correctOrderIndex: 1 },
        { id: 'e3', text: 'I reached the railway station.', correctOrderIndex: 2 },
        { id: 'e4', text: 'I boarded the train.', correctOrderIndex: 3 },
        { id: 'e5', text: 'I enjoyed the journey.', correctOrderIndex: 4 },
        { id: 'e6', text: 'I reached my destination.', correctOrderIndex: 5 },
      ] as SequencingEvent[],
    },
    task3WriteExperience: {
      titleEnglish: 'Task 3: Write Your Own Experience',
      titleHindi: 'अपने खुद के अनुभव लिखें',
      difficulty: 'Intermediate',
      wordRange: '100–120 words',
      topics: [
        'A Memorable Day in My Life.',
        'My First Experience of Travelling Alone.',
        'An Incident That Taught Me a Lesson.',
        'A Time When I Felt Proud of Myself.',
        'The Most Exciting Day of My Life.',
      ],
    },
    task4Situational: {
      titleEnglish: 'Task 4: Situational Narration',
      titleHindi: 'परिस्थिति आधारित वर्णन (Advanced Speaking)',
      difficulty: 'Advanced Speaking',
      scenarios: [
        { id: 'sc_1', prompt: 'You lost your wallet while travelling. Explain what happened.' },
        { id: 'sc_2', prompt: 'You missed your college bus. Describe the situation.' },
        { id: 'sc_3', prompt: 'You met an old friend after five years. Narrate your meeting.' },
        { id: 'sc_4', prompt: 'You helped a person during an emergency. Explain the incident.' },
        { id: 'sc_5', prompt: 'You won a competition. Share your experience.' },
      ],
    },
  },

  section9Quiz: {
    title: 'Interactive Practice Test',
    subtitle: 'Narration MCQ Test (10 Questions)',
    totalQuestions: 10,
    passingScore: 7,
    questions: [
      {
        id: 1,
        question: 'What does narration mean?',
        options: [
          'Writing only grammar rules',
          'Describing an event or experience',
          'Writing a formal application',
          'Memorising vocabulary',
        ],
        correctIndex: 1,
        explanation: 'Narration means describing an event, incident, or experience in your own words.',
      },
      {
        id: 2,
        question: 'Which tense is generally used for past experiences?',
        options: ['Simple Present', 'Simple Future', 'Simple Past', 'Present Continuous'],
        correctIndex: 2,
        explanation: 'When narrating past experiences and completed events, Simple Past Tense is predominantly used.',
      },
      {
        id: 3,
        question: "Which word means 'अचानक'?",
        options: ['Finally', 'Suddenly', 'Fortunately', 'Slowly'],
        correctIndex: 1,
        explanation: "'Suddenly' means happening quickly and unexpectedly (अचानक).",
      },
      {
        id: 4,
        question: 'Which is a good opening for a past experience?',
        options: ['Tomorrow I will go...', 'Last Sunday, I visited...', 'I am going now...', 'I go every day...'],
        correctIndex: 1,
        explanation: "'Last Sunday, I visited...' clearly sets the past timeframe and introduces the experience.",
      },
      {
        id: 5,
        question: 'What should you include after describing the main event?',
        options: ['Your feelings', 'An unrelated topic', 'A new introduction', 'Only difficult words'],
        correctIndex: 0,
        explanation: 'In the 5-part narration structure, the Main Event is followed by expressing your Feelings and thoughts.',
      },
      {
        id: 6,
        question: "What does 'Fortunately' mean?",
        options: ['दुर्भाग्य से', 'अचानक', 'सौभाग्य से', 'अंत में'],
        correctIndex: 2,
        explanation: "'Fortunately' means by good fortune or luck (सौभाग्य से).",
      },
      {
        id: 7,
        question: 'Which sentence is grammatically correct?',
        options: [
          'I go to Delhi yesterday.',
          'I went to Delhi yesterday.',
          'I going to Delhi yesterday.',
          'I goes to Delhi yesterday.',
        ],
        correctIndex: 1,
        explanation: "'Yesterday' requires the past tense verb form 'went' (V2 of go).",
      },
      {
        id: 8,
        question: 'What is the purpose of a conclusion?',
        options: [
          'To introduce a new topic',
          'To repeat every sentence',
          'To end with a final thought',
          'To confuse the reader',
        ],
        correctIndex: 2,
        explanation: 'A conclusion provides closure, summarises what you learned, or reflects on how you remember the event.',
      },
      {
        id: 9,
        question: "What does 'I realized' mean?",
        options: ['मैं भूल गया', 'मुझे एहसास हुआ', 'मैं जा रहा हूँ', 'मैंने खरीदा'],
        correctIndex: 1,
        explanation: "'I realized' means to become aware or understand something clearly (मुझे एहसास हुआ).",
      },
      {
        id: 10,
        question: 'Which is the best order for narration?',
        options: [
          'Conclusion, event, introduction',
          'Introduction, background, event, feelings, conclusion',
          'Feelings, conclusion, introduction',
          'Event, feelings, introduction, background',
        ],
        correctIndex: 1,
        explanation: 'The logical narrative arc flows: Introduction -> Background -> Main Event -> Feelings -> Conclusion.',
      },
    ] as NarrationQuizQuestion[],
  },
};

