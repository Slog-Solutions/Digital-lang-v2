// ── C1 ADVANCED: NEGOTIATION AND DEBATE CURRICULUM DATA ──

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

export interface NegotiationType {
  id: number;
  title: string;
  hindiTitle: string;
  englishExplanation: string;
  hindiExplanation: string;
  dialogue: {
    speaker1: string;
    speaker1Role: string;
    speaker1En: string;
    speaker1Hi: string;
    speaker2: string;
    speaker2Role: string;
    speaker2En: string;
    speaker2Hi: string;
  };
}

export interface NegotiationStep {
  stepNumber: number;
  title: string;
  hindiTitle: string;
  englishExplanation: string;
  hindiExplanation: string;
  exampleEn: string;
  exampleHi: string;
}

export interface NegotiationSkill {
  id: number;
  skill: string;
  englishExplanation: string;
  hindiMeaning: string;
  keyBehavior: string;
}

export interface PhraseCategory {
  categoryKey: 'starting' | 'making_offer' | 'disagreeing' | 'reaching_agreement' | 'ending';
  title: string;
  hindiTitle: string;
  phrases: {
    id: number;
    english: string;
    hindi: string;
  }[];
}

export interface NegotiationCaseStudy {
  id: string;
  title: string;
  hindiTitle: string;
  situationEn: string;
  situationHi: string;
  dialogue: {
    speaker: string;
    role: string;
    english: string;
    hindi: string;
  }[];
}

export interface RolePlayScenario {
  id: number;
  situation: string;
  hindiSituation: string;
  student1: string;
  student1Hindi: string;
  student2: string;
  student2Hindi: string;
  contextHint: string;
}

export interface WritingTaskItem {
  id: number;
  title: string;
  hindiTitle: string;
  instructionEn: string;
  instructionHi: string;
  targetExchanges: string;
  starterHint: string;
}

export interface SituationQuestionItem {
  id: number;
  questionEn: string;
  questionHi: string;
  modelAnswerEn: string;
  modelAnswerHi: string;
}

export interface QuizQuestionItem {
  id: number;
  questionEn: string;
  questionHi: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const NEGOTIATION_DEBATE_C1_DATA = {
  header: {
    title: 'Negotiation Skills',
    hindiTitle: 'बातचीत द्वारा समझौता करने का कौशल',
    level: 'Level C1 · Advanced Oratory & Diplomacy',
    overviewEnglish:
      'Master the high-level psychological and communicative art of negotiation: win-win bargaining, active listening, persuasive counteroffers, assertive diplomacy, and mutually agreeable closures in corporate, workplace, and commercial settings.',
    overviewHindi:
      'नेगोशिएशन और संवाद कौशल में महारत हासिल करें: जीत-जीत (Win-Win) समझौते, सक्रिय श्रवण, प्रभावशाली जवाबी प्रस्ताव, दृढ़ कूटनीति, और कार्यस्थल व व्यापार में परस्पर सहमति बनाने की कला।',
  },

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Negotiation and Debate Masterclass (नेगोशिएशन एवं वाद-विवाद मास्टरक्लास)',
    hindiTitle: 'नेगोशिएशन एवं वाद-विवाद मास्टरक्लास',
    description:
      'Learn how elite executives and leaders negotiate: opening positions, value anchoring, managing emotions under pressure, phrasing polite disagreements, and securing optimal outcomes without burning bridges.',
    primarySrc: '/videos/Negotiation and Debate final.mp4',
    secondarySrc: '/videos/Negotiations.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationText: '19:15 min',
    tag: 'Executive Diplomacy & Bargaining Masterclass',
  },

  // ── SECTION 1: WHAT IS NEGOTIATION? ──
  whatIsNegotiation: {
    definitionEn:
      'Negotiation is a process in which two or more people discuss something to reach an agreement that is acceptable to everyone. People negotiate when they have different opinions, needs, prices, or expectations. They communicate, discuss possible solutions, and try to reach a fair decision.',
    definitionHi:
      'Negotiation का अर्थ है बातचीत के माध्यम से किसी समझौते या निर्णय तक पहुँचना। जब दो या दो से अधिक लोगों की राय, जरूरतें, कीमतें या अपेक्षाएँ अलग-अलग होती हैं, तो वे बातचीत करके एक ऐसा समाधान निकालने का प्रयास करते हैं जो सभी के लिए उचित हो।',
    simpleExamples: [
      {
        id: 1,
        en: 'A customer negotiates the price of a product with a shopkeeper.',
        hi: 'एक ग्राहक दुकानदार से किसी सामान की कीमत कम करवाने के लिए बातचीत करता है।',
        category: 'Commercial',
      },
      {
        id: 2,
        en: 'An employee negotiates their salary with a manager.',
        hi: 'एक कर्मचारी अपने मैनेजर से वेतन बढ़ाने के लिए बातचीत करता है।',
        category: 'Career & HR',
      },
      {
        id: 3,
        en: 'Two companies negotiate a business deal.',
        hi: 'दो कंपनियाँ व्यापारिक समझौते के लिए बातचीत करती हैं।',
        category: 'Corporate B2B',
      },
      {
        id: 4,
        en: 'Students negotiate with their teacher for an assignment deadline.',
        hi: 'विद्यार्थी असाइनमेंट जमा करने की समय-सीमा बढ़ाने के लिए शिक्षक से बातचीत करते हैं।',
        category: 'Academic',
      },
      {
        id: 5,
        en: 'A buyer negotiates the price of a house with the seller.',
        hi: 'एक खरीदार मकान की कीमत को लेकर विक्रेता से बातचीत करता है।',
        category: 'Real Estate',
      },
    ],
  },

