export interface GDObjective {
  id: number;
  objectiveEnglish: string;
  hindiMeaning: string;
}

export interface GDRuleItem {
  id: number;
  english: string;
  hindi: string;
}

export interface GDOpenerPhrase {
  id: number;
  englishSentence: string;
  hindiMeaning: string;
}

export interface GDPhraseCategory {
  id: string;
  categoryTitleEnglish: string;
  categoryTitleHindi: string;
  phrases: { english: string; hindi: string }[];
}

export interface GDSampleTurn {
  id: string;
  speaker: string;
  roleTag: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
}

export interface GDSampleDiscussion {
  id: string;
  topicNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  badgeColor: string;
  turns: GDSampleTurn[];
  conclusionEnglish: string;
  conclusionHindi: string;
}

export interface GDActivityStatement {
  id: string;
  statementEnglish: string;
  statementHindi: string;
}

export interface GDProblemSituation {
  id: string;
  situationNumber: number;
  situationEnglish: string;
  situationHindi: string;
}

export interface GDRoleDefinition {
  id: string;
  studentLabel: string;
  roleTitleEnglish: string;
  roleTitleHindi: string;
  responsibilityEnglish: string;
  responsibilityHindi: string;
}

export const GROUP_DISCUSSION_DATA = {
  unitId: 'b1_u03_group_discussion',
  title: 'Group Discussion',
  hindiTitle: 'समूह चर्चा',
  level: 'Level B1 Intermediate',
  subtitle: 'Master communicative confidence, polite agreement & disagreement, discussion leadership, and collegiate debate skills.',

  video: {
    title: 'Group Discussion Masterclass',
    description: 'Learn how to initiate GDs with impact, express reasoned opinions, navigate polite disagreements, and deliver effective group conclusions.',
    filename: 'Group Discussion final.mp4',
    primarySrc: '/videos/Group Discussion final.mp4',
    secondarySrc: '/videos/group_discussion.mp4',
    fallbackSrc: '/videos/level_b1_group_discussion.mp4',
  },

  section1Definition: {
    headingEnglish: '1. What is Group Discussion?',
    headingHindi: 'Group Discussion क्या है?',
    english: 'A Group Discussion (GD) is an activity in which a group of people discuss a particular topic, share their opinions, exchange ideas, and listen to each other. The main purpose of a group discussion is to improve communication skills, confidence, teamwork, listening ability, and critical thinking.',
    hindi: 'Group Discussion (समूह चर्चा) एक ऐसी गतिविधि है जिसमें कुछ लोग किसी एक विषय पर चर्चा करते हैं, अपने विचार साझा करते हैं, एक-दूसरे की बातें सुनते हैं और अलग-अलग राय का आदान-प्रदान करते हैं। इसका मुख्य उद्देश्य बातचीत करने की क्षमता, आत्मविश्वास, टीमवर्क, सुनने की क्षमता और सोचने की शक्ति को बेहतर बनाना है।',
    example: {
      topicEnglish: 'Is Social Media Good or Bad?',
      topicHindi: 'सोशल मीडिया अच्छा है या बुरा?',
      dialogue: [
        {
          speaker: 'Student 1',
          englishText: 'I think social media is useful because it helps us connect with people.',
          hindiText: 'मेरे विचार में सोशल मीडिया उपयोगी है क्योंकि यह हमें लोगों से जुड़ने में मदद करता है।',
        },
        {
          speaker: 'Student 2',
          englishText: 'I agree, but excessive use of social media wastes time.',
          hindiText: 'मैं सहमत हूँ, लेकिन सोशल मीडिया का अधिक उपयोग समय बर्बाद करता है।',
        },
        {
          speaker: 'Student 3',
          englishText: 'In my opinion, social media is good if we use it wisely.',
          hindiText: 'मेरे विचार में सोशल मीडिया अच्छा है यदि हम इसका समझदारी से उपयोग करें।',
        },
      ],
    },
  },

  section2Objectives: [
    { id: 1, objectiveEnglish: 'Improve communication', hindiMeaning: 'बातचीत करने की क्षमता बढ़ाना' },
    { id: 2, objectiveEnglish: 'Build confidence', hindiMeaning: 'आत्मविश्वास बढ़ाना' },
    { id: 3, objectiveEnglish: 'Develop teamwork', hindiMeaning: 'टीमवर्क विकसित करना' },
    { id: 4, objectiveEnglish: 'Improve listening skills', hindiMeaning: 'सुनने की क्षमता बढ़ाना' },
    { id: 5, objectiveEnglish: 'Share knowledge', hindiMeaning: 'ज्ञान साझा करना' },
    { id: 6, objectiveEnglish: 'Develop leadership', hindiMeaning: 'नेतृत्व क्षमता विकसित करना' },
    { id: 7, objectiveEnglish: 'Think critically', hindiMeaning: 'तार्किक रूप से सोचना' },
    { id: 8, objectiveEnglish: "Respect others' opinions", hindiMeaning: 'दूसरों की राय का सम्मान करना' },
  ] as GDObjective[],

  section3Rules: {
    headingEnglish: '3. Rules of Group Discussion',
    headingHindi: 'Group Discussion के नियम',
    dos: [
      { id: 1, english: 'Speak clearly and confidently.', hindi: 'स्पष्ट और आत्मविश्वास से बोलें।' },
      { id: 2, english: 'Listen carefully to others.', hindi: 'दूसरों की बात ध्यान से सुनें।' },
      { id: 3, english: "Respect everyone's opinion.", hindi: 'सभी की राय का सम्मान करें।' },
      { id: 4, english: 'Give relevant examples.', hindi: 'उचित उदाहरण दें।' },
      { id: 5, english: 'Participate actively.', hindi: 'चर्चा में सक्रिय रूप से भाग लें।' },
      { id: 6, english: 'Support your opinions with reasons.', hindi: 'अपने विचारों के पीछे कारण बताएँ।' },
      { id: 7, english: 'Allow others to speak.', hindi: 'दूसरों को भी बोलने का अवसर दें।' },
    ] as GDRuleItem[],
    donts: [
      { id: 1, english: 'Do not interrupt others.', hindi: 'दूसरों की बात बीच में न काटें।' },
      { id: 2, english: 'Do not shout or argue aggressively.', hindi: 'चिल्लाएँ नहीं और आक्रामक बहस न करें।' },
      { id: 3, english: 'Do not speak off-topic.', hindi: 'विषय से हटकर बात न करें।' },
      { id: 4, english: 'Do not dominate the discussion.', hindi: 'पूरी चर्चा पर अकेले अधिकार न जमाएँ।' },
      { id: 5, english: 'Do not make fun of others.', hindi: 'दूसरों का मजाक न उड़ाएँ।' },
      { id: 6, english: 'Do not remain silent throughout the discussion.', hindi: 'पूरी चर्चा में चुप न रहें।' },
    ] as GDRuleItem[],
  },

  section4StartingGD: {
    headingEnglish: '4. How to Start a Group Discussion?',
    headingHindi: 'Group Discussion की शुरुआत कैसे करें?',
    sentences: [
      { id: 1, englishSentence: 'Good morning, everyone.', hindiMeaning: 'सभी को सुप्रभात।' },
      { id: 2, englishSentence: 'Today, we are going to discuss...', hindiMeaning: 'आज हम ... पर चर्चा करने जा रहे हैं।' },
      { id: 3, englishSentence: 'I would like to start the discussion.', hindiMeaning: 'मैं चर्चा शुरू करना चाहूँगा।' },
      { id: 4, englishSentence: 'In my opinion...', hindiMeaning: 'मेरी राय में...' },
      { id: 5, englishSentence: 'I believe that...', hindiMeaning: 'मेरा मानना है कि...' },
      { id: 6, englishSentence: 'According to me...', hindiMeaning: 'मेरे अनुसार...' },
      { id: 7, englishSentence: 'I would like to share my thoughts.', hindiMeaning: 'मैं अपने विचार साझा करना चाहूँगा।' },
    ] as GDOpenerPhrase[],
    exampleOpening: {
      english: 'Good morning, everyone. Today, our topic is the importance of education. I would like to start by saying that education plays an important role in our lives. It gives us knowledge, confidence, and opportunities.',
      hindi: 'सभी को सुप्रभात। आज हमारा विषय शिक्षा का महत्व है। मैं यह कहकर शुरुआत करना चाहूँगा कि शिक्षा हमारे जीवन में महत्वपूर्ण भूमिका निभाती है। यह हमें ज्ञान, आत्मविश्वास और अवसर प्रदान करती है।',
    },
  },

  section5UsefulSentences: [
    {
      id: 'cat_a',
      categoryTitleEnglish: 'A. Expressing Your Opinion',
      categoryTitleHindi: 'अपनी राय देना',
      phrases: [
        { english: 'I think that...', hindi: 'मुझे लगता है कि...' },
        { english: 'I feel that...', hindi: 'मुझे ऐसा महसूस होता है कि...' },
        { english: 'In my opinion...', hindi: 'मेरी राय में...' },
        { english: 'From my point of view...', hindi: 'मेरे दृष्टिकोण से...' },
        { english: 'I strongly believe that...', hindi: 'मेरा दृढ़ विश्वास है कि...' },
      ],
    },
    {
      id: 'cat_b',
      categoryTitleEnglish: 'B. Agreeing with Someone',
      categoryTitleHindi: 'किसी से सहमत होना',
      phrases: [
        { english: 'I agree with you.', hindi: 'मैं आपसे सहमत हूँ।' },
        { english: "That's a good point.", hindi: 'यह एक अच्छा विचार है।' },
        { english: 'You are absolutely right.', hindi: 'आप बिल्कुल सही हैं।' },
        { english: 'I have the same opinion.', hindi: 'मेरी भी यही राय है।' },
        { english: 'I completely agree.', hindi: 'मैं पूरी तरह सहमत हूँ।' },
      ],
    },
    {
      id: 'cat_c',
      categoryTitleEnglish: 'C. Disagreeing Politely',
      categoryTitleHindi: 'विनम्रता से असहमति जताना',
      phrases: [
        { english: 'I respect your opinion, but...', hindi: 'मैं आपकी राय का सम्मान करता हूँ, लेकिन...' },
        { english: 'I have a different opinion.', hindi: 'मेरी राय थोड़ी अलग है।' },
        { english: "I don't completely agree.", hindi: 'मैं पूरी तरह सहमत नहीं हूँ।' },
        { english: 'I understand your point, however...', hindi: 'मैं आपकी बात समझता हूँ, हालाँकि...' },
        { english: 'I would like to add another perspective.', hindi: 'मैं एक अलग दृष्टिकोण जोड़ना चाहूँगा।' },
      ],
    },
    {
      id: 'cat_d',
      categoryTitleEnglish: 'D. Adding More Points',
      categoryTitleHindi: 'अधिक जानकारी जोड़ना',
      phrases: [
        { english: 'I would like to add something.', hindi: 'मैं कुछ और जोड़ना चाहूँगा।' },
        { english: 'Another important point is...', hindi: 'एक और महत्वपूर्ण बात है...' },
        { english: 'Moreover...', hindi: 'इसके अलावा...' },
        { english: 'For example...', hindi: 'उदाहरण के लिए...' },
        { english: 'In addition to this...', hindi: 'इसके अतिरिक्त...' },
      ],
    },
    {
      id: 'cat_e',
      categoryTitleEnglish: 'E. Concluding a Discussion',
      categoryTitleHindi: 'चर्चा समाप्त करना',
      phrases: [
        { english: 'To conclude...', hindi: 'निष्कर्ष के रूप में...' },
        { english: 'Finally, I would like to say...', hindi: 'अंत में, मैं कहना चाहूँगा...' },
        { english: 'We can conclude that...', hindi: 'हम यह निष्कर्ष निकाल सकते हैं कि...' },
        { english: 'Thank you, everyone.', hindi: 'आप सभी का धन्यवाद।' },
        { english: 'It was a great discussion.', hindi: 'यह एक अच्छी चर्चा थी।' },
      ],
    },
  ] as GDPhraseCategory[],

  section6SampleTopics: [
    {
      id: 'topic_1',
      topicNumber: 1,
      titleEnglish: 'Is Social Media Good or Bad?',
      titleHindi: 'सोशल मीडिया अच्छा है या बुरा?',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      turns: [
        {
          id: 't1_1',
          speaker: 'Student 1',
          roleTag: 'Starting the Discussion',
          englishText: 'I think social media is very useful in our daily lives. It helps us communicate with friends and family.',
          hindiText: 'मुझे लगता है कि सोशल मीडिया हमारे दैनिक जीवन में बहुत उपयोगी है। यह हमें दोस्तों और परिवार से बातचीत करने में मदद करता है।',
          audioKey: 'gd_t1_s1',
        },
        {
          id: 't1_2',
          speaker: 'Student 2',
          roleTag: 'Supporting the Idea',
          englishText: 'I agree. We can also learn new things through educational videos and online platforms.',
          hindiText: 'मैं सहमत हूँ। हम शैक्षिक वीडियो और ऑनलाइन प्लेटफॉर्म के माध्यम से नई चीजें भी सीख सकते हैं।',
          audioKey: 'gd_t1_s2',
        },
        {
          id: 't1_3',
          speaker: 'Student 3',
          roleTag: 'Opposite Opinion',
          englishText: 'I have a different opinion. Many people waste their time scrolling through social media. It can also affect their studies.',
          hindiText: 'मेरी राय थोड़ी अलग है। कई लोग सोशल मीडिया पर बिना वजह समय बर्बाद करते हैं। यह उनकी पढ़ाई को भी प्रभावित कर सकता है।',
          audioKey: 'gd_t1_s3',
        },
        {
          id: 't1_4',
          speaker: 'Student 4',
          roleTag: 'Adding a Point',
          englishText: 'I think social media is neither completely good nor completely bad. It depends on how we use it.',
          hindiText: 'मुझे लगता है कि सोशल मीडिया न पूरी तरह अच्छा है और न पूरी तरह बुरा। यह इस बात पर निर्भर करता है कि हम इसका उपयोग कैसे करते हैं।',
          audioKey: 'gd_t1_s4',
        },
      ],
      conclusionEnglish: 'We can conclude that social media is useful when we use it carefully and responsibly.',
      conclusionHindi: 'हम यह निष्कर्ष निकाल सकते हैं कि सोशल मीडिया तब उपयोगी है जब हम इसका सावधानी और जिम्मेदारी से उपयोग करते हैं।',
    },
    {
      id: 'topic_2',
      topicNumber: 2,
      titleEnglish: 'Online Education vs Offline Education',
      titleHindi: 'ऑनलाइन शिक्षा बनाम ऑफलाइन शिक्षा',
      difficulty: 'Easy',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      turns: [
        {
          id: 't2_1',
          speaker: 'Student 1',
          roleTag: 'Opening Opinion',
          englishText: 'In my opinion, online education is convenient because students can study from home.',
          hindiText: 'मेरी राय में ऑनलाइन शिक्षा सुविधाजनक है क्योंकि विद्यार्थी घर से पढ़ सकते हैं।',
          audioKey: 'gd_t2_s1',
        },
        {
          id: 't2_2',
          speaker: 'Student 2',
          roleTag: 'Counter Point',
          englishText: 'I agree, but offline education provides better interaction between teachers and students.',
          hindiText: 'मैं सहमत हूँ, लेकिन ऑफलाइन शिक्षा में शिक्षक और विद्यार्थियों के बीच बेहतर बातचीत होती है।',
          audioKey: 'gd_t2_s2',
        },
        {
          id: 't2_3',
          speaker: 'Student 3',
          roleTag: 'Adding Benefit',
          englishText: 'Online education saves travelling time and gives access to many learning resources.',
          hindiText: 'ऑनलाइन शिक्षा यात्रा का समय बचाती है और कई शैक्षिक संसाधनों तक पहुँच देती है।',
          audioKey: 'gd_t2_s3',
        },
        {
          id: 't2_4',
          speaker: 'Student 4',
          roleTag: 'Adding Challenge',
          englishText: 'However, students may get distracted by mobile phones and other applications during online classes.',
          hindiText: 'हालाँकि, ऑनलाइन कक्षाओं के दौरान विद्यार्थी मोबाइल फोन और अन्य ऐप्स से ध्यान भटका सकते हैं।',
          audioKey: 'gd_t2_s4',
        },
      ],
      conclusionEnglish: 'Both methods have advantages and disadvantages. A combination of online and offline education can provide better learning opportunities.',
      conclusionHindi: 'दोनों तरीकों के अपने फायदे और नुकसान हैं। ऑनलाइन और ऑफलाइन शिक्षा का संयोजन बेहतर सीखने के अवसर प्रदान कर सकता है।',
    },
    {
      id: 'topic_3',
      topicNumber: 3,
      titleEnglish: 'Artificial Intelligence – Opportunity or Threat?',
      titleHindi: 'आर्टिफिशियल इंटेलिजेंस – अवसर या खतरा?',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      turns: [
        {
          id: 't3_1',
          speaker: 'Student 1',
          roleTag: 'Starting Opinion',
          englishText: 'Artificial Intelligence is changing the world. It helps people complete tasks quickly and efficiently.',
          hindiText: 'आर्टिफिशियल इंटेलिजेंस दुनिया को बदल रहा है। यह लोगों को काम जल्दी और कुशलता से पूरा करने में मदद करता है।',
          audioKey: 'gd_t3_s1',
        },
        {
          id: 't3_2',
          speaker: 'Student 2',
          roleTag: 'Supporting Examples',
          englishText: 'AI is useful in education, healthcare, business, and many other fields.',
          hindiText: 'AI शिक्षा, स्वास्थ्य, व्यापार और कई अन्य क्षेत्रों में उपयोगी है।',
          audioKey: 'gd_t3_s2',
        },
        {
          id: 't3_3',
          speaker: 'Student 3',
          roleTag: 'Concern & Caution',
          englishText: 'I agree, but AI may replace some jobs in the future. People need to learn new skills to remain competitive.',
          hindiText: 'मैं सहमत हूँ, लेकिन AI भविष्य में कुछ नौकरियों की जगह ले सकता है। लोगों को प्रतिस्पर्धा में बने रहने के लिए नए कौशल सीखने होंगे।',
          audioKey: 'gd_t3_s3',
        },
        {
          id: 't3_4',
          speaker: 'Student 4',
          roleTag: 'Balanced Perspective',
          englishText: 'In my opinion, AI is an opportunity if we use it as a tool to improve our abilities rather than depend on it completely.',
          hindiText: 'मेरी राय में AI एक अवसर है यदि हम इस पर पूरी तरह निर्भर होने के बजाय अपनी क्षमताओं को बेहतर बनाने के लिए इसका उपयोग करें।',
          audioKey: 'gd_t3_s4',
        },
      ],
      conclusionEnglish: 'AI has both opportunities and challenges. We should learn to use it responsibly.',
      conclusionHindi: 'AI में अवसर और चुनौतियाँ दोनों हैं। हमें इसका जिम्मेदारी से उपयोग करना सीखना चाहिए।',
    },
    {
      id: 'topic_4',
      topicNumber: 4,
      titleEnglish: 'Is Money More Important Than Happiness?',
      titleHindi: 'क्या पैसा खुशी से ज्यादा महत्वपूर्ण है?',
      difficulty: 'Medium',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      turns: [
        {
          id: 't4_1',
          speaker: 'Student 1',
          roleTag: 'Practical View',
          englishText: 'I believe money is important because it helps us fulfil our basic needs.',
          hindiText: 'मेरा मानना है कि पैसा महत्वपूर्ण है क्योंकि यह हमारी बुनियादी जरूरतों को पूरा करने में मदद करता है।',
          audioKey: 'gd_t4_s1',
        },
        {
          id: 't4_2',
          speaker: 'Student 2',
          roleTag: 'Emotional View',
          englishText: 'I agree, but money cannot buy true happiness, love, or good relationships.',
          hindiText: 'मैं सहमत हूँ, लेकिन पैसा सच्ची खुशी, प्यार या अच्छे रिश्ते नहीं खरीद सकता।',
          audioKey: 'gd_t4_s2',
        },
        {
          id: 't4_3',
          speaker: 'Student 3',
          roleTag: 'Security Aspect',
          englishText: 'Money provides security and comfort. Without money, life can become difficult.',
          hindiText: 'पैसा सुरक्षा और आराम प्रदान करता है। पैसे के बिना जीवन कठिन हो सकता है।',
          audioKey: 'gd_t4_s3',
        },
        {
          id: 't4_4',
          speaker: 'Student 4',
          roleTag: 'Synthesized View',
          englishText: 'I think happiness and money are both important. We should maintain a balance between financial success and personal life.',
          hindiText: 'मुझे लगता है कि खुशी और पैसा दोनों महत्वपूर्ण हैं। हमें आर्थिक सफलता और निजी जीवन के बीच संतुलन बनाए रखना चाहिए।',
          audioKey: 'gd_t4_s4',
        },
      ],
      conclusionEnglish: 'Money is necessary for a comfortable life, but happiness, health, and relationships are equally important.',
      conclusionHindi: 'आरामदायक जीवन के लिए पैसा आवश्यक है, लेकिन खुशी, स्वास्थ्य और रिश्ते भी उतने ही महत्वपूर्ण हैं।',
    },
    {
      id: 'topic_5',
      topicNumber: 5,
      titleEnglish: 'Should Students Use Mobile Phones in College?',
      titleHindi: 'क्या विद्यार्थियों को कॉलेज में मोबाइल फोन का उपयोग करना चाहिए?',
      difficulty: 'Advanced',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
      turns: [
        {
          id: 't5_1',
          speaker: 'Student 1',
          roleTag: 'Educational Utility',
          englishText: 'Mobile phones are useful for students because they provide access to educational resources, digital notes, and online information.',
          hindiText: 'मोबाइल फोन विद्यार्थियों के लिए उपयोगी हैं क्योंकि इनसे शैक्षिक संसाधनों, डिजिटल नोट्स और ऑनलाइन जानकारी तक पहुँच मिलती है।',
          audioKey: 'gd_t5_s1',
        },
        {
          id: 't5_2',
          speaker: 'Student 2',
          roleTag: 'Distraction Factor',
          englishText: 'I agree, but students may become distracted by games, social media, and unnecessary notifications.',
          hindiText: 'मैं सहमत हूँ, लेकिन विद्यार्थी गेम, सोशल मीडिया और अनावश्यक नोटिफिकेशन से विचलित हो सकते हैं।',
          audioKey: 'gd_t5_s2',
        },
        {
          id: 't5_3',
          speaker: 'Student 3',
          roleTag: 'Constructive Proposal',
          englishText: 'I believe mobile phones should be allowed for educational purposes. Teachers can also use them for interactive classroom activities.',
          hindiText: 'मेरा मानना है कि शैक्षिक उद्देश्यों के लिए मोबाइल फोन की अनुमति होनी चाहिए। शिक्षक इनका उपयोग कक्षा में इंटरैक्टिव गतिविधियों के लिए भी कर सकते हैं।',
          audioKey: 'gd_t5_s3',
        },
        {
          id: 't5_4',
          speaker: 'Student 4',
          roleTag: 'Discipline Consideration',
          englishText: 'We should also consider classroom discipline. Students must avoid using phones during lectures unless the teacher allows it.',
          hindiText: 'हमें कक्षा के अनुशासन का भी ध्यान रखना चाहिए। शिक्षक की अनुमति के बिना विद्यार्थियों को व्याख्यान के दौरान फोन का उपयोग नहीं करना चाहिए।',
          audioKey: 'gd_t5_s4',
        },
      ],
      conclusionEnglish: 'Mobile phones can improve learning when used properly. Colleges should establish clear rules for their use.',
      conclusionHindi: 'मोबाइल फोन का सही उपयोग सीखने की प्रक्रिया को बेहतर बना सकता है। कॉलेजों को इनके उपयोग के लिए स्पष्ट नियम बनाने चाहिए।',
    },
  ] as GDSampleDiscussion[],

  section7Activities: {
    activity1Opinions: {
      titleEnglish: 'Activity 1: Express Your Opinion',
      titleHindi: 'अपनी राय व्यक्त करें',
      difficulty: 'Beginner',
      instructions: 'The teacher gives a topic. Every student gets 30–45 seconds to express an opinion.',
      instructionsHindi: 'शिक्षक एक विषय देते हैं। प्रत्येक विद्यार्थी को अपनी राय व्यक्त करने के लिए 30–45 सेकंड मिलते हैं।',
      practiceSentenceEnglish: 'I think this topic is important because...',
      practiceSentenceHindi: 'मुझे लगता है कि यह विषय महत्वपूर्ण है क्योंकि...',
      topics: [
        'My Favourite Sport.',
        'Should Homework Be Given Daily?',
        'Is Reading Better Than Watching TV?',
        'Importance of Friendship.',
        'Life Without the Internet.',
      ],
    },
    activity2AgreeDisagree: {
      titleEnglish: 'Activity 2: Agree or Disagree',
      titleHindi: 'सहमत या असहमत',
      difficulty: 'Intermediate',
      instructions: 'The teacher reads a statement. Students must explain whether they agree or disagree and give reasons.',
      instructionsHindi: 'शिक्षक एक कथन पढ़ते हैं। विद्यार्थियों को बताना होगा कि वे सहमत हैं या असहमत, और इसके कारण भी देने होंगे।',
      statements: [
        { id: 'st_1', statementEnglish: 'Money can buy happiness.', statementHindi: 'पैसा खुशी खरीद सकता है।' },
        { id: 'st_2', statementEnglish: 'Exams are the best way to test knowledge.', statementHindi: 'परीक्षा ज्ञान जाँचने का सबसे अच्छा तरीका है।' },
        { id: 'st_3', statementEnglish: 'Everyone should learn English.', statementHindi: 'सभी को अंग्रेजी सीखनी चाहिए।' },
        { id: 'st_4', statementEnglish: 'Social media is addictive.', statementHindi: 'सोशल मीडिया की लत लग सकती है।' },
        { id: 'st_5', statementEnglish: 'Experience is better than education.', statementHindi: 'अनुभव शिक्षा से बेहतर है।' },
      ] as GDActivityStatement[],
    },
    activity3ProblemSolving: {
      titleEnglish: 'Activity 3: Problem-Solving Discussion',
      titleHindi: 'समस्या समाधान समूह चर्चा',
      difficulty: 'Advanced',
      situations: [
        {
          id: 'sit_1',
          situationNumber: 1,
          situationEnglish: 'Your college has a limited budget. Your group must decide whether to spend it on a new computer lab, a library, or sports facilities.',
          situationHindi: 'आपके कॉलेज का बजट सीमित है। आपके समूह को तय करना है कि पैसा नई कंप्यूटर लैब, पुस्तकालय या खेल सुविधाओं पर खर्च किया जाए।',
        },
        {
          id: 'sit_2',
          situationNumber: 2,
          situationEnglish: 'Your group is planning a college trip. You have to select a destination, manage the budget, arrange transportation, and decide activities.',
          situationHindi: 'आपका समूह कॉलेज ट्रिप की योजना बना रहा है। आपको घूमने की जगह, बजट, परिवहन और गतिविधियाँ तय करनी हैं।',
        },
        {
          id: 'sit_3',
          situationNumber: 3,
          situationEnglish: "Your college wants to improve students' English communication skills. Suggest five practical ideas.",
          situationHindi: 'आपका कॉलेज विद्यार्थियों के अंग्रेजी संचार कौशल को बेहतर बनाना चाहता है। पाँच व्यावहारिक सुझाव दीजिए।',
        },
      ] as GDProblemSituation[],
    },
    activity4RoleBased: {
      titleEnglish: 'Activity 4: Role-Based Group Discussion',
      titleHindi: 'भूमिका आधारित समूह चर्चा (Role-Based GD)',
      instructionsEnglish: 'Divide students into groups of five. Assign each student a role. Each student must contribute at least two times.',
      instructionsHindi: 'विद्यार्थियों को 5 के समूहों में बाँटें। प्रत्येक विद्यार्थी को एक भूमिका सौंपें। प्रत्येक विद्यार्थी को कम से कम दो बार अपनी बात रखनी होगी।',
      roles: [
        {
          id: 'role_1',
          studentLabel: 'Student 1',
          roleTitleEnglish: 'Discussion Leader',
          roleTitleHindi: 'चर्चा संचालक',
          responsibilityEnglish: 'Initiates the topic, invites others to speak, and keeps the discussion structured.',
          responsibilityHindi: 'विषय की शुरुआत करता है, दूसरों को बोलने के लिए आमंत्रित करता है और चर्चा को सही दिशा में रखता है।',
        },
        {
          id: 'role_2',
          studentLabel: 'Student 2',
          roleTitleEnglish: 'Supporting Opinion',
          roleTitleHindi: 'समर्थक विचार',
          responsibilityEnglish: 'Agrees with positive arguments and provides reasoning.',
          responsibilityHindi: 'सकारात्मक तर्कों से सहमति जताता है और उनके पक्ष में कारण देता है।',
        },
        {
          id: 'role_3',
          studentLabel: 'Student 3',
          roleTitleEnglish: 'Opposing Opinion',
          roleTitleHindi: 'विरोधी दृष्टिकोण',
          responsibilityEnglish: 'Offers polite counter-arguments, highlights potential drawbacks, or challenges assumptions.',
          responsibilityHindi: 'विनम्रता से विरोधी तर्क प्रस्तुत करता है और संभावित कमियों को रेखांकित करता है।',
        },
        {
          id: 'role_4',
          studentLabel: 'Student 4',
          roleTitleEnglish: 'Example Provider',
          roleTitleHindi: 'उदाहरण प्रस्तुतकर्ता',
          responsibilityEnglish: 'Grounds the discussion in real-world facts, collegiate examples, and case studies.',
          responsibilityHindi: 'वास्तविक जीवन के उदाहरण, आँकड़े और अनुभव साझा करके चर्चा को ठोस बनाता है।',
        },
        {
          id: 'role_5',
          studentLabel: 'Student 5',
          roleTitleEnglish: 'Conclusion Speaker',
          roleTitleHindi: 'निष्कर्ष वक्ता',
          responsibilityEnglish: 'Synthesizes both sides of the debate, thanks participants, and delivers a unified closing summary.',
          responsibilityHindi: 'दोनों पक्षों के विचारों को जोड़कर एक संतुलित निष्कर्ष निकालता है और सभी का धन्यवाद करता है।',
        },
      ] as GDRoleDefinition[],
    },
  },

  section8PracticeTest: {
    headingEnglish: '8. Group Discussion Practice Test',
    headingHindi: 'समूह चर्चा व्यावहारिक परीक्षा',
    badge: 'Final Group Discussion Challenge',
    topicEnglish: 'Should AI Replace Human Teachers?',
    topicHindi: 'क्या AI को मानवीय शिक्षकों की जगह लेनी चाहिए?',
    groupSize: '5 Students per group',
    timeLimitMinutes: 10,
    instructions: [
      'Each student must speak at least twice.',
      'Give at least one example.',
      'Agree or disagree politely.',
      'Listen to other students.',
      'End with a group conclusion.',
    ],
    instructionsHindi: [
      'प्रत्येक विद्यार्थी को कम से कम दो बार बोलना होगा।',
      'कम से कम एक प्रासंगिक उदाहरण दें।',
      'विनम्रतापूर्वक सहमति या असहमति जताएँ।',
      'अन्य विद्यार्थियों की बात ध्यान से सुनें।',
      'एक संतुलित समूह निष्कर्ष के साथ चर्चा समाप्त करें।',
    ],
    questionsToDiscuss: [
      'Can AI explain topics better than human teachers?',
      "Can AI understand students' emotions?",
      'Will AI reduce teaching jobs?',
      'What are the benefits of AI in education?',
      'Can AI and human teachers work together?',
    ],
    questionsToDiscussHindi: [
      'क्या AI मानवीय शिक्षकों से बेहतर विषय समझा सकता है?',
      'क्या AI विद्यार्थियों की भावनाओं को समझ सकता है?',
      'क्या AI शिक्षण क्षेत्र में नौकरियों को कम करेगा?',
      'शिक्षा में AI के क्या लाभ हैं?',
      'क्या AI और शिक्षक मिलकर एक टीम की तरह काम कर सकते हैं?',
    ],
  },
};

