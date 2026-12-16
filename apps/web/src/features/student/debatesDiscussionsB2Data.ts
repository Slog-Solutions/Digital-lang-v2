// Level B2 Upper Intermediate - Debates and Discussions Lesson Data
// Unit: b2_u07_debates

export interface DebateVsDiscussionComparison {
  id: number;
  parameterEnglish: string;
  parameterHindi: string;
  debateEnglish: string;
  debateHindi: string;
  discussionEnglish: string;
  discussionHindi: string;
}

export interface EssentialSkillItem {
  id: number;
  nameEnglish: string;
  nameHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
  exampleSentenceEnglish?: string;
  exampleSentenceHindi?: string;
  iconName: string;
}

export interface DebateSentenceItem {
  id: number;
  category: 'belief' | 'support' | 'disagree' | 'reasoning' | 'counter' | 'conclusion';
  categoryLabel: string;
  sentenceEnglish: string;
  sentenceHindi: string;
}

export interface DiscussionSentenceItem {
  id: number;
  category: 'initiate' | 'ask_opinion' | 'add_point' | 'clarify' | 'alternative' | 'solution';
  categoryLabel: string;
  sentenceEnglish: string;
  sentenceHindi: string;
}

export interface DebateStageItem {
  id: number;
  stageNumber: number;
  titleEnglish: string;
  titleHindi: string;
  descriptionEnglish: string;
  descriptionHindi: string;
  keyPhrases: string[];
}

export interface SampleDebateTurn {
  id: number;
  speaker: string;
  role: 'For the Motion' | 'Against the Motion' | 'Conclusion';
  roleHindi: 'समर्थन में' | 'विरोध में' | 'निष्कर्ष';
  speechEnglish: string;
  speechHindi: string;
  badgeColor: string;
}

export interface GDRoleItem {
  id: number;
  roleEnglish: string;
  roleHindi: string;
  responsibilityEnglish: string;
  responsibilityHindi: string;
  starterPhrase: string;
}

export interface SampleGDTurn {
  id: number;
  speaker: string;
  roleTag: string;
  speechEnglish: string;
  speechHindi: string;
}

export interface TopicItem {
  id: number;
  level: 'Easy' | 'Medium' | 'Hard';
  titleEnglish: string;
  titleHindi: string;
}

export interface ClassroomActivityItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  instructionsEnglish: string[];
  instructionsHindi: string[];
  durationMinutes: number;
  type: 'debate' | 'think_pair_share' | 'agree_disagree' | 'problem_solving';
}

export interface AgreeDisagreeStatement {
  id: number;
  statementEnglish: string;
  statementHindi: string;
  modelArgumentsFor: string;
  modelArgumentsAgainst: string;
}

export interface EvaluationCriterion {
  id: number;
  parameter: string;
  parameterHindi: string;
  whatToEvaluate: string;
  whatToEvaluateHindi: string;
  maxMarks: number;
}

export interface PracticeTaskItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  suggestedMinutes: number;
  type: 'debate' | 'discussion';
  promptEnglish: string;
  promptHindi: string;
  keyPointsGuide: string[];
}