  // ── SECTION 2: WHY IS NEGOTIATION IMPORTANT? ──
  importanceList: [
    {
      id: 1,
      titleEn: 'To solve problems',
      titleHi: 'समस्याओं का समाधान',
      descEn: 'Negotiation helps people find solutions to disagreements without conflict.',
      descHi: 'बातचीत लोगों को असहमति और समस्याओं का शांतिपूर्ण समाधान खोजने में मदद करती है।',
    },
    {
      id: 2,
      titleEn: 'To reach an agreement',
      titleHi: 'समझौते पर पहुँचना',
      descEn: 'It helps both parties align expectations and reach a common, binding decision.',
      descHi: 'यह दोनों पक्षों को एक साझा और मान्य निर्णय तक पहुँचने में मदद करती है।',
    },
    {
      id: 3,
      titleEn: 'To build relationships',
      titleHi: 'संबंध बनाना',
      descEn: 'Respectful, collaborative negotiation creates long-term trust between stakeholders.',
      descHi: 'सम्मानपूर्वक बातचीत करने से लोगों और कंपनियों के बीच विश्वास बढ़ता है।',
    },
    {
      id: 4,
      titleEn: 'To save time and money',
      titleHi: 'समय और पैसे की बचत',
      descEn: 'Effective bargaining prevents unnecessary operational expenses, litigation, and delays.',
      descHi: 'अच्छी बातचीत अनावश्यक खर्च, विवाद और देरी को कम कर सकती है।',
    },
    {
      id: 5,
      titleEn: 'To understand different opinions',
      titleHi: 'अलग-अलग विचारों को समझना',
      descEn: 'It broadens perspective and helps identify the underlying motivations of others.',
      descHi: 'इससे हम दूसरों की वास्तविक जरूरतों, सीमाओं और अपेक्षाओं को समझ पाते हैं।',
    },
    {
      id: 6,
      titleEn: 'To make better decisions',
      titleHi: 'बेहतर निर्णय लेना',
      descEn: 'Negotiation allows parties to compare multiple viable options before final commitment.',
      descHi: 'बातचीत से लोग अंतिम निर्णय लेने से पहले अलग-अलग विकल्पों की निष्पक्ष तुलना कर सकते हैं।',
    },
  ],

  // ── SECTION 3: TYPES OF NEGOTIATION ──
  negotiationTypes: [
    {
      id: 1,
      title: 'Price Negotiation',
      hindiTitle: 'कीमत को लेकर बातचीत',
      englishExplanation: 'Discussing the price of a product or service to reach an acceptable, affordable rate.',
      hindiExplanation: 'किसी सामान या सेवा की कीमत को लेकर बातचीत करना ताकि दोनों पक्षों के लिए उचित कीमत तय हो सके।',
      dialogue: {
        speaker1: 'Customer',
        speaker1Role: 'ग्राहक',
        speaker1En: 'Can you reduce the price?',
        speaker1Hi: 'क्या आप कीमत थोड़ी कम कर सकते हैं?',
        speaker2: 'Shopkeeper',
        speaker2Role: 'दुकानदार',
        speaker2En: 'I can give you a 10% discount.',
        speaker2Hi: 'मैं आपको 10% की छूट दे सकता हूँ।',
      },
    },
    {
      id: 2,
      title: 'Salary Negotiation',
      hindiTitle: 'वेतन को लेकर बातचीत',
      englishExplanation: 'Discussing salary, benefits, performance bonuses, or employment conditions with an employer.',
      hindiExplanation: 'नौकरी देने वाले व्यक्ति या कंपनी के साथ वेतन, सुविधाओं और सेवा शर्तों पर बातचीत करना।',
      dialogue: {
        speaker1: 'Employee',
        speaker1Role: 'कर्मचारी',
        speaker1En: 'Based on my skills and experience, I was expecting a higher salary.',
        speaker1Hi: 'मेरे कौशल और अनुभव के आधार पर मुझे इससे अधिक वेतन की उम्मीद थी।',
        speaker2: 'Manager',
        speaker2Role: 'मैनेजर',
        speaker2En: 'Let me discuss this with the HR department.',
        speaker2Hi: 'मुझे इस बारे में HR विभाग से चर्चा करने दीजिए।',
      },
    },
    {
      id: 3,
      title: 'Business Negotiation',
      hindiTitle: 'व्यापारिक बातचीत',
      englishExplanation: 'Discussing business terms, volume pricing, partnerships, SLAs, and commercial contracts between firms.',
      hindiExplanation: 'कंपनियों के बीच व्यापार की शर्तों, थोक कीमतों, साझेदारी और अनुबंधों को लेकर बातचीत करना।',
      dialogue: {
        speaker1: 'Company A',
        speaker1Role: 'कंपनी A',
        speaker1En: 'We would like to purchase 500 units at a lower price.',
        speaker1Hi: 'हम कम कीमत पर 500 यूनिट खरीदना चाहते हैं।',
        speaker2: 'Company B',
        speaker2Role: 'कंपनी B',
        speaker2En: 'We can offer a discount for bulk orders.',
        speaker2Hi: 'हम अधिक मात्रा में ऑर्डर देने पर छूट दे सकते हैं।',
      },
    },
    {
      id: 4,
      title: 'Workplace Negotiation',
      hindiTitle: 'कार्यस्थल पर बातचीत',
      englishExplanation: 'Discussing work responsibilities, project deadlines, team shifts, resource allocation, and schedules.',
      hindiExplanation: 'कार्यस्थल पर जिम्मेदारियों, समय-सीमा, कार्यभार और अन्य आंतरिक व्यवस्थाओं पर बातचीत करना।',
      dialogue: {
        speaker1: 'Employee',
        speaker1Role: 'कर्मचारी',
        speaker1En: 'Could we extend the project deadline by two days?',
        speaker1Hi: 'क्या हम प्रोजेक्ट की समय-सीमा दो दिन बढ़ा सकते हैं?',
        speaker2: 'Manager',
        speaker2Role: 'मैनेजर',
        speaker2En: 'Yes, provided the team completes the important tasks first.',
        speaker2Hi: 'हाँ, बशर्ते टीम पहले जरूरी कार्य पूरे कर ले।',
      },
    },
    {
      id: 5,
      title: 'Conflict Negotiation',
      hindiTitle: 'विवाद सुलझाने के लिए बातचीत',
      englishExplanation: 'Discussing grievances and disagreements constructively to find a peaceful, equitable solution.',
      hindiExplanation: 'मतभेदों और विवादों को बातचीत के माध्यम से शांतिपूर्ण और न्यायसंगत तरीके से सुलझाना।',
      dialogue: {
        speaker1: 'Person A',
        speaker1Role: 'व्यक्ति A',
        speaker1En: 'I think we should divide the work equally.',
        speaker1Hi: 'मुझे लगता है कि हमें काम बराबर बाँटना चाहिए।',
        speaker2: 'Person B',
        speaker2Role: 'व्यक्ति B',
        speaker2En: "I agree. Let's divide the responsibilities.",
        speaker2Hi: 'मैं सहमत हूँ। चलिए जिम्मेदारियाँ बाँट लेते हैं।',
      },
    },
  ] as NegotiationType[],

  // ── SECTION 4: IMPORTANT STEPS OF NEGOTIATION ──
  negotiationSteps: [
    {
      stepNumber: 1,
      title: 'Preparation',
      hindiTitle: 'तैयारी',
      englishExplanation: 'Understand your bottom line, target outcome, and alternatives before starting the discussion.',
      hindiExplanation: 'बातचीत शुरू करने से पहले यह तय करें कि आप क्या चाहते हैं, आपकी सीमा क्या है और क्या विकल्प उपलब्ध हैं।',
      exampleEn: 'Decide the salary you expect before entering a job interview.',
      exampleHi: 'नौकरी के इंटरव्यू से पहले अपनी न्यूनतम और अपेक्षित सैलरी स्पष्ट रूप से तय करें।',
    },
    {
      stepNumber: 2,
      title: 'Opening the Conversation',
      hindiTitle: 'बातचीत शुरू करना',
      englishExplanation: 'Set an amicable, polite, and confident tone acknowledging mutual respect.',
      hindiExplanation: 'बातचीत को विनम्र, सकारात्मक और व्यावसायिक तरीके से शुरू करें।',
      exampleEn: 'Thank you for giving me this opportunity to discuss the offer.',
      exampleHi: 'मुझे इस प्रस्ताव पर चर्चा करने का अवसर देने के लिए धन्यवाद।',
    },
    {
      stepNumber: 3,
      title: 'Understanding Both Sides',
      hindiTitle: 'दोनों पक्षों को समझना',
      englishExplanation: "Listen attentively to decipher the other party's constraints, priorities, and underlying goals.",
      hindiExplanation: 'दूसरे व्यक्ति की जरूरतों और सीमाओं को समझने के लिए बिना टोके ध्यानपूर्वक सुनें।',
      exampleEn: 'Could you explain your expectations and budget constraints?',
      exampleHi: 'क्या आप अपनी अपेक्षाएँ और बजट सीमा समझा सकते हैं?',
    },
    {
      stepNumber: 4,
      title: 'Making an Offer',
      hindiTitle: 'प्रस्ताव देना',
      englishExplanation: 'Present your proposition clearly with logical justification and data support.',
      hindiExplanation: 'अपना प्रस्ताव या मांग स्पष्ट व तार्किक कारणों के साथ सामने रखें।',
      exampleEn: 'I would like to request a salary of ₹30,000 per month.',
      exampleHi: 'मैं ₹30,000 प्रति माह वेतन का अनुरोध करना चाहूँगा।',
    },
    {
      stepNumber: 5,
      title: 'Counteroffer',
      hindiTitle: 'वैकल्पिक प्रस्ताव देना',
      englishExplanation: 'If your initial offer is resisted, present creative alternative parameters or concessions.',
      hindiExplanation: 'यदि दूसरा व्यक्ति प्रस्ताव स्वीकार नहीं करता, तो कोई व्यावहारिक वैकल्पिक समझौता सुझाएँ।',
      exampleEn: 'If that base salary is not possible, could we discuss additional performance bonuses or benefits?',
      exampleHi: 'यदि इतना वेतन संभव नहीं है, तो क्या हम अतिरिक्त सुविधाओं या परफॉरमेंस बोनस पर चर्चा कर सकते हैं?',
    },
    {
      stepNumber: 6,
      title: 'Reaching an Agreement',
      hindiTitle: 'समझौते पर पहुँचना',
      englishExplanation: 'Identify a sweet spot where both sides feel respected and satisfied with the trade-offs.',
      hindiExplanation: 'एक ऐसा संतुलित समाधान खोजें जो दोनों पक्षों को स्वीकार्य और न्यायसंगत लगे।',
      exampleEn: 'We can mutually agree on ₹27,000 per month with a 6-month review.',
      exampleHi: 'हम ₹27,000 प्रति माह और 6 महीने की समीक्षा पर सहमत हो सकते हैं।',
    },
    {
      stepNumber: 7,
      title: 'Closing the Negotiation',
      hindiTitle: 'बातचीत समाप्त करना',
      englishExplanation: 'Reconfirm the agreed terms formally in writing, establish timelines, and express gratitude.',
      hindiExplanation: 'अंतिम निर्णय की पुष्टि करें, लिखित रूप दें और दूसरे पक्ष के सहयोग के लिए धन्यवाद दें।',
      exampleEn: 'Thank you. I sincerely appreciate your cooperation and look forward to partnering with you.',
      exampleHi: 'धन्यवाद। मैं आपके सहयोग की सराहना करता हूँ और आपके साथ काम करने की आशा रखता हूँ।',
    },
  ] as NegotiationStep[],