export const DEBATES_DISCUSSIONS_B2_DATA = {
  level: 'CEFR B2 · Upper Intermediate',
  unitId: 'b2_u07_debates',
  title: 'Debates and Discussions',
  hindiTitle: 'वाद-विवाद और चर्चा',
  subheading: 'Master formal argumentation, counter-rebuttal, conversational negotiation, consensus building, classroom activities, and professional speaking evaluation.',

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Debates and Discussions Masterclass (वाद-विवाद और चर्चा)',
    hindiTitle: 'वाद-विवाद और समूह चर्चा मास्टरक्लास',
    description: 'Master how to construct convincing formal arguments, deliver impactful opening statements, execute sharp rebuttals, maintain respectful tone, and build consensus in group discussions.',
    primarySrc: '/videos/Debates and Discussions final.mp4',
    secondarySrc: '/videos/debates_and_discussions_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    durationText: '19:45 min',
    tag: 'Formal Argumentation & Rhetoric',
  },

  // ── SECTION 1: WHAT IS A DEBATE? ──
  debateDefinition: {
    english: 'A debate is a formal discussion in which two groups or individuals express opposite opinions about a particular topic. One side supports the topic, while the other side disagrees with it. Both sides give reasons, examples, and facts to support their arguments.',
    hindi: 'Debate (वाद-विवाद) एक औपचारिक चर्चा है जिसमें दो व्यक्ति या समूह किसी विशेष विषय पर अपने विपरीत विचार प्रस्तुत करते हैं। एक पक्ष विषय के समर्थन में बोलता है, जबकि दूसरा पक्ष उसका विरोध करता है। दोनों पक्ष अपने विचारों को सही साबित करने के लिए कारण, उदाहरण और तथ्य देते हैं।',
    exampleTopic: {
      topicEnglish: 'Should students use mobile phones in college?',
      topicHindi: 'क्या विद्यार्थियों को कॉलेज में मोबाइल फोन का उपयोग करना चाहिए?',
      forEnglish: 'Mobile phones help students learn and communicate.',
      forHindi: 'मोबाइल फोन विद्यार्थियों को सीखने और संवाद करने में मदद करते हैं।',
      againstEnglish: 'Mobile phones distract students during lectures.',
      againstHindi: 'मोबाइल फोन व्याख्यान (lectures) के दौरान विद्यार्थियों का ध्यान भटकाते हैं।',
    },
  },

  // ── SECTION 2: WHAT IS A DISCUSSION? ──
  discussionDefinition: {
    english: 'A discussion is a conversation in which two or more people share their ideas, opinions, and knowledge about a particular topic. The main purpose is to understand different viewpoints, exchange information, and find possible solutions.',
    hindi: 'Discussion (चर्चा) एक बातचीत है जिसमें दो या दो से अधिक लोग किसी विषय पर अपने विचार, राय और जानकारी साझा करते हैं। इसका मुख्य उद्देश्य अलग-अलग विचारों को समझना, जानकारी का आदान-प्रदान करना और संभावित समाधान खोजना होता है।',
    exampleTopic: {
      topicEnglish: 'How can we improve our college?',
      topicHindi: 'हम अपने कॉलेज को कैसे बेहतर बना सकते हैं?',
      discussionPoints: [
        { id: 1, english: 'Better classroom facilities.', hindi: 'बेहतर कक्षा सुविधाएँ।' },
        { id: 2, english: 'More practical classes.', hindi: 'अधिक व्यावहारिक कक्षाएँ।' },
        { id: 3, english: 'Sports and cultural activities.', hindi: 'खेल और सांस्कृतिक गतिविधियाँ।' },
        { id: 4, english: 'Better library facilities.', hindi: 'बेहतर पुस्तकालय सुविधाएँ।' },
      ],
    },
  },

  // ── SECTION 3: DIFFERENCE BETWEEN DEBATE AND DISCUSSION ──
  comparison: [
    {
      id: 1,
      parameterEnglish: 'Viewpoints & Sides',
      parameterHindi: 'पक्ष और दृष्टिकोण',
      debateEnglish: 'Two opposite sides present their views.',
      debateHindi: 'दो विपरीत पक्ष अपने विचार रखते हैं।',
      discussionEnglish: 'Everyone can share different ideas.',
      discussionHindi: 'सभी लोग अलग-अलग विचार रख सकते हैं।',
    },
    {
      id: 2,
      parameterEnglish: 'Core Aim & Goal',
      parameterHindi: 'मुख्य उद्देश्य',
      debateEnglish: 'The aim is to support or oppose an argument.',
      debateHindi: 'उद्देश्य किसी विचार का समर्थन या विरोध करना है।',
      discussionEnglish: 'The aim is to understand and exchange ideas.',
      discussionHindi: 'उद्देश्य विचारों को समझना और साझा करना है।',
    },
    {
      id: 3,
      parameterEnglish: 'Structure & Rules',
      parameterHindi: 'नियम और समय सीमा',
      debateEnglish: 'Usually follows formal rules and time limits.',
      debateHindi: 'इसमें सामान्यतः नियम और समय सीमा होती है।',
      discussionEnglish: 'May be formal or informal.',
      discussionHindi: 'यह औपचारिक या अनौपचारिक हो सकती है।',
    },
    {
      id: 4,
      parameterEnglish: 'Dynamics & Attitude',
      parameterHindi: 'दृष्टिकोण और शैली',
      debateEnglish: 'Participants defend their positions.',
      debateHindi: 'प्रतिभागी अपने पक्ष का बचाव करते हैं।',
      discussionEnglish: 'Participants listen and build on ideas.',
      discussionHindi: 'प्रतिभागी दूसरों के विचार सुनते और आगे बढ़ाते हैं।',
    },
  ] as DebateVsDiscussionComparison[],

  // ── SECTION 4: 6 IMPORTANT SKILLS REQUIRED ──
  skills: [
    {
      id: 1,
      nameEnglish: '1. Communication Skills',
      nameHindi: 'बातचीत करने का कौशल',
      explanationEnglish: 'Express your thoughts clearly and confidently.',
      explanationHindi: 'अपने विचारों को स्पष्टता और आत्मविश्वास के साथ व्यक्त करें।',
      exampleSentenceEnglish: 'I would like to share my opinion on this topic.',
      exampleSentenceHindi: 'मैं इस विषय पर अपनी राय साझा करना चाहूँगा।',
      iconName: 'MessageSquare',
    },
    {
      id: 2,
      nameEnglish: '2. Listening Skills',
      nameHindi: 'सुनने का कौशल',
      explanationEnglish: 'Listen carefully to other participants before responding.',
      explanationHindi: 'जवाब देने से पहले दूसरे प्रतिभागियों की बात ध्यान से सुनें।',
      exampleSentenceEnglish: 'I understand your point, but I have a different opinion.',
      exampleSentenceHindi: 'मैं आपकी बात समझता हूँ, लेकिन मेरी राय अलग है।',
      iconName: 'Headphones',
    },
    {
      id: 3,
      nameEnglish: '3. Critical Thinking',
      nameHindi: 'आलोचनात्मक सोच',
      explanationEnglish: 'Think logically and examine the reasons behind different opinions.',
      explanationHindi: 'तार्किक रूप से सोचें और अलग-अलग विचारों के पीछे दिए गए कारणों को समझें।',
      exampleSentenceEnglish: 'We should consider both the advantages and disadvantages.',
      exampleSentenceHindi: 'हमें इसके फायदे और नुकसान दोनों पर विचार करना चाहिए।',
      iconName: 'Brain',
    },
    {
      id: 4,
      nameEnglish: '4. Confidence',
      nameHindi: 'आत्मविश्वास',
      explanationEnglish: 'Speak without fear and present your ideas confidently.',
      explanationHindi: 'बिना डर के बोलें और अपने विचार आत्मविश्वास के साथ प्रस्तुत करें।',
      iconName: 'ShieldCheck',
    },
    {
      id: 5,
      nameEnglish: '5. Respect for Others',
      nameHindi: 'दूसरों के प्रति सम्मान',
      explanationEnglish: "Respect other people's opinions, even when you disagree.",
      explanationHindi: 'दूसरों की राय का सम्मान करें, भले ही आप उनसे सहमत न हों।',
      iconName: 'HeartHandshake',
    },
    {
      id: 6,
      nameEnglish: '6. Logical Reasoning',
      nameHindi: 'तार्किक तर्क',
      explanationEnglish: 'Support your opinions with examples, facts, and logical explanations.',
      explanationHindi: 'अपने विचारों का समर्थन उदाहरणों, तथ्यों और तार्किक स्पष्टीकरण से करें।',
      iconName: 'CheckCheck',
    },
  ] as EssentialSkillItem[],

  // ── SECTION 5: USEFUL ENGLISH SENTENCES FOR DEBATES (14) ──
  debateSentences: [
    { id: 1, category: 'belief', categoryLabel: 'Stating Belief', sentenceEnglish: 'I strongly believe that...', sentenceHindi: 'मेरा दृढ़ विश्वास है कि...' },
    { id: 2, category: 'belief', categoryLabel: 'Giving Opinion', sentenceEnglish: 'In my opinion...', sentenceHindi: 'मेरी राय में...' },
    { id: 3, category: 'support', categoryLabel: 'Supporting Motion', sentenceEnglish: 'I would like to support this statement.', sentenceHindi: 'मैं इस कथन का समर्थन करना चाहूँगा।' },
    { id: 4, category: 'disagree', categoryLabel: 'Disagreeing', sentenceEnglish: 'I disagree with this statement.', sentenceHindi: 'मैं इस कथन से असहमत हूँ।' },
    { id: 5, category: 'reasoning', categoryLabel: 'Explaining', sentenceEnglish: 'Let me explain my point.', sentenceHindi: 'मुझे अपनी बात समझाने दीजिए।' },
    { id: 6, category: 'reasoning', categoryLabel: 'Listing Reasons', sentenceEnglish: 'There are several reasons for this.', sentenceHindi: 'इसके कई कारण हैं।' },
    { id: 7, category: 'reasoning', categoryLabel: 'Giving Examples', sentenceEnglish: 'For example...', sentenceHindi: 'उदाहरण के लिए...' },
    { id: 8, category: 'reasoning', categoryLabel: 'Citing Understanding', sentenceEnglish: 'According to my understanding...', sentenceHindi: 'मेरी समझ के अनुसार...' },
    { id: 9, category: 'counter', categoryLabel: 'Challenging Point', sentenceEnglish: 'I would like to challenge this argument.', sentenceHindi: 'मैं इस तर्क को चुनौती देना चाहूँगा।' },
    { id: 10, category: 'counter', categoryLabel: 'Alternative View', sentenceEnglish: 'On the other hand...', sentenceHindi: 'दूसरी ओर...' },
    { id: 11, category: 'counter', categoryLabel: 'Expanding Scope', sentenceEnglish: 'We should also consider...', sentenceHindi: 'हमें इस पर भी विचार करना चाहिए।' },
    { id: 12, category: 'disagree', categoryLabel: 'Polite Disagreement', sentenceEnglish: 'I respect your opinion, but...', sentenceHindi: 'मैं आपकी राय का सम्मान करता हूँ, लेकिन...' },
    { id: 13, category: 'support', categoryLabel: 'Total Agreement', sentenceEnglish: 'I completely agree with this point.', sentenceHindi: 'मैं इस बात से पूरी तरह सहमत हूँ।' },
    { id: 14, category: 'conclusion', categoryLabel: 'Concluding', sentenceEnglish: 'I would like to conclude by saying...', sentenceHindi: 'मैं अपनी बात समाप्त करते हुए कहना चाहूँगा कि...' },
  ] as DebateSentenceItem[],

  // ── SECTION 6: USEFUL ENGLISH SENTENCES FOR DISCUSSIONS (12) ──
  discussionSentences: [
    { id: 1, category: 'initiate', categoryLabel: 'Starting Discussion', sentenceEnglish: "Let's discuss this topic.", sentenceHindi: 'आइए इस विषय पर चर्चा करें।' },
    { id: 2, category: 'ask_opinion', categoryLabel: 'Inviting Views', sentenceEnglish: 'What do you think about this?', sentenceHindi: 'आप इसके बारे में क्या सोचते हैं?' },
    { id: 3, category: 'add_point', categoryLabel: 'Adding Value', sentenceEnglish: 'I would like to add something.', sentenceHindi: 'मैं कुछ और जोड़ना चाहूँगा।' },
    { id: 4, category: 'add_point', categoryLabel: 'Acknowledging', sentenceEnglish: "That's a good point.", sentenceHindi: 'यह एक अच्छा विचार है।' },
    { id: 5, category: 'clarify', categoryLabel: 'Asking Clarification', sentenceEnglish: 'Could you explain that further?', sentenceHindi: 'क्या आप इसे और समझा सकते हैं?' },
    { id: 6, category: 'ask_opinion', categoryLabel: 'Seeking Suggestions', sentenceEnglish: 'Does anyone have another suggestion?', sentenceHindi: 'क्या किसी के पास कोई और सुझाव है?' },
    { id: 7, category: 'alternative', categoryLabel: 'New Perspective', sentenceEnglish: 'I have a different perspective.', sentenceHindi: 'मेरा दृष्टिकोण थोड़ा अलग है।' },
    { id: 8, category: 'alternative', categoryLabel: 'New Angle', sentenceEnglish: 'Can we look at another aspect?', sentenceHindi: 'क्या हम दूसरे पहलू पर विचार कर सकते हैं?' },
    { id: 9, category: 'solution', categoryLabel: 'Finding Solutions', sentenceEnglish: "Let's find a possible solution.", sentenceHindi: 'आइए एक संभावित समाधान खोजें।' },
    { id: 10, category: 'solution', categoryLabel: 'Summarising', sentenceEnglish: 'To summarise our discussion...', sentenceHindi: 'हमारी चर्चा का सारांश यह है...' },
    { id: 11, category: 'solution', categoryLabel: 'Consensus Building', sentenceEnglish: 'We seem to agree that...', sentenceHindi: 'ऐसा लगता है कि हम इस बात से सहमत हैं कि...' },
    { id: 12, category: 'ask_opinion', categoryLabel: 'Inclusive Turn-taking', sentenceEnglish: "Let's hear everyone's opinion.", sentenceHindi: 'आइए सभी की राय सुनते हैं।' },
  ] as DiscussionSentenceItem[],

  // ── SECTION 7: HOW TO CONDUCT A DEBATE (5 STAGES) ──
  debateStages: [
    {
      id: 1,
      stageNumber: 1,
      titleEnglish: '1. Introduction',
      titleHindi: 'परिचय',
      descriptionEnglish: 'Introduce the topic and explain your position clearly to the audience and adjudicators.',
      descriptionHindi: 'विषय का परिचय दें और अपना पक्ष स्पष्ट करें।',
      keyPhrases: ['Good morning esteemed judges...', 'Today we stand firmly for/against...'],
    },
    {
      id: 2,
      stageNumber: 2,
      titleEnglish: '2. Opening Statement',
      titleHindi: 'प्रारंभिक वक्तव्य',
      descriptionEnglish: 'State your motion stance and outline the 2-3 core pillars of your argument.',
      descriptionHindi: 'बताएँ कि आप विषय के समर्थन में हैं या विरोध में और मुख्य कारण रेखांकित करें।',
      keyPhrases: ['Our first contention is that...', 'We strongly advocate that...'],
    },
    {
      id: 3,
      stageNumber: 3,
      titleEnglish: '3. Arguments',
      titleHindi: 'तर्क एवं साक्ष्य',
      descriptionEnglish: 'Present reasons, empirical facts, credible data, and real-life examples.',
      descriptionHindi: 'अपने कारण, तथ्य और ठोस उदाहरण प्रस्तुत करें।',
      keyPhrases: ['The evidence clearly shows...', 'Consider this concrete example...'],
    },
    {
      id: 4,
      stageNumber: 4,
      titleEnglish: '4. Rebuttal',
      titleHindi: 'विरोधी तर्क का जवाब',
      descriptionEnglish: 'Directly address and dismantle the counter-arguments presented by the opposition.',
      descriptionHindi: 'दूसरे पक्ष द्वारा दिए गए तर्कों का सम्मानपूर्वक जवाब दें और उनकी कमजोरियों को उजागर करें।',
      keyPhrases: ['While the opposition argues that..., the reality is...', 'That claim overlooks...'],
    },
    {
      id: 5,
      stageNumber: 5,
      titleEnglish: '5. Conclusion',
      titleHindi: 'निष्कर्ष',
      descriptionEnglish: 'Summarise your main points, reinforce your primary message, and finish with conviction.',
      descriptionHindi: 'अपने मुख्य विचारों का सारांश दें और आत्मविश्वास से अपनी बात समाप्त करें।',
      keyPhrases: ['In conclusion, the facts indisputably prove...', 'Thank you for your time.'],
    },
  ] as DebateStageItem[],

  // ── SECTION 8: SAMPLE DEBATE SCRIPT ──
  sampleDebate: {
    topicEnglish: 'Online Education is Better Than Classroom Education.',
    topicHindi: 'ऑनलाइन शिक्षा, कक्षा में होने वाली शिक्षा से बेहतर है।',
    turns: [
      {
        id: 1,
        speaker: 'Student A (For the Motion)',
        role: 'For the Motion',
        roleHindi: 'समर्थन में',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        speechEnglish:
          'Good morning everyone. I strongly believe that online education is better than traditional classroom education. It allows students to learn from anywhere and saves travel time. Students can also watch recorded lectures whenever they need.',
        speechHindi:
          'सभी को सुप्रभात। मेरा दृढ़ विश्वास है कि ऑनलाइन शिक्षा पारंपरिक कक्षा शिक्षा से बेहतर है। यह विद्यार्थियों को कहीं से भी पढ़ने की सुविधा देती है और यात्रा का समय बचाती है। विद्यार्थी आवश्यकता पड़ने पर रिकॉर्ड किए गए लेक्चर भी देख सकते हैं।',
      },
      {
        id: 2,
        speaker: 'Student B (Against the Motion)',
        role: 'Against the Motion',
        roleHindi: 'विरोध में',
        badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
        speechEnglish:
          'I respect your opinion, but I disagree. Classroom education provides direct interaction between teachers and students. Students can ask questions immediately and participate in group activities. Online education may also create problems due to poor internet connectivity.',
        speechHindi:
          'मैं आपकी राय का सम्मान करता हूँ, लेकिन मैं असहमत हूँ। कक्षा में होने वाली शिक्षा शिक्षकों और विद्यार्थियों के बीच सीधा संवाद प्रदान करती है। विद्यार्थी तुरंत प्रश्न पूछ सकते हैं और समूह गतिविधियों में भाग ले सकते हैं। खराब इंटरनेट कनेक्टिविटी के कारण ऑनलाइन शिक्षा में समस्याएँ भी आ सकती हैं।',
      },
      {
        id: 3,
        speaker: 'Student A (Rebuttal)',
        role: 'For the Motion',
        roleHindi: 'समर्थन में',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        speechEnglish:
          'That is a valid point. However, online education provides flexibility for students who cannot attend classes physically.',
        speechHindi:
          'यह एक सही बात है। हालाँकि, ऑनलाइन शिक्षा उन विद्यार्थियों को सुविधा प्रदान करती है जो व्यक्तिगत रूप से कक्षा में उपस्थित नहीं हो सकते।',
      },
      {
        id: 4,
        speaker: 'Student B (Rebuttal)',
        role: 'Against the Motion',
        roleHindi: 'विरोध में',
        badgeColor: 'bg-rose-100 text-rose-800 border-rose-300',
        speechEnglish:
          'I agree that flexibility is useful, but education is not only about receiving information. It also involves discipline, teamwork, communication, and practical learning.',
        speechHindi:
          'मैं सहमत हूँ कि सुविधा उपयोगी है, लेकिन शिक्षा केवल जानकारी प्राप्त करने के बारे में नहीं है। इसमें अनुशासन, टीमवर्क, बातचीत और व्यावहारिक शिक्षा भी शामिल हैं।',
      },
      {
        id: 5,
        speaker: 'Adjudicator / Moderator (Conclusion)',
        role: 'Conclusion',
        roleHindi: 'निष्कर्ष',
        badgeColor: 'bg-student-soft text-student-primary border-student-primary/30',
        speechEnglish:
          "Both sides have presented valid arguments. Online education offers flexibility, while classroom education provides direct interaction and practical experience. The best learning method may depend on students' needs and the subject being taught.",
        speechHindi:
          'दोनों पक्षों ने सही तर्क प्रस्तुत किए हैं। ऑनलाइन शिक्षा सुविधा प्रदान करती है, जबकि कक्षा में होने वाली शिक्षा सीधा संवाद और व्यावहारिक अनुभव देती है। सीखने का सबसे अच्छा तरीका विद्यार्थियों की आवश्यकताओं और पढ़ाए जाने वाले विषय पर निर्भर कर सकता है।',
      },
    ] as SampleDebateTurn[],
  },

  // ── SECTION 9: HOW TO CONDUCT A GROUP DISCUSSION (GD) ──
  groupDiscussionGuide: {
    definitionEnglish:
      'A Group Discussion is an activity in which a small group of people discuss a topic, share their opinions, and try to reach a common understanding or conclusion.',
    definitionHindi:
      'Group Discussion (समूह चर्चा) एक ऐसी गतिविधि है जिसमें कुछ लोग किसी विषय पर चर्चा करते हैं, अपनी राय साझा करते हैं और एक सामान्य समझ या निष्कर्ष तक पहुँचने का प्रयास करते हैं।',
    roles: [
      {
        id: 1,
        roleEnglish: 'Initiator',
        roleHindi: 'चर्चा शुरू करने वाला',
        responsibilityEnglish: 'Starts the discussion and sets the objective.',
        responsibilityHindi: 'चर्चा शुरू करता है और विषय को परिभाषित करता है।',
        starterPhrase: 'Good morning everyone. Today, we are going to discuss...',
      },
      {
        id: 2,
        roleEnglish: 'Participant',
        roleHindi: 'सहभागी',
        responsibilityEnglish: 'Shares ideas, personal perspectives, and opinions.',
        responsibilityHindi: 'विचार और राय साझा करता है।',
        starterPhrase: 'In my view, the key factor to consider is...',
      },
      {
        id: 3,
        roleEnglish: 'Supporter',
        roleHindi: 'समर्थक',
        responsibilityEnglish: 'Adds real-life examples and supporting points to strengthen ideas.',
        responsibilityHindi: 'उदाहरण और सहायक तर्क देता है।',
        starterPhrase: 'Building on what was just mentioned, consider...',
      },
      {
        id: 4,
        roleEnglish: 'Questioner',
        roleHindi: 'प्रश्नकर्ता',
        responsibilityEnglish: 'Asks relevant questions to deepen the discussion.',
        responsibilityHindi: 'संबंधित प्रश्न पूछता है और नए पहलुओं पर विचार करवाता है।',
        starterPhrase: 'Could you clarify how this would work in practice?',
      },
      {
        id: 5,
        roleEnglish: 'Summariser',
        roleHindi: 'निष्कर्ष प्रस्तुतकर्ता',
        responsibilityEnglish: 'Summarises the discussion and highlights consensus.',
        responsibilityHindi: 'चर्चा का सारांश बताता है और सहमति के बिंदु रेखांकित करता है।',
        starterPhrase: 'To summarise our discussion today, we have observed that...',
      },
    ] as GDRoleItem[],

    sampleGD: {
      topicEnglish: 'Should College Students Learn Practical Skills Along with Academic Subjects?',
      topicHindi: 'क्या कॉलेज के विद्यार्थियों को शैक्षणिक विषयों के साथ व्यावहारिक कौशल भी सीखने चाहिए?',
      turns: [
        {
          id: 1,
          speaker: 'Student 1 (Initiator)',
          roleTag: 'Initiator',
          speechEnglish:
            'Good morning everyone. Today, we are going to discuss whether college students should learn practical skills along with academic subjects. In my opinion, practical skills are equally important because they prepare students for real-world challenges.',
          speechHindi:
            'सभी को सुप्रभात। आज हम चर्चा करेंगे कि क्या कॉलेज के विद्यार्थियों को शैक्षणिक विषयों के साथ व्यावहारिक कौशल भी सीखने चाहिए। मेरी राय में व्यावहारिक कौशल भी उतने ही महत्वपूर्ण हैं क्योंकि ये विद्यार्थियों को वास्तविक जीवन की चुनौतियों के लिए तैयार करते हैं।',
        },
        {
          id: 2,
          speaker: 'Student 2 (Participant)',
          roleTag: 'Participant',
          speechEnglish:
            'I completely agree. Students may have theoretical knowledge, but practical experience helps them apply that knowledge in real situations.',
          speechHindi:
            'मैं पूरी तरह सहमत हूँ। विद्यार्थियों के पास सैद्धांतिक ज्ञान हो सकता है, लेकिन व्यावहारिक अनुभव उन्हें उस ज्ञान का वास्तविक परिस्थितियों में उपयोग करना सिखाता है।',
        },
        {
          id: 3,
          speaker: 'Student 3 (Supporter)',
          roleTag: 'Supporter',
          speechEnglish:
            'I would like to add that communication skills, teamwork, and problem-solving are also important for professional success.',
          speechHindi:
            'मैं यह जोड़ना चाहूँगा कि व्यावसायिक सफलता के लिए बातचीत का कौशल, टीमवर्क और समस्या हल करने की क्षमता भी महत्वपूर्ण हैं।',
        },
        {
          id: 4,
          speaker: 'Student 4 (Questioner/Analyst)',
          roleTag: 'Questioner',
          speechEnglish:
            'I agree with both points. However, colleges should provide proper facilities and enough time for practical training.',
          speechHindi:
            'मैं दोनों बातों से सहमत हूँ। हालाँकि, कॉलेजों को व्यावहारिक प्रशिक्षण के लिए उचित सुविधाएँ और पर्याप्त समय प्रदान करना चाहिए।',
        },
        {
          id: 5,
          speaker: 'Student 5 (Summariser)',
          roleTag: 'Summariser',
          speechEnglish:
            'To summarise our discussion, academic knowledge and practical skills are both important. Colleges should combine classroom learning with practical activities to prepare students for future careers.',
          speechHindi:
            'हमारी चर्चा का सारांश यह है कि शैक्षणिक ज्ञान और व्यावहारिक कौशल दोनों महत्वपूर्ण हैं। कॉलेजों को विद्यार्थियों को भविष्य के करियर के लिए तैयार करने हेतु कक्षा में पढ़ाई के साथ व्यावहारिक गतिविधियाँ भी शामिल करनी चाहिए।',
        },
      ] as SampleGDTurn[],
    },
  },

  // ── SECTION 10: IMPORTANT DEBATE AND GD TOPICS (24) ──
  topics: {
    instructionEnglish: 'Use these vetted topics for continuous simulation and classroom debates in your English Language Lab.',
    instructionHindi: 'नीचे दिए गए विषय English Language Lab में अभ्यास के लिए उपयोग किए जा सकते हैं।',
    easy: [
      { id: 1, level: 'Easy', titleEnglish: 'Is mobile phone useful for students?', titleHindi: 'क्या मोबाइल फोन विद्यार्थियों के लिए उपयोगी है?' },
      { id: 2, level: 'Easy', titleEnglish: 'Importance of Reading Books', titleHindi: 'किताबें पढ़ने का महत्व।' },
      { id: 3, level: 'Easy', titleEnglish: 'Online Shopping vs Offline Shopping', titleHindi: 'ऑनलाइन खरीदारी बनाम ऑफलाइन खरीदारी।' },
      { id: 4, level: 'Easy', titleEnglish: 'Importance of Sports in Education', titleHindi: 'शिक्षा में खेलों का महत्व।' },
      { id: 5, level: 'Easy', titleEnglish: 'Should Students Wear Uniforms?', titleHindi: 'क्या विद्यार्थियों को यूनिफॉर्म पहननी चाहिए?' },
      { id: 6, level: 'Easy', titleEnglish: 'Importance of English in Daily Life', titleHindi: 'दैनिक जीवन में अंग्रेजी का महत्व।' },
      { id: 7, level: 'Easy', titleEnglish: 'Village Life vs City Life', titleHindi: 'गाँव का जीवन बनाम शहर का जीवन।' },
      { id: 8, level: 'Easy', titleEnglish: 'Is Homework Necessary?', titleHindi: 'क्या गृहकार्य आवश्यक है?' },
    ] as TopicItem[],

    medium: [
      { id: 9, level: 'Medium', titleEnglish: 'Social Media: Advantages and Disadvantages', titleHindi: 'सोशल मीडिया: फायदे और नुकसान।' },
      { id: 10, level: 'Medium', titleEnglish: 'Online Education vs Traditional Education', titleHindi: 'ऑनलाइन शिक्षा बनाम पारंपरिक शिक्षा।' },
      { id: 11, level: 'Medium', titleEnglish: 'Should College Attendance Be Compulsory?', titleHindi: 'क्या कॉलेज में उपस्थिति अनिवार्य होनी चाहिए?' },
      { id: 12, level: 'Medium', titleEnglish: 'Artificial Intelligence in Education', titleHindi: 'शिक्षा में आर्टिफिशियल इंटेलिजेंस।' },
      { id: 13, level: 'Medium', titleEnglish: 'Work from Home vs Office Work', titleHindi: 'घर से काम बनाम ऑफिस में काम।' },
      { id: 14, level: 'Medium', titleEnglish: 'Is Technology Making People Lazy?', titleHindi: 'क्या तकनीक लोगों को आलसी बना रही है?' },
      { id: 15, level: 'Medium', titleEnglish: 'Importance of Women Empowerment', titleHindi: 'महिला सशक्तिकरण का महत्व।' },
      { id: 16, level: 'Medium', titleEnglish: 'Are Examinations the Best Way to Evaluate Students?', titleHindi: 'क्या परीक्षाएँ विद्यार्थियों के मूल्यांकन का सबसे अच्छा तरीका हैं?' },
    ] as TopicItem[],

    hard: [
      { id: 17, level: 'Hard', titleEnglish: 'Will Artificial Intelligence Replace Human Jobs?', titleHindi: 'क्या AI मानव नौकरियों की जगह लेगा?' },
      { id: 18, level: 'Hard', titleEnglish: 'Should Social Media Be Regulated?', titleHindi: 'क्या सोशल मीडिया को नियंत्रित किया जाना चाहिए?' },
      { id: 19, level: 'Hard', titleEnglish: 'Is Economic Growth More Important Than Environmental Protection?', titleHindi: 'क्या आर्थिक विकास पर्यावरण संरक्षण से अधिक महत्वपूर्ण है?' },
      { id: 20, level: 'Hard', titleEnglish: 'Can Technology Solve All Human Problems?', titleHindi: 'क्या तकनीक सभी मानवीय समस्याओं को हल कर सकती है?' },
      { id: 21, level: 'Hard', titleEnglish: 'Is Privacy Possible in the Digital Age?', titleHindi: 'क्या डिजिटल युग में निजता संभव है?' },
      { id: 22, level: 'Hard', titleEnglish: 'Should Higher Education Be Completely Free?', titleHindi: 'क्या उच्च शिक्षा पूरी तरह मुफ्त होनी चाहिए?' },
      { id: 23, level: 'Hard', titleEnglish: 'Does Competition Improve Performance or Create Stress?', titleHindi: 'क्या प्रतिस्पर्धा प्रदर्शन सुधारती है या तनाव पैदा करती है?' },
      { id: 24, level: 'Hard', titleEnglish: 'Is Artificial Intelligence a Threat or an Opportunity?', titleHindi: 'क्या आर्टिफिशियल इंटेलिजेंस खतरा है या अवसर?' },
    ] as TopicItem[],
  },

  // ── SECTION 11: CLASSROOM ACTIVITIES & PRACTICE (4) ──
  classroomActivities: {
    act1: {
      id: 1,
      titleEnglish: 'Activity 1: One-Minute Debate',
      titleHindi: 'गतिविधि 1: एक मिनट का वाद-विवाद',
      instructionsEnglish: [
        'Divide students into two groups (For vs Against).',
        'Give them one focused debate topic.',
        'One group speaks in favour and the other against.',
        'Give each student exactly 60 seconds to present their sharpest argument.',
      ],
      instructionsHindi: [
        'विद्यार्थियों को दो समूहों में बाँटें।',
        'उन्हें एक विषय दें।',
        'एक समूह समर्थन में और दूसरा विरोध में बोले।',
        'प्रत्येक विद्यार्थी को अपना तर्क प्रस्तुत करने के लिए एक मिनट दें।',
      ],
      durationSeconds: 60,
    },

    act2: {
      id: 2,
      titleEnglish: 'Activity 2: Think, Pair and Share',
      titleHindi: 'गतिविधि 2: सोचें, जोड़ी बनाएँ और साझा करें',
      stepsEnglish: [
        '1. Give students a discussion topic.',
        '2. Give them two minutes of silent thinking time.',
        '3. Ask them to discuss with a peer partner for 3 minutes.',
        '4. Ask student pairs to share their consolidated ideas with the entire class.',
      ],
      stepsHindi: [
        '1. विद्यार्थियों को चर्चा का विषय दें।',
        '2. सोचने के लिए दो मिनट दें।',
        '3. उन्हें अपने साथी के साथ चर्चा करने को कहें।',
        '4. उन्हें कक्षा के साथ अपने विचार साझा करने को कहें।',
      ],
      durationSeconds: 120,
    },

    act3: {
      id: 3,
      titleEnglish: 'Activity 3: Agree or Disagree',
      titleHindi: 'गतिविधि 3: सहमत या असहमत',
      instructionEnglish: 'Teacher reads a statement. Students must say whether they agree or disagree and explain their logical reasons.',
      instructionHindi: 'शिक्षक एक कथन पढ़ेंगे। विद्यार्थी बताएँगे कि वे सहमत हैं या असहमत और इसका कारण भी समझाएँगे।',
      statements: [
        {
          id: 1,
          statementEnglish: 'Money can buy happiness.',
          statementHindi: 'पैसा खुशी खरीद सकता है।',
          modelArgumentsFor: 'Money provides security, healthcare, comfort, and opportunities for loved ones.',
          modelArgumentsAgainst: 'True contentment stems from relationships, health, inner peace, and purpose, which cannot be purchased.',
        },
        {
          id: 2,
          statementEnglish: 'Everyone should learn English.',
          statementHindi: 'सभी को अंग्रेजी सीखनी चाहिए।',
          modelArgumentsFor: 'English is the global lingua franca for science, business, international relations, and the internet.',
          modelArgumentsAgainst: 'Native languages preserve cultural identity; translations and localized tools make multilingualism viable.',
        },
        {
          id: 3,
          statementEnglish: 'Marks are more important than skills.',
          statementHindi: 'अंक कौशल से अधिक महत्वपूर्ण हैं।',
          modelArgumentsFor: 'Marks open doors to university admissions and initial screening rounds in competitive exams.',
          modelArgumentsAgainst: 'Real-world employment and long-term career growth demand problem-solving, communication, and execution skills.',
        },
        {
          id: 4,
          statementEnglish: 'Technology has made life easier.',
          statementHindi: 'तकनीक ने जीवन को आसान बनाया है।',
          modelArgumentsFor: 'Instant communication, medical automation, remote work, and instant access to global information.',
          modelArgumentsAgainst: 'Information overload, physical inactivity, mental health strain, and digital distractions.',
        },
        {
          id: 5,
          statementEnglish: 'Experience is more important than education.',
          statementHindi: 'अनुभव शिक्षा से अधिक महत्वपूर्ण है।',
          modelArgumentsFor: 'Direct on-the-job practice teaches tacit problem-solving and adaptability that textbooks cannot teach.',
          modelArgumentsAgainst: 'Formal education provides the conceptual foundation and critical frameworks required to understand complex systems.',
        },
      ] as AgreeDisagreeStatement[],
    },

    act4: {
      id: 4,
      titleEnglish: 'Activity 4: Problem-Solving Discussion',
      titleHindi: 'गतिविधि 4: समस्या-समाधान चर्चा',
      situationEnglish:
        "Situation: Your college wants to improve students' English-speaking skills, but many students are afraid of speaking English due to fear of making mistakes.",
      situationHindi:
        'स्थिति: आपका कॉलेज विद्यार्थियों की अंग्रेजी बोलने की क्षमता सुधारना चाहता है, लेकिन बहुत से विद्यार्थी अंग्रेजी बोलने से डरते हैं।',
      questions: [
        { id: 1, qEnglish: 'Why are students afraid of speaking English?', qHindi: 'विद्यार्थी अंग्रेजी बोलने से क्यों डरते हैं?' },
        { id: 2, qEnglish: 'How can teachers help them build confidence?', qHindi: 'शिक्षक उनकी मदद कैसे कर सकते हैं?' },
        { id: 3, qEnglish: 'Should colleges organise daily speaking activities?', qHindi: 'क्या कॉलेजों को प्रतिदिन Speaking Activities आयोजित करनी चाहिए?' },
        { id: 4, qEnglish: 'How can students practise outside the classroom?', qHindi: 'विद्यार्थी कक्षा के बाहर कैसे अभ्यास कर सकते हैं?' },
        { id: 5, qEnglish: 'What is the single best solution?', qHindi: 'सबसे अच्छा समाधान क्या है?' },
      ],
    },
  },

  // ── SECTION 12: EVALUATION CRITERIA FOR TEACHERS (10 PARAMETERS = 100 MARKS) ──
  evaluationCriteria: [
    { id: 1, parameter: 'Fluency', parameterHindi: 'धाराप्रवाह क्षमता', whatToEvaluate: 'Smooth and continuous speaking without unnatural pauses', whatToEvaluateHindi: 'स्वाभाविक गति और बिना रुकावट के बोलना', maxMarks: 10 },
    { id: 2, parameter: 'Pronunciation', parameterHindi: 'उच्चारण', whatToEvaluate: 'Clear pronunciation, word stress, and intelligible articulation', whatToEvaluateHindi: 'स्पष्ट और सही उच्चारण', maxMarks: 10 },
    { id: 3, parameter: 'Vocabulary', parameterHindi: 'शब्दावली', whatToEvaluate: 'Appropriate word usage and topical vocabulary', whatToEvaluateHindi: 'उचित और समृद्ध शब्दों का प्रयोग', maxMarks: 10 },
    { id: 4, parameter: 'Grammar', parameterHindi: 'व्याकरण', whatToEvaluate: 'Correct sentence formation, tenses, and structural coherence', whatToEvaluateHindi: 'सही वाक्य रचना और व्याकरण', maxMarks: 10 },
    { id: 5, parameter: 'Confidence', parameterHindi: 'आत्मविश्वास', whatToEvaluate: 'Speaking without hesitation, strong voice projection and posture', whatToEvaluateHindi: 'बिना झिझक और स्पष्ट आवाज में बोलना', maxMarks: 10 },
    { id: 6, parameter: 'Listening Skills', parameterHindi: 'सुनने का कौशल', whatToEvaluate: 'Attentive listening and understanding other speakers accurately', whatToEvaluateHindi: 'दूसरों की बात ध्यान से समझना', maxMarks: 10 },
    { id: 7, parameter: 'Logical Thinking', parameterHindi: 'तार्किक सोच', whatToEvaluate: 'Giving relevant reasons, sound logic, and supporting evidence', whatToEvaluateHindi: 'तार्किक कारण और उदाहरण प्रस्तुत करना', maxMarks: 10 },
    { id: 8, parameter: 'Participation', parameterHindi: 'सक्रिय भागीदारी', whatToEvaluate: 'Active involvement, initiation, and balanced engagement', whatToEvaluateHindi: 'चर्चा में सक्रिय भाग लेना', maxMarks: 10 },
    { id: 9, parameter: 'Respectful Communication', parameterHindi: 'सम्मानजनक संवाद', whatToEvaluate: "Respecting others' opinions, polite turn-taking, and no interruptions", whatToEvaluateHindi: 'दूसरों की राय का सम्मान और शालीनता', maxMarks: 10 },
    { id: 10, parameter: 'Conclusion', parameterHindi: 'निष्कर्ष', whatToEvaluate: 'Summarising ideas effectively and finishing with impact', whatToEvaluateHindi: 'विचारों का प्रभावी सारांश और समापन', maxMarks: 10 },
  ] as EvaluationCriterion[],

  // ── SECTION 13: FINAL STUDENT PRACTICE TEST (5 TASKS) ──
  practiceChecklist: {
    titleEnglish: 'Final Student Practice Test & Checklist',
    titleHindi: 'अंतिम विद्यार्थी अभ्यास परीक्षा एवं चेकलिस्ट',
    subtitle: 'Complete all 5 tasks to demonstrate Upper-Intermediate debate and discussion mastery.',
    teacherTipEnglish:
      'Start with easy topics so students become comfortable speaking in front of others. Gradually introduce medium and difficult topics. Encourage every student to speak, listen, give reasons, and respect different opinions.',
    teacherTipHindi:
      'शुरुआत आसान विषयों से करें ताकि विद्यार्थी दूसरों के सामने बोलने में सहज महसूस करें। धीरे-धीरे मध्यम और कठिन विषय शामिल करें। प्रत्येक विद्यार्थी को बोलने, सुनने, कारण देने और अलग-अलग विचारों का सम्मान करने के लिए प्रोत्साहित करें।',
    tasks: [
      {
        id: 1,
        titleEnglish: 'Task 1: Social Media - Beneficial or Harmful?',
        titleHindi: 'कार्य 1: सोशल मीडिया - फायदेमंद या हानिकारक?',
        suggestedMinutes: 2,
        type: 'debate',
        promptEnglish: 'Explain whether social media is beneficial or harmful for students. Provide at least two clear reasons with examples.',
        promptHindi: 'समझाएँ कि सोशल मीडिया विद्यार्थियों के लिए फायदेमंद है या हानिकारक। कम से कम दो स्पष्ट कारण और उदाहरण दें।',
        keyPointsGuide: [
          'State clear stance in opening sentence.',
          'Present 2 reasons with supporting evidence.',
          'Acknowledge the counter-perspective politely.',
          'Conclude within 2 minutes.',
        ],
      },
      {
        id: 2,
        titleEnglish: 'Task 2: Debate - AI Will Replace Teachers',
        titleHindi: 'कार्य 2: वाद-विवाद - AI शिक्षकों की जगह ले लेगा',
        suggestedMinutes: 3,
        type: 'debate',
        promptEnglish: 'Debate: Artificial Intelligence will replace teachers. Present arguments either for or against the motion with counter-rebuttal points.',
        promptHindi: 'वाद-विवाद: आर्टिफिशियल इंटेलिजेंस शिक्षकों की जगह ले लेगा। समर्थन या विरोध में अपने तर्क और विरोधी पक्ष के जवाब प्रस्तुत करें।',
        keyPointsGuide: [
          'Define the scope of AI in education.',
          'Analyze emotional intelligence and mentorship vs automation.',
          'Provide a concrete counter-argument and rebuttal.',
          'Deliver an impactful closing statement.',
        ],
      },
      {
        id: 3,
        titleEnglish: 'Task 3: Discussion - Improving College Education',
        titleHindi: 'कार्य 3: चर्चा - कॉलेज शिक्षा प्रणाली में सुधार',
        suggestedMinutes: 5,
        type: 'discussion',
        promptEnglish: 'Discuss how your college can improve its education system. Propose actionable solutions for classrooms, curriculum, and practical training.',
        promptHindi: 'चर्चा करें कि आपका कॉलेज अपनी शिक्षा प्रणाली को कैसे बेहतर बना सकता है। कक्षा, पाठ्यक्रम और व्यावहारिक प्रशिक्षण के लिए ठोस सुझाव दें।',
        keyPointsGuide: [
          'Initiate with a constructive tone.',
          'Propose solutions for practical lab infrastructure.',
          'Incorporate peer viewpoints and build on suggestions.',
          'Summarise with top 3 prioritized action items.',
        ],
      },
      {
        id: 4,
        titleEnglish: 'Task 4: Debate - Practical vs Theoretical Knowledge',
        titleHindi: 'कार्य 4: वाद-विवाद - व्यावहारिक ज्ञान बनाम सैद्धांतिक ज्ञान',
        suggestedMinutes: 3,
        type: 'debate',
        promptEnglish: 'Debate: Practical knowledge is more important than theoretical knowledge. Defend your position with real-world industry examples.',
        promptHindi: 'वाद-विवाद: व्यावहारिक ज्ञान सैद्धांतिक ज्ञान से अधिक महत्वपूर्ण है। वास्तविक उद्योग उदाहरणों के साथ अपने पक्ष का बचाव करें।',
        keyPointsGuide: [
          'Contrast bookish memory with hands-on problem solving.',
          'Examine industries where theory is vital (medicine, architecture).',
          'Explain why execution creates real economic value.',
          'Synthesize why a balance is needed while picking a firm stance.',
        ],
      },
      {
        id: 5,
        titleEnglish: 'Task 5: Discussion - Communication Skills in Careers',
        titleHindi: 'कार्य 5: चर्चा - करियर में संवाद कौशल का महत्व',
        suggestedMinutes: 5,
        type: 'discussion',
        promptEnglish: 'Discuss the importance of communication skills in professional life. How does articulation affect leadership, promotions, and collaboration?',
        promptHindi: 'व्यावसायिक जीवन में बातचीत के कौशल के महत्व पर चर्चा करें। बातचीत की स्पष्टता नेतृत्व, पदोन्नति और सहयोग को कैसे प्रभावित करती है?',
        keyPointsGuide: [
          'Discuss cross-cultural team collaboration.',
          'Explain the link between clear communication and problem resolution.',
          'Analyze non-verbal cues and active listening.',
          'Provide a memorable summary statement for professional success.',
        ],
      },
    ] as PracticeTaskItem[],
  },
};