  // ── SECTION 5: IMPORTANT NEGOTIATION SKILLS ──
  negotiationSkills: [
    {
      id: 1,
      skill: 'Communication',
      englishExplanation: 'Express your thoughts clearly, concisely, and articulately without ambiguity.',
      hindiMeaning: 'अपने विचार स्पष्ट रूप से व्यक्त करना।',
      keyBehavior: 'Use unambiguous phrasing, neutral pitch, and structured arguments.',
    },
    {
      id: 2,
      skill: 'Active Listening',
      englishExplanation: 'Listen carefully without interrupting, picking up unspoken needs and emotions.',
      hindiMeaning: 'बिना बीच में टोके ध्यान से सुनना।',
      keyBehavior: 'Nod, take notes, and paraphrase the counterparty’s key points before replying.',
    },
    {
      id: 3,
      skill: 'Confidence',
      englishExplanation: 'Speak assuredly about your value, capabilities, and market standards.',
      hindiMeaning: 'अपनी अपेक्षाओं के बारे में आत्मविश्वास से बोलना।',
      keyBehavior: 'Maintain steady eye contact and avoid nervous disclaimers like "I might be wrong".',
    },
    {
      id: 4,
      skill: 'Patience',
      englishExplanation: 'Stay calm, poised, and composed during prolonged or tense bargaining sessions.',
      hindiMeaning: 'कठिन बातचीत में धैर्य बनाए रखना।',
      keyBehavior: 'Allow strategic pauses; do not rush into bad compromises due to awkward silence.',
    },
    {
      id: 5,
      skill: 'Problem-Solving',
      englishExplanation: 'Uncover innovative win-win pathways when talks hit a temporary roadblock.',
      hindiMeaning: 'मतभेदों का रचनात्मक समाधान खोजना।',
      keyBehavior: 'Reframe rigid positions into shared challenges: "How can we both make this work?"',
    },
    {
      id: 6,
      skill: 'Persuasion',
      englishExplanation: 'Convince others using empirical evidence, market benchmarks, and logical benefits.',
      hindiMeaning: 'तर्कों के माध्यम से दूसरों को सहमत करना।',
      keyBehavior: 'Anchor proposals in mutual benefit rather than self-interest.',
    },
    {
      id: 7,
      skill: 'Flexibility',
      englishExplanation: 'Be agile and receptive to adapting terms, schedules, or bundle configurations.',
      hindiMeaning: 'दूसरे विकल्पों पर विचार करने के लिए तैयार रहना।',
      keyBehavior: 'Trade low-cost items on your end for high-value items from their side.',
    },
    {
      id: 8,
      skill: 'Decision-Making',
      englishExplanation: 'Evaluate trade-offs rapidly and commit decisively when a fair threshold is reached.',
      hindiMeaning: 'सबसे उचित समझौता चुनना।',
      keyBehavior: 'Know your BATNA (Best Alternative to a Negotiated Agreement).',
    },
    {
      id: 9,
      skill: 'Emotional Control',
      englishExplanation: 'Regulate frustration, defensiveness, or annoyance under high stakes.',
      hindiMeaning: 'गुस्से और निराशा पर नियंत्रण रखना।',
      keyBehavior: 'Separate the people from the problem; respond to issues, not personalities.',
    },
    {
      id: 10,
      skill: 'Compromise',
      englishExplanation: 'Give ground on secondary matters to secure core strategic objectives.',
      hindiMeaning: 'समझौते के लिए अपनी कुछ अपेक्षाओं में लचीलापन लाना।',
      keyBehavior: 'Concede gradually and always request a reciprocal concession.',
    },
  ] as NegotiationSkill[],

  // ── PART 6: USEFUL SENTENCES FOR NEGOTIATION ──
  usefulPhrases: [
    {
      categoryKey: 'starting' as const,
      title: 'A. Starting a Negotiation',
      hindiTitle: 'बातचीत शुरू करना',
      phrases: [
        { id: 1, english: 'I would like to discuss something with you.', hindi: 'मैं आपसे किसी विषय पर चर्चा करना चाहूँगा।' },
        { id: 2, english: 'Can we discuss the terms of this agreement?', hindi: 'क्या हम इस समझौते की शर्तों पर चर्चा कर सकते हैं?' },
        { id: 3, english: 'I would like to make a suggestion.', hindi: 'मैं एक सुझाव देना चाहूँगा।' },
        { id: 4, english: 'Thank you for giving me this opportunity.', hindi: 'मुझे यह अवसर देने के लिए धन्यवाद।' },
        { id: 5, english: 'I hope we can find a suitable solution.', hindi: 'मुझे उम्मीद है कि हम एक उचित समाधान खोज सकते हैं।' },
      ],
    },
    {
      categoryKey: 'making_offer' as const,
      title: 'B. Making an Offer',
      hindiTitle: 'प्रस्ताव देना',
      phrases: [
        { id: 1, english: 'I would like to offer you a better price.', hindi: 'मैं आपको एक बेहतर कीमत का प्रस्ताव देना चाहूँगा।' },
        { id: 2, english: 'Can you offer me a discount?', hindi: 'क्या आप मुझे कुछ छूट दे सकते हैं?' },
        { id: 3, english: 'My expected salary is ₹30,000 per month.', hindi: 'मेरी अपेक्षित सैलरी ₹30,000 प्रति माह है।' },
        { id: 4, english: 'I think this is a fair offer.', hindi: 'मुझे लगता है कि यह एक उचित प्रस्ताव है।' },
        { id: 5, english: 'Would you consider this option?', hindi: 'क्या आप इस विकल्प पर विचार करेंगे?' },
      ],
    },
    {
      categoryKey: 'disagreeing' as const,
      title: 'C. Disagreeing Politely',
      hindiTitle: 'विनम्रता से असहमति जताना',
      phrases: [
        { id: 1, english: 'I understand your point, but I have a different opinion.', hindi: 'मैं आपकी बात समझता हूँ, लेकिन मेरी राय थोड़ी अलग है।' },
        { id: 2, english: 'I am afraid this offer does not meet my expectations.', hindi: 'मुझे खेद है, लेकिन यह प्रस्ताव मेरी अपेक्षाओं पर खरा नहीं उतरता।' },
        { id: 3, english: 'Could you reconsider your decision?', hindi: 'क्या आप अपने निर्णय पर दोबारा विचार कर सकते हैं?' },
        { id: 4, english: "I don't think this is the best solution.", hindi: 'मुझे नहीं लगता कि यह सबसे अच्छा समाधान है।' },
        { id: 5, english: 'I appreciate your offer, but I need some changes.', hindi: 'मैं आपके प्रस्ताव की सराहना करता हूँ, लेकिन मुझे कुछ बदलाव चाहिए।' },
      ],
    },
    {
      categoryKey: 'reaching_agreement' as const,
      title: 'D. Reaching an Agreement',
      hindiTitle: 'समझौते पर पहुँचना',
      phrases: [
        { id: 1, english: 'That sounds reasonable.', hindi: 'यह उचित लगता है।' },
        { id: 2, english: 'I agree with your suggestion.', hindi: 'मैं आपके सुझाव से सहमत हूँ।' },
        { id: 3, english: 'We have reached an agreement.', hindi: 'हम एक समझौते पर पहुँच गए हैं।' },
        { id: 4, english: "Let's finalise the deal.", hindi: 'चलिए इस समझौते को अंतिम रूप देते हैं।' },
        { id: 5, english: 'I am happy with this arrangement.', hindi: 'मैं इस व्यवस्था से खुश हूँ।' },
      ],
    },
    {
      categoryKey: 'ending' as const,
      title: 'E. Ending a Negotiation',
      hindiTitle: 'बातचीत समाप्त करना',
      phrases: [
        { id: 1, english: 'Thank you for your cooperation.', hindi: 'आपके सहयोग के लिए धन्यवाद।' },
        { id: 2, english: 'I appreciate your time and effort.', hindi: 'मैं आपके समय और प्रयास की सराहना करता हूँ।' },
        { id: 3, english: 'It was a pleasure discussing this with you.', hindi: 'आपके साथ इस विषय पर चर्चा करके अच्छा लगा।' },
        { id: 4, english: 'I look forward to working with you.', hindi: 'मैं आपके साथ काम करने की आशा करता हूँ।' },
        { id: 5, english: "Let's stay in touch.", hindi: 'चलिए संपर्क में रहते हैं।' },
      ],
    },
  ] as PhraseCategory[],

  // ── PART 7: NEGOTIATION EXAMPLES & DIALOGUES ──
  caseStudies: [
    {
      id: 'case_price',
      title: 'Example 1: Negotiating the Price in a Shop',
      hindiTitle: 'दुकान में कीमत कम करवाने की बातचीत',
      situationEn: 'A customer wants to purchase a pair of shoes but finds the price too high.',
      situationHi: 'एक ग्राहक जूते खरीदना चाहता है, लेकिन उसे उनकी कीमत अधिक लगती है।',
      dialogue: [
        {
          speaker: 'Customer',
          role: 'ग्राहक',
          english: 'Excuse me, what is the price of these shoes?',
          hindi: 'माफ कीजिए, इन जूतों की कीमत क्या है?',
        },
        {
          speaker: 'Shopkeeper',
          role: 'दुकानदार',
          english: 'These shoes cost ₹2,500.',
          hindi: 'इन जूतों की कीमत ₹2,500 है।',
        },
        {
          speaker: 'Customer',
          role: 'ग्राहक',
          english: "That's a little expensive. Can you offer me a discount?",
          hindi: 'यह थोड़े महँगे हैं। क्या आप मुझे कुछ छूट दे सकते हैं?',
        },
        {
          speaker: 'Shopkeeper',
          role: 'दुकानदार',
          english: 'I can give you a 10% discount.',
          hindi: 'मैं आपको 10% की छूट दे सकता हूँ।',
        },
        {
          speaker: 'Customer',
          role: 'ग्राहक',
          english: 'Can you make it ₹2,000?',
          hindi: 'क्या आप इसे ₹2,000 में दे सकते हैं?',
        },
        {
          speaker: 'Shopkeeper',
          role: 'दुकानदार',
          english: 'I am sorry, but the lowest price I can offer is ₹2,200.',
          hindi: 'मुझे खेद है, लेकिन मैं कम से कम ₹2,200 में दे सकता हूँ।',
        },
        {
          speaker: 'Customer',
          role: 'ग्राहक',
          english: "Okay, that sounds reasonable. I'll buy them.",
          hindi: 'ठीक है, यह उचित लगता है। मैं इन्हें खरीदूँगा।',
        },
        {
          speaker: 'Shopkeeper',
          role: 'दुकानदार',
          english: 'Thank you for shopping with us.',
          hindi: 'हमारे यहाँ खरीदारी करने के लिए धन्यवाद।',
        },
      ],
    },
    {
      id: 'case_salary',
      title: 'Example 2: Salary Negotiation During a Job Interview',
      hindiTitle: 'जॉब इंटरव्यू में वेतन को लेकर बातचीत',
      situationEn: 'A candidate wants a higher salary than the company initially offers based on skills and market rate.',
      situationHi: 'एक उम्मीदवार कंपनी द्वारा दिए गए शुरुआती वेतन से अपने कौशल के आधार पर अधिक वेतन चाहता है।',
      dialogue: [
        {
          speaker: 'HR Manager',
          role: 'एचआर मैनेजर',
          english: 'We are offering you a salary of ₹22,000 per month.',
          hindi: 'हम आपको ₹22,000 प्रति माह वेतन दे रहे हैं।',
        },
        {
          speaker: 'Candidate',
          role: 'उम्मीदवार',
          english: 'Thank you for the offer. I appreciate this opportunity.',
          hindi: 'इस प्रस्ताव के लिए धन्यवाद। मैं इस अवसर की सराहना करता हूँ।',
        },
        {
          speaker: 'Candidate',
          role: 'उम्मीदवार',
          english: 'Based on my technical skills and knowledge, I was expecting around ₹28,000 per month.',
          hindi: 'अपने तकनीकी कौशल और ज्ञान के आधार पर मुझे लगभग ₹28,000 प्रति माह की उम्मीद थी।',
        },
        {
          speaker: 'HR Manager',
          role: 'एचआर मैनेजर',
          english: 'Unfortunately, our current budget is limited.',
          hindi: 'दुर्भाग्यवश, हमारा वर्तमान बजट सीमित है।',
        },
        {
          speaker: 'Candidate',
          role: 'उम्मीदवार',
          english: 'I understand. Could we discuss a salary revision after six months based on my performance?',
          hindi: 'मैं समझता हूँ। क्या हम मेरे प्रदर्शन के आधार पर छह महीने बाद वेतन में संशोधन पर चर्चा कर सकते हैं?',
        },
        {
          speaker: 'HR Manager',
          role: 'एचआर मैनेजर',
          english: 'Yes, we can consider a performance-based revision.',
          hindi: 'हाँ, हम प्रदर्शन के आधार पर वेतन संशोधन पर विचार कर सकते हैं।',
        },
        {
          speaker: 'Candidate',
          role: 'उम्मीदवार',
          english: 'That sounds fair. Thank you for considering my request.',
          hindi: 'यह उचित लगता है। मेरे अनुरोध पर विचार करने के लिए धन्यवाद।',
        },
      ],
    },
    {
      id: 'case_deadline',
      title: 'Example 3: Negotiating a Project Deadline',
      hindiTitle: 'प्रोजेक्ट की समय-सीमा बढ़ाने के लिए बातचीत',
      situationEn: 'An employee needs more time to complete testing and guarantee quality.',
      situationHi: 'एक कर्मचारी को तकनीकी परीक्षण ठीक से पूरा करने और गुणवत्ता सुनिश्चित करने के लिए अतिरिक्त समय चाहिए।',
      dialogue: [
        {
          speaker: 'Employee',
          role: 'कर्मचारी',
          english: 'I would like to discuss the project deadline.',
          hindi: 'मैं प्रोजेक्ट की समय-सीमा के बारे में चर्चा करना चाहूँगा।',
        },
        {
          speaker: 'Manager',
          role: 'मैनेजर',
          english: 'Sure. Is there any problem?',
          hindi: 'बिल्कुल। क्या कोई समस्या है?',
        },
        {
          speaker: 'Employee',
          role: 'कर्मचारी',
          english: 'We need two additional days to complete the testing properly.',
          hindi: 'हमें टेस्टिंग ठीक से पूरी करने के लिए दो अतिरिक्त दिनों की आवश्यकता है।',
        },
        {
          speaker: 'Manager',
          role: 'मैनेजर',
          english: "Why can't the team complete it by Friday?",
          hindi: 'टीम इसे शुक्रवार तक क्यों पूरा नहीं कर सकती?',
        },
        {
          speaker: 'Employee',
          role: 'कर्मचारी',
          english: 'We found some technical issues that require additional testing.',
          hindi: 'हमें कुछ तकनीकी समस्याएँ मिली हैं जिनके लिए अतिरिक्त टेस्टिंग की आवश्यकता है।',
        },
        {
          speaker: 'Manager',
          role: 'मैनेजर',
          english: 'Can you complete it by Monday?',
          hindi: 'क्या आप इसे सोमवार तक पूरा कर सकते हैं?',
        },
        {
          speaker: 'Employee',
          role: 'कर्मचारी',
          english: 'Yes, we can complete it by Monday and ensure quality.',
          hindi: 'हाँ, हम इसे सोमवार तक पूरा कर सकते हैं और गुणवत्ता सुनिश्चित करेंगे।',
        },
        {
          speaker: 'Manager',
          role: 'मैनेजर',
          english: 'Alright, I agree.',
          hindi: 'ठीक है, मैं सहमत हूँ।',
        },
      ],
    },
  ] as NegotiationCaseStudy[],

  // ── PART 8: IMPORTANT NEGOTIATION TIPS ──
  negotiationTips: [
    {
      id: 1,
      tipEn: 'Know your goal. Always know what you want before starting a negotiation.',
      tipHi: 'अपना लक्ष्य जानें। बातचीत शुरू करने से पहले यह तय करें कि आप क्या चाहते हैं।',
    },
    {
      id: 2,
      tipEn: "Listen more, speak less. Understand the other person's expectations before responding.",
      tipHi: 'ज्यादा सुनें और कम बोलें। जवाब देने से पहले दूसरे व्यक्ति की अपेक्षाओं को समझें।',
    },
    {
      id: 3,
      tipEn: 'Stay polite. Never use rude, arrogant, or aggressive language.',
      tipHi: 'विनम्र रहें। कभी भी अभद्र, अहंकारी या आक्रामक भाषा का प्रयोग न करें।',
    },
    {
      id: 4,
      tipEn: 'Use facts and logic. Support your offer with proper empirical reasons.',
      tipHi: 'तथ्यों और तर्कों का उपयोग करें। अपने प्रस्ताव के समर्थन में उचित कारण और आंकड़े दें।',
    },
    {
      id: 5,
      tipEn: 'Be flexible. Consider different options instead of insisting on only one rigid solution.',
      tipHi: 'लचीले बनें। केवल एक समाधान पर अड़े रहने के बजाय दूसरे विकल्पों पर भी विचार करें।',
    },
    {
      id: 6,
      tipEn: 'Avoid emotional decisions. Do not become angry or frustrated during discussions.',
      tipHi: 'भावनाओं में आकर निर्णय न लें। बातचीत के दौरान गुस्सा या निराश न हों।',
    },
    {
      id: 7,
      tipEn: 'Know when to say no. Do not accept an unfair agreement just to finish the discussion.',
      tipHi: 'कब मना करना है, यह जानें। केवल बातचीत समाप्त करने के लिए अनुचित समझौता स्वीकार न करें।',
    },
  ],

  // ── PART 9: WRITING AND SPEAKING PRACTICE TASKS ──
  practiceTasks: {
    rolePlayScenarios: [
      {
        id: 1,
        situation: 'Buying a Mobile Phone',
        hindiSituation: 'मोबाइल फोन खरीदते समय कीमत और वारंटी पर बातचीत',
        student1: 'Customer',
        student1Hindi: 'ग्राहक',
        student2: 'Shopkeeper',
        student2Hindi: 'दुकानदार',
        contextHint: 'Negotiate price reduction, free screen guard, or extended 1-year store warranty.',
      },
      {
        id: 2,
        situation: 'Salary Negotiation',
        hindiSituation: 'जॉब ऑफर के बाद वेतन और भत्तों पर बातचीत',
        student1: 'Employee / Candidate',
        student1Hindi: 'कर्मचारी / उम्मीदवार',
        student2: 'HR Manager',
        student2Hindi: 'एचआर मैनेजर',
        contextHint: 'Justify higher compensation citing market benchmarks and technical credentials.',
      },
      {
        id: 3,
        situation: 'Project Deadline',
        hindiSituation: 'प्रोजेक्ट की समय-सीमा आगे बढ़ाने की बातचीत',
        student1: 'Lead Developer / Employee',
        student1Hindi: 'कर्मचारी',
        student2: 'Project Manager',
        student2Hindi: 'मैनेजर',
        contextHint: 'Explain unexpected software bugs and negotiate a 3-day extension.',
      },
      {
        id: 4,
        situation: 'Renting a House',
        hindiSituation: 'मकान किराए और सिक्योरिटी डिपॉजिट पर बातचीत',
        student1: 'Prospective Tenant',
        student1Hindi: 'किरायेदार',
        student2: 'Landlord',
        student2Hindi: 'मकान मालिक',
        contextHint: 'Negotiate lowering monthly rent by ₹1,500 in exchange for a 2-year lease.',
      },
      {
        id: 5,
        situation: 'Business Deal',
        hindiSituation: 'थोक खरीद और डिलीवरी भुगतान की शर्तों पर बातचीत',
        student1: 'Procurement Head (Company A)',
        student1Hindi: 'कंपनी A',
        student2: 'Supplier Sales Director (Company B)',
        student2Hindi: 'कंपनी B',
        contextHint: 'Negotiate a 15% bulk discount for 1,000 units with 45-day payment credit.',
      },
      {
        id: 6,
        situation: 'College Event Budget',
        hindiSituation: 'कॉलेज फेस्ट के लिए बजट और ऑडिटोरियम की अनुमति',
        student1: 'Student President',
        student1Hindi: 'विद्यार्थी',
        student2: 'College Principal',
        student2Hindi: 'प्रधानाचार्य',
        contextHint: 'Negotiate auditorium booking until 8 PM and partial departmental sponsorship.',
      },
      {
        id: 7,
        situation: 'Group Project Work Allocation',
        hindiSituation: 'असाइनमेंट में जिम्मेदारियाँ समान रूप से बाँटना',
        student1: 'Student A',
        student1Hindi: 'विद्यार्थी A',
        student2: 'Student B',
        student2Hindi: 'विद्यार्थी B',
        contextHint: 'Negotiate who handles data research vs who prepares presentation slides.',
      },
    ] as RolePlayScenario[],

    conversationWritingTasks: [
      {
        id: 1,
        title: 'Customer Negotiating the Price of a Laptop',
        hindiTitle: 'लैपटॉप की कीमत कम करवाने के लिए बातचीत',
        instructionEn: 'Write a professional conversation between a customer and a sales executive negotiating the price and accessories for a new laptop.',
        instructionHi: 'एक ग्राहक और विक्रेता के बीच लैपटॉप की कीमत और एक्सेसरीज को लेकर बातचीत लिखें।',
        targetExchanges: '10–12 exchanges',
        starterHint: 'Customer: "Hello, I am interested in this gaming laptop, but the price tag of ₹65,000 seems high..."',
      },
      {
        id: 2,
        title: 'Employee Negotiating a Salary Increase with Manager',
        hindiTitle: 'मैनेजर से वेतन वृद्धि के लिए बातचीत',
        instructionEn: 'Write an annual appraisal dialogue where an employee requests a 20% increment based on stellar deliverables.',
        instructionHi: 'एक कर्मचारी और मैनेजर के बीच वार्षिक मूल्यांकन और वेतन वृद्धि पर बातचीत लिखें।',
        targetExchanges: '10–12 exchanges',
        starterHint: 'Employee: "Thank you for scheduling this one-on-one review. I wanted to discuss my performance and compensation..."',
      },
      {
        id: 3,
        title: 'Two Students Negotiating Group Project Workload',
        hindiTitle: 'दो विद्यार्थी अपने प्रोजेक्ट का काम बाँटने के लिए बातचीत',
        instructionEn: 'Write a realistic dialogue between two students resolving a dispute over unequal workload in a chemistry project.',
        instructionHi: 'दो विद्यार्थियों के बीच प्रोजेक्ट का काम बराबर बाँटने को लेकर बातचीत लिखें।',
        targetExchanges: '10–12 exchanges',
        starterHint: 'Student A: "Hey Rohan, looking at our submission deadline, I feel the workload distribution is uneven..."',
      },
      {
        id: 4,
        title: 'Tenant Negotiating Monthly Rent with Landlord',
        hindiTitle: 'किरायेदार और मकान मालिक के बीच किराए पर बातचीत',
        instructionEn: 'Write a polite negotiation where a tenant requests a rent freeze or reduction in exchange for long-term tenancy.',
        instructionHi: 'एक किरायेदार और मकान मालिक के बीच मासिक किराए को लेकर बातचीत लिखें।',
        targetExchanges: '10–12 exchanges',
        starterHint: 'Tenant: "Good morning Mr. Verma, I love staying in this apartment, but the proposed rent hike is steep..."',
      },
      {
        id: 5,
        title: 'B2B Software Development Contract Negotiation',
        hindiTitle: 'सॉफ्टवेयर डेवलपमेंट कॉन्ट्रैक्ट पर दो कंपनियों की बातचीत',
        instructionEn: 'Write a business negotiation discussing milestone payments, maintenance SLA, and project timelines.',
        instructionHi: 'एक कंपनी और दूसरी कंपनी के बीच सॉफ्टवेयर डेवलपमेंट अनुबंध और समय-सीमा पर बातचीत लिखें।',
        targetExchanges: '10–12 exchanges',
        starterHint: 'Client Rep: "We reviewed your software quote of ₹4,00,000. While the features look solid, our allocated budget is ₹3,20,000..."',
      },
    ] as WritingTaskItem[],

    situationQuestions: [
      {
        id: 1,
        questionEn: 'What would you do if a shopkeeper refused to reduce the price?',
        questionHi: 'यदि दुकानदार कीमत कम करने से मना कर दे तो आप क्या करेंगे?',
        modelAnswerEn:
          'If a shopkeeper refuses to lower the price, I would stay polite and ask if they can bundle valuable accessories, free delivery, or a store warranty instead. If that is still not possible, I would politely thank them and compare prices at other stores before making a final decision.',
        modelAnswerHi:
          'यदि दुकानदार कीमत कम करने से मना करता है, तो मैं विनम्र रहूँगा और पूछूँगा कि क्या वे कोई अतिरिक्त सामान, मुफ्त डिलीवरी या वारंटी दे सकते हैं। यदि यह भी संभव न हो, तो मैं उन्हें धन्यवाद देकर अन्य दुकानों पर कीमतों की तुलना करूँगा।',
      },
      {
        id: 2,
        questionEn: 'How would you negotiate a higher salary during an interview?',
        questionHi: 'आप इंटरव्यू के दौरान अधिक वेतन के लिए कैसे बातचीत करेंगे?',
        modelAnswerEn:
          'I would first express sincere gratitude for the offer. Next, I would politely present factual evidence of my technical skills, past achievements, and industry benchmarks to justify my expected figure. If their immediate budget is fixed, I would propose a performance-based review after six months.',
        modelAnswerHi:
          'मैं पहले प्रस्ताव के लिए आभार व्यक्त करूँगा। फिर अपने तकनीकी कौशल, उपलब्धियों और बाजार मानकों के प्रमाण प्रस्तुत करके अपेक्षित वेतन का औचित्य समझाऊँगा। यदि बजट सीमित है, तो 6 महीने बाद प्रदर्शन-आधारित समीक्षा का प्रस्ताव दूँगा।',
      },
      {
        id: 3,
        questionEn: 'What would you do if the other person disagreed with your proposal?',
        questionHi: 'यदि दूसरा व्यक्ति आपके प्रस्ताव से असहमत हो जाए तो आप क्या करेंगे?',
        modelAnswerEn:
          'Instead of reacting defensively, I would practice active listening and ask open-ended questions to uncover the exact reasons for their disagreement. Once I understand their constraints, I would propose creative counteroffers or adjust secondary terms to find common ground.',
        modelAnswerHi:
          'नाराज होने के बजाय, मैं उनकी बात ध्यान से सुनूँगा और असहमति का सही कारण समझने के लिए प्रश्न पूछूँगा। उनकी सीमाओं को समझने के बाद, मैं रचनात्मक वैकल्पिक प्रस्ताव या लचीले विकल्प प्रस्तुत करूँगा।',
      },
      {
        id: 4,
        questionEn: 'How can you reach an agreement when both people have different opinions?',
        questionHi: 'जब दोनों लोगों की राय अलग-अलग हो, तो आप समझौते पर कैसे पहुँच सकते हैं?',
        modelAnswerEn:
          'To bridge conflicting opinions, both individuals should shift focus away from personal egos and concentrate on their shared goals. By separating needs from wants and making balanced compromises, both parties can craft a win-win outcome where everyone feels valued.',
        modelAnswerHi:
          'विपरीत विचारों के बीच सहमति बनाने के लिए दोनों को निजी अहंकार छोड़कर साझा लक्ष्यों पर ध्यान केंद्रित करना चाहिए। अपनी मुख्य प्राथमिकताओं को पहचानकर और परस्पर समझौते करके एक जीत-जीत (win-win) समाधान निकाला जा सकता है।',
      },
      {
        id: 5,
        questionEn: 'Why is patience important during negotiation?',
        questionHi: 'बातचीत के दौरान धैर्य रखना क्यों महत्वपूर्ण है?',
        modelAnswerEn:
          'Patience prevents impulsive decisions driven by anger, frustration, or awkward silence. Remaining patient allows negotiators to evaluate complex offers, identify hidden leverage, and maintain respectful relationships with counterparties even in high-pressure situations.',
        modelAnswerHi:
          'धैर्य जल्दबाजी और गुस्से में गलत फैसले लेने से बचाता है। धैर्यपूर्वक बातचीत करने से सभी विकल्पों का सही मूल्यांकन करने, दूसरे पक्ष का विश्वास जीतने और तनावपूर्ण माहौल में भी उचित समझौता करने में मदद मिलती है।',
      },
    ] as SituationQuestionItem[],
  },

  // ── PART 10: NEGOTIATION SKILLS TEST (10 MCQS) ──
  quizQuestions: [
    {
      id: 1,
      questionEn: 'What is negotiation?',
      questionHi: 'नेगोशिएशन क्या है?',
      options: [
        'Arguing with everyone',
        'Discussing to reach an agreement',
        'Avoiding communication',
        'Giving orders',
      ],
      correctIndex: 1,
      explanation: 'Negotiation is a structured dialogue aimed at resolving differences and reaching a mutually acceptable agreement.',
    },
    {
      id: 2,
      questionEn: 'What should you do before starting a negotiation?',
      questionHi: 'बातचीत शुरू करने से पहले क्या करना चाहिए?',
      options: [
        'Prepare your goals',
        'Become angry',
        'Ignore the other person',
        'Accept everything',
      ],
      correctIndex: 0,
      explanation: 'Preparation is the crucial first step: clarify your targets, budget boundaries, and alternatives beforehand.',
    },
    {
      id: 3,
      questionEn: 'What is a counteroffer?',
      questionHi: 'Counteroffer क्या होता है?',
      options: [
        'Ending a conversation',
        'Rejecting all ideas',
        'Suggesting an alternative offer',
        'Avoiding a decision',
      ],
      correctIndex: 2,
      explanation: 'A counteroffer is a revised proposal presented in response to an initial offer that was not fully acceptable.',
    },
    {
      id: 4,
      questionEn: 'Which sentence is polite during negotiation?',
      questionHi: 'बातचीत के दौरान कौन-सा वाक्य विनम्र है?',
      options: [
        'Give me this price.',
        'You must agree.',
        "I don't care.",
        'Could you consider my offer?',
      ],
      correctIndex: 3,
      explanation: '"Could you consider my offer?" is polite, diplomatic, and invites respectful collaboration.',
    },
    {
      id: 5,
      questionEn: 'What is active listening?',
      questionHi: 'Active Listening क्या है?',
      options: [
        'Interrupting someone',
        'Listening carefully and understanding',
        'Speaking continuously',
        'Ignoring opinions',
      ],
      correctIndex: 1,
      explanation: 'Active listening involves concentrating fully, understanding, responding, and remembering what the speaker expresses.',
    },
    {
      id: 6,
      questionEn: 'What should you do if an offer is unfair?',
      questionHi: 'यदि कोई प्रस्ताव अनुचित हो तो आपको क्या करना चाहिए?',
      options: [
        'Accept immediately',
        'Become aggressive',
        'Politely reject or negotiate further',
        'Stop listening',
      ],
      correctIndex: 2,
      explanation: 'Never accept unfair terms; instead, maintain composure, explain why the terms are unviable, and negotiate alternative terms.',
    },
    {
      id: 7,
      questionEn: 'What is the main purpose of compromise?',
      questionHi: 'समझौते का मुख्य उद्देश्य क्या है?',
      options: [
        'Finding a mutually acceptable solution',
        'Winning every argument',
        'Ignoring the problem',
        'Creating conflict',
      ],
      correctIndex: 0,
      explanation: 'Compromise enables parties to trade non-essential concessions so both walk away satisfied with the outcome.',
    },
    {
      id: 8,
      questionEn: 'Which skill helps convince another person?',
      questionHi: 'दूसरे व्यक्ति को सहमत करने में कौन-सा कौशल मदद करता है?',
      options: [
        'Anger',
        'Persuasion',
        'Silence',
        'Interruption',
      ],
      correctIndex: 1,
      explanation: 'Persuasion uses logic, factual evidence, and empathy to guide others toward an agreement.',
    },
    {
      id: 9,
      questionEn: 'What should happen at the end of a successful negotiation?',
      questionHi: 'सफल बातचीत के अंत में क्या होना चाहिए?',
      options: [
        'More arguments',
        'Confusion',
        'A clear agreement',
        'Ignoring the decision',
      ],
      correctIndex: 2,
      explanation: 'A successful negotiation closes with a clear, confirmed agreement and mutual goodwill.',
    },
    {
      id: 10,
      questionEn: 'Why is flexibility important?',
      questionHi: 'लचीलापन क्यों महत्वपूर्ण है?',
      options: [
        'It helps consider alternative solutions',
        'It creates arguments',
        'It prevents listening',
        'It avoids preparation',
      ],
      correctIndex: 0,
      explanation: 'Flexibility allows negotiators to adapt to unexpected constraints and explore creative solutions.',
    },
  ] as QuizQuestionItem[],
};

