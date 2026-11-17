// Authentic Listening B2 Data (Level B2 Upper Intermediate)

export interface MasterclassVideo {
  id: string;
  slotNumber: 1 | 2;
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface AuthenticScenarioExample {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  category: string;
  iconName: 'MessageCircle' | 'Plane' | 'Briefcase' | 'Tv' | 'GraduationCap' | 'ShoppingBag';
  descriptionEnglish: string;
  descriptionHindi: string;
  setting: string;
  speakers: string[];
  ambientType: string;
  audioTranscript: string;
  transcriptHindi: string;
  listeningTipEnglish: string;
  listeningTipHindi: string;
  questions: {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
}

export interface ListeningFeature {
  id: number;
  feature: string;
  englishExplanation: string;
  hindiExplanation: string;
  icon: string;
  exampleSpoken: string;
}

export interface ListeningActivityType {
  id: number;
  activity: string;
  studentTask: string;
  hindiTask: string;
  iconName: string;
  exampleExercise: string;
}

export const AUTHENTIC_LISTENING_B2_DATA = {
  level: 'CEFR B2 · Upper Intermediate',
  unitId: 'b2_u03_authentic_listening',
  title: 'Authentic Listening',
  hindiTitle: 'वास्तविक जीवन में सुनने का अभ्यास',
  subheading: 'Master real-life English: natural speed, native accents, airport announcements, live interviews, news broadcasts, and background ambiance.',

  // ── 2 VIDEO MASTERCLASS SLOTS ──
  masterclassVideos: [
    {
      id: 'video_masterclass_1',
      slotNumber: 1,
      title: 'Masterclass 1: Natural Speed & Connected Speech in Real Life',
      hindiTitle: 'मास्टरक्लास 1: वास्तविक जीवन में बोलने की गति और जुड़े हुए शब्द',
      description: 'Understand how native speakers link words together, elide sounds ("gonna", "wanna", "shoulda"), and use natural intonation in spontaneous conversation.',
      primarySrc: '/videos/Authentic Listening 1.mp4',
      fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      durationText: '12:45 min',
      tag: 'Phonetics & Flow',
    },
    {
      id: 'video_masterclass_2',
      slotNumber: 2,
      title: 'Masterclass 2: Deciphering Public Announcements, News & Interviews',
      hindiTitle: 'मास्टरक्लास 2: हवाई अड्डा घोषणाएँ, समाचार और साक्षात्कार समझना',
      description: 'Techniques for extracting key numbers, dates, gate changes, and speaker viewpoints amidst background acoustics and formal public broadcasting.',
      primarySrc: '/videos/Authentic Listening 2.mp4',
      fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      durationText: '14:20 min',
      tag: 'Real-World Acoustics',
    },
  ] as MasterclassVideo[],

  // ── SECTION 1: EXPLANATION ──
  explanation: {
    definitionEnglish: 'Authentic Listening means listening to real-life English spoken by native and fluent English speakers in natural situations. It helps students understand how people actually speak English in daily life.',
    definitionHindi: 'Authentic Listening का अर्थ है वास्तविक जीवन में लोगों द्वारा बोली जाने वाली स्वाभाविक अंग्रेजी को सुनना और समझना। यह विद्यार्थियों को समझने में मदद करता है कि लोग रोजमर्रा की जिंदगी में वास्तव में अंग्रेजी कैसे बोलते हैं।',
    keyDifferentiatorEnglish: 'Unlike textbook listening, authentic listening includes natural speed, different accents, pauses, background noise, and informal expressions.',
    keyDifferentiatorHindi: 'किताबों में दी गई Listening के विपरीत, Authentic Listening में स्वाभाविक बोलने की गति, अलग-अलग उच्चारण, रुकना, आसपास का शोर और सामान्य बातचीत के शब्द शामिल होते हैं।',
  },

  // ── SECTION 2: 6 EXAMPLES OF AUTHENTIC LISTENING ──
  scenarios: [
    {
      id: 1,
      slug: 'daily_conversations',
      titleEnglish: '1. Daily Conversations',
      titleHindi: 'रोजमर्रा की बातचीत',
      category: 'Spontaneous Dialogue',
      iconName: 'MessageCircle',
      descriptionEnglish: 'Listening to two friends talking about their daily activities, weekend schedules, and college life.',
      descriptionHindi: 'दो दोस्तों की रोजमर्रा की जिंदगी के बारे में बातचीत सुनना।',
      setting: 'Campus cafeteria with ambient coffee cups and chatter',
      speakers: ['Arjun (Student)', 'Kavya (Classmate)'],
      ambientType: 'Café & Campus Background',
      audioTranscript:
        "Hey Kavya! Are you heading to the library now? Honestly, I'm kinda overwhelmed with this economics assignment. Prof. Mehta wants the submission by Friday morning, and I've barely started the market analysis part. Wanna grab a quick coffee and brainstorm for ten minutes?",
      transcriptHindi:
        'अरे काव्या! क्या तुम अभी लाइब्रेरी जा रही हो? सच कहूँ तो मैं इस इकोनॉमिक्स असाइनमेंट को लेकर काफी परेशान हूँ। प्रोफेसर मेहता शुक्रवार सुबह तक सबमिशन चाहते हैं, और मैंने अभी मार्केट एनालिसिस वाला हिस्सा शुरू ही किया है। क्या दस मिनट कॉफी पीते हुए आइडियाज शेयर करना चाहोगी?',
      listeningTipEnglish: 'Notice reduced forms: "kinda" (kind of), "wanna" (want to), and natural conversational flow without stiff textbook pauses.',
      listeningTipHindi: '"kinda" (kind of) और "wanna" (want to) जैसे संक्षिप्त स्वाभाविक शब्दों पर ध्यान दें।',
      questions: [
        {
          id: 101,
          question: 'What is Arjun feeling overwhelmed about?',
          options: ['An economics assignment', 'A math final exam', 'His basketball practice', 'A family function'],
          correctAnswer: 'An economics assignment',
          explanation: 'Arjun states: "Honestly, I\'m kinda overwhelmed with this economics assignment."',
        },
        {
          id: 102,
          question: 'When is the assignment deadline?',
          options: ['Friday morning', 'Monday afternoon', 'Today evening', 'Next month'],
          correctAnswer: 'Friday morning',
          explanation: 'He mentions: "Prof. Mehta wants the submission by Friday morning."',
        },
      ],
    },
    {
      id: 2,
      slug: 'airport_announcements',
      titleEnglish: '2. Airport Announcements',
      titleHindi: 'हवाई अड्डे की घोषणाएँ',
      category: 'Public PA System',
      iconName: 'Plane',
      descriptionEnglish: 'Listening to flight announcements, gate alterations, and travel boarding instructions.',
      descriptionHindi: 'उड़ानों की घोषणाएँ और यात्रा संबंधी निर्देश सुनना।',
      setting: 'International Terminal departure lounge with chimes and boarding calls',
      speakers: ['Terminal Announcer (Clear Public Address)'],
      ambientType: 'Airport Chime & Echo PA',
      audioTranscript:
        "Attention all passengers on flight AI-142 to London Heathrow. There has been an immediate gate change. Flight AI-142 will now be boarding at Gate B-24 instead of Gate A-12. Priority boarding for business class passengers and families with young infants will commence in approximately ten minutes. Please have your boarding passes and passports ready for inspection. Thank you.",
      transcriptHindi:
        'लंदन हीथ्रो जाने वाली उड़ान AI-142 के सभी यात्री कृपया ध्यान दें। गेट में तत्काल परिवर्तन किया गया है। उड़ान AI-142 अब गेट A-12 के स्थान पर गेट B-24 से बोर्ड होगी। बिजनेस क्लास यात्रियों और छोटे बच्चों वाले परिवारों के लिए प्राथमिकता बोर्डिंग लगभग दस मिनट में शुरू होगी। कृपया अपने बोर्डिंग पास और पासपोर्ट निरीक्षण हेतु तैयार रखें। धन्यवाद।',
      listeningTipEnglish: 'Listen specifically for numbers (Flight AI-142), gate designations (B-24 vs A-12), and time estimates (ten minutes).',
      listeningTipHindi: 'उड़ान संख्या (AI-142), नया गेट नंबर (B-24) और समय (दस मिनट) पर विशेष ध्यान केंद्रित करें।',
      questions: [
        {
          id: 201,
          question: 'What is the new boarding gate for flight AI-142?',
          options: ['Gate B-24', 'Gate A-12', 'Gate C-10', 'Gate D-15'],
          correctAnswer: 'Gate B-24',
          explanation: 'The announcement clearly specifies: "...will now be boarding at Gate B-24 instead of Gate A-12."',
        },
        {
          id: 202,
          question: 'When will priority boarding commence?',
          options: ['In approximately ten minutes', 'Immediately', 'In two hours', 'After thirty minutes'],
          correctAnswer: 'In approximately ten minutes',
          explanation: 'Announcer mentions priority boarding will commence in approximately ten minutes.',
        },
      ],
    },
    {
      id: 3,
      slug: 'interviews',
      titleEnglish: '3. Interviews',
      titleHindi: 'साक्षात्कार',
      category: 'Professional Dialogue',
      iconName: 'Briefcase',
      descriptionEnglish: 'Listening to interview questions, spontaneous answers, and professional reasoning.',
      descriptionHindi: 'इंटरव्यू में पूछे गए प्रश्न और उनके उत्तर सुनना।',
      setting: 'Corporate office conference room',
      speakers: ['Interviewer (HR Director)', 'Rohan (Job Applicant)'],
      ambientType: 'Formal Office Room Acoustic',
      audioTranscript:
        "Interviewer: 'Rohan, could you describe a situation where you had to manage conflicting deadlines across two critical projects?' Rohan: 'Certainly. In my previous role at Apex Systems, our primary client requested a major feature overhaul right when we were preparing for a compliance audit. Rather than panicking, I prioritized tasks based on risk assessment, delegated the documentation review to my senior analyst, and focused on the code modifications myself. We successfully delivered both milestones on schedule without compromising code quality.'",
      transcriptHindi:
        'साक्षात्कारकर्ता: "रोहन, क्या आप ऐसी स्थिति के बारे में बता सकते हैं जहाँ आपको दो महत्वपूर्ण प्रोजेक्ट्स में परस्पर विरोधी डेडलाइन संभालनी पड़ी हों?" रोहन: "निश्चित रूप से। एपेक्स सिस्टम्स में मेरी पिछली भूमिका में, मुख्य क्लाइंट ने ठीक उसी समय बड़े फीचर बदलाव का अनुरोध किया जब हम ऑडिट की तैयारी कर रहे थे। घबराने के बजाय, मैंने जोखिम के आधार पर प्राथमिकताओं को तय किया, सीनियर एनालिस्ट को डॉक्यूमेंटेशन का काम सौंपा और खुद कोड संशोधनों पर ध्यान दिया। हमने बिना किसी गुणवत्ता समझौते के दोनों कार्य समय पर पूरे किए।"',
      listeningTipEnglish: 'Focus on how the speaker structures their answer: Situation -> Action taken -> Result achieved (STAR method).',
      listeningTipHindi: 'वक्ता के उत्तर की संरचना पर ध्यान दें: परिस्थिति -> क्या कदम उठाया -> क्या सकारात्मक परिणाम निकला।',
      questions: [
        {
          id: 301,
          question: 'What strategy did Rohan use to manage the conflicting deadlines?',
          options: ['Prioritized tasks based on risk assessment and delegated', 'Asked for a one-month extension', 'Cancelled the compliance audit', 'Worked completely alone without telling anyone'],
          correctAnswer: 'Prioritized tasks based on risk assessment and delegated',
          explanation: 'Rohan states he prioritized tasks based on risk assessment and delegated documentation.',
        },
        {
          id: 302,
          question: 'Where was Rohan previously employed?',
          options: ['Apex Systems', 'Global Tech Corp', 'Metro Bank', 'Skyline Logistics'],
          correctAnswer: 'Apex Systems',
          explanation: 'He specifically mentions "In my previous role at Apex Systems...".',
        },
      ],
    },
    {
      id: 4,
      slug: 'news_reports',
      titleEnglish: '4. News Reports',
      titleHindi: 'समाचार रिपोर्ट',
      category: 'Broadcast Journalism',
      iconName: 'Tv',
      descriptionEnglish: 'Listening to real news broadcasts, anchor delivery, and current events reports.',
      descriptionHindi: 'वास्तविक समाचार और वर्तमान घटनाओं को सुनना।',
      setting: 'Live newsroom broadcasting center',
      speakers: ['News Anchor (Professional Broadcast Speed)'],
      ambientType: 'Studio Audio Broadcast',
      audioTranscript:
        "Good evening. This is the 8 o'clock headline broadcast. Renewable energy generation has reached an unprecedented milestone this quarter, supplying over 42 percent of the nation's total electricity demand. The surge was primarily driven by newly commissioned offshore wind farms and expansive solar parks across the western corridor. Energy regulators confirm that consumer tariffs are anticipated to stabilize heading into the winter quarter. Meanwhile, meteorological officials have issued a coastal rain warning for the southern peninsula.",
      transcriptHindi:
        'शुभ संध्या। यह 8 बजे का मुख्य समाचार बुलेटिन है। नवीकरणीय ऊर्जा उत्पादन ने इस तिमाही में एक अभूतपूर्व मील का पत्थर हासिल किया है, जो देश की कुल बिजली मांग का 42 प्रतिशत से अधिक आपूर्ति कर रहा है। यह वृद्धि मुख्य रूप से नए अपतटीय पवन फार्मों और पश्चिमी गलियारे के सौर पार्कों द्वारा संचालित थी। ऊर्जा नियामकों का कहना है कि सर्दियों में बिजली दरों में स्थिरता आने की संभावना है। इस बीच मौसम विभाग ने दक्षिणी प्रायद्वीप के लिए तटीय वर्षा की चेतावनी जारी की है।',
      listeningTipEnglish: 'News anchors speak rapidly with rhythmic intonation. Listen for the "headline" lead sentence before tracking supportive statistical details.',
      listeningTipHindi: 'समाचार वाचक तीव्र गति और स्पष्ट लय में बोलते हैं। मुख्य हेडलाइन वाक्य के बाद सहायक आंकड़ों को पकड़ने का प्रयास करें।',
      questions: [
        {
          id: 401,
          question: 'What percentage of electricity demand was met by renewable energy?',
          options: ['Over 42 percent', '25 percent', '50 percent', '15 percent'],
          correctAnswer: 'Over 42 percent',
          explanation: 'The anchor announces: "...supplying over 42 percent of the nation\'s total electricity demand."',
        },
        {
          id: 402,
          question: 'Where did meteorological officials issue a rain warning?',
          options: ['Southern peninsula coast', 'Northern mountains', 'Eastern plateau', 'Desert sector'],
          correctAnswer: 'Southern peninsula coast',
          explanation: 'The report concludes: "...issued a coastal rain warning for the southern peninsula."',
        },
      ],
    },
    {
      id: 5,
      slug: 'lectures',
      titleEnglish: '5. Lectures',
      titleHindi: 'व्याख्यान',
      category: 'Academic Listening',
      iconName: 'GraduationCap',
      descriptionEnglish: 'Listening to teachers and university professors explaining complex academic topics.',
      descriptionHindi: 'शिक्षकों द्वारा किसी विषय को समझाते हुए सुनना।',
      setting: 'University lecture auditorium with whiteboard and slide presentation',
      speakers: ['Professor Anand (Physics & Sustainable Tech)'],
      ambientType: 'Auditorium Acoustic',
      audioTranscript:
        "Now class, when we evaluate modern energy transition, the single biggest bottleneck isn't generation capacity—it's grid-scale battery storage. Solar panels generate power during peak daylight hours, but residential demand peaks between 7 PM and 10 PM. Therefore, without next-generation lithium-iron and solid-state storage solutions, excess green energy is effectively curtailed and lost. In next Tuesday's seminar, we will examine thermal storage alternatives in depth.",
      transcriptHindi:
        'अब विद्यार्थियों, जब हम आधुनिक ऊर्जा परिवर्तन का मूल्यांकन करते हैं, तो सबसे बड़ी चुनौती बिजली उत्पादन क्षमता नहीं है—बल्कि ग्रिड-स्तर की बैटरी स्टोरेज है। सोलर पैनल दिन के समय बिजली बनाते हैं, लेकिन घरों में मांग शाम 7 से रात 10 बजे के बीच चरम पर होती है। इसलिए बिना ठोस स्टोरेज समाधानों के हरित ऊर्जा व्यर्थ हो जाती है। अगले मंगलवार के सेमिनार में हम थर्मल स्टोरेज पर गहराई से चर्चा करेंगे।',
      listeningTipEnglish: 'Identify signpost phrases: "Now class...", "The single biggest bottleneck is...", "Therefore...", "In next Tuesday\'s seminar...".',
      listeningTipHindi: '"The single biggest bottleneck isn\'t..." और "Therefore..." जैसे मुख्य तार्किक शब्दों पर विशेष ध्यान दें।',
      questions: [
        {
          id: 501,
          question: 'According to the professor, what is the biggest bottleneck in energy transition?',
          options: ['Grid-scale battery storage', 'Lack of solar panel manufacturing', 'High electricity prices', 'Insufficient consumer interest'],
          correctAnswer: 'Grid-scale battery storage',
          explanation: 'The professor clarifies: "...the single biggest bottleneck isn\'t generation capacity—it\'s grid-scale battery storage."',
        },
        {
          id: 502,
          question: 'During what hours does residential energy demand typically peak?',
          options: ['Between 7 PM and 10 PM', 'Between 12 PM and 2 PM', 'Early morning at 5 AM', 'Midnight at 1 AM'],
          correctAnswer: 'Between 7 PM and 10 PM',
          explanation: 'The lecture highlights residential demand peaks between 7 PM and 10 PM.',
        },
      ],
    },
    {
      id: 6,
      slug: 'customer_conversations',
      titleEnglish: '6. Customer Conversations',
      titleHindi: 'ग्राहक बातचीत',
      category: 'Service & Retail',
      iconName: 'ShoppingBag',
      descriptionEnglish: 'Listening to transactions and service inquiries between customers and shopkeepers/staff.',
      descriptionHindi: 'ग्राहकों और दुकानदारों के बीच बातचीत सुनना।',
      setting: 'Retail electronics and apparel store',
      speakers: ['Customer (Pooja)', 'Store Executive (Karan)'],
      ambientType: 'Store Chime & Cash Register Sound',
      audioTranscript:
        "Customer: 'Hi there, excuse me. I purchased this smart fitness watch last Saturday, but the heart rate monitor keeps disconnecting whenever I start a run. Can I exchange it for a different unit?' Store Executive: 'Hello ma'am! I'd be happy to assist you. Do you happen to have the original receipt and packaging with you?' Customer: 'Yes, right here, along with the digital invoice on my phone.' Store Executive: 'Perfect. Since you are within our seven-day replacement window, let me inspect the device and process a fresh replacement for you immediately.'",
      transcriptHindi:
        'ग्राहक: "नमस्ते, सुनिए। मैंने पिछले शनिवार को यह स्मार्ट फिटनेस वॉच खरीदी थी, लेकिन जब भी मैं दौड़ना शुरू करती हूँ तो हार्ट रेट मॉनिटर डिस्कनेक्ट हो जाता है। क्या मैं इसे दूसरी यूनिट से बदल सकती हूँ?" स्टोर कर्मचारी: "नमस्ते मैम! मैं आपकी सहायता करने में प्रसन्न हूँ। क्या आपके पास मूल रसीद और बॉक्स पैकेजिंग है?" ग्राहक: "हाँ, यह रही, और फोन पर डिजिटल इनवॉइस भी है।" स्टोर कर्मचारी: "बहुत बढ़िया। चूंकि आप हमारी 7-दिन की रिप्लेसमेंट अवधि के भीतर हैं, मैं अभी डिवाइस की जांच करके तुरंत नया पीस बदल देता हूँ।"',
      listeningTipEnglish: 'Listen for polite service inquiries ("Do you happen to have...?") and transactional conditions ("within our seven-day replacement window").',
      listeningTipHindi: 'विनम्र सेवा संवाद ("I\'d be happy to assist you") और स्टोर की नीतियों (7-day replacement window) को ध्यान से सुनें।',
      questions: [
        {
          id: 601,
          question: 'What issue was the customer experiencing with her smartwatch?',
          options: ['The heart rate monitor kept disconnecting during runs', 'The screen was cracked', 'The battery would not charge', 'The strap color was wrong'],
          correctAnswer: 'The heart rate monitor kept disconnecting during runs',
          explanation: 'Customer explicitly states: "...the heart rate monitor keeps disconnecting whenever I start a run."',
        },
        {
          id: 602,
          question: 'What is the store\'s replacement window policy?',
          options: ['Seven-day replacement window', 'Thirty days', 'Twenty-four hours', 'No replacements allowed'],
          correctAnswer: 'Seven-day replacement window',
          explanation: 'The store executive confirms: "Since you are within our seven-day replacement window..."',
        },
      ],
    },
  ] as AuthenticScenarioExample[],

  // ── SECTION 3: IMPORTANT FEATURES OF AUTHENTIC LISTENING ──
  features: [
    {
      id: 1,
      feature: 'Natural Speed',
      englishExplanation: 'People speak at their normal speed without artificial slowing down.',
      hindiExplanation: 'लोग सामान्य गति से बोलते हैं (धीमा किए बिना)।',
      icon: 'Gauge',
      exampleSpoken: 'Native speakers articulate 140–180 words per minute naturally.',
    },
    {
      id: 2,
      feature: 'Different Accents',
      englishExplanation: 'Speakers have different regional and international accents (British, American, Australian, Indian).',
      hindiExplanation: 'लोगों के उच्चारण अलग-अलग होते हैं (ब्रिटिश, अमेरिकन, भारतीय आदि)।',
      icon: 'Globe',
      exampleSpoken: 'Vowel lengths, rhotic "r", and syllable stress differ by country.',
    },
    {
      id: 3,
      feature: 'Background Noise',
      englishExplanation: 'Real-life sounds may be present (traffic, airport chimes, café chatter, echo).',
      hindiExplanation: 'आसपास अन्य वास्तविक आवाजें हो सकती हैं।',
      icon: 'Volume2',
      exampleSpoken: 'Brain learns to filter auditory noise and isolate the target speech.',
    },
    {
      id: 4,
      feature: 'Informal Language',
      englishExplanation: 'People use everyday expressions, phrasal verbs, idioms, and colloquialisms.',
      hindiExplanation: 'लोग सामान्य बोलचाल के शब्द, मुहावरे और संक्षिप्त रूप इस्तेमाल करते हैं।',
      icon: 'MessageSquare',
      exampleSpoken: '"I\'m gonna grab a bite" rather than "I shall purchase a meal."',
    },
    {
      id: 5,
      feature: 'Connected Speech',
      englishExplanation: 'Words often join together, linking sounds and dropping consonants while speaking.',
      hindiExplanation: 'बोलते समय शब्द आपस में जुड़ जाते हैं।',
      icon: 'Link',
      exampleSpoken: '"What do you want to do?" sounds like "Whaddya wanna do?"',
    },
    {
      id: 6,
      feature: 'Hesitation & Fillers',
      englishExplanation: 'Speakers sometimes pause, rephrase, or use fillers ("um", "like", "you know").',
      hindiExplanation: 'बोलते समय लोग रुकते हैं या शब्द दोहराते हैं।',
      icon: 'Clock3',
      exampleSpoken: 'Natural pauses reflect ongoing thought formulation in real time.',
    },
  ] as ListeningFeature[],

  // ── SECTION 4: TYPES OF AUTHENTIC LISTENING ACTIVITIES (LANGUAGE LAB) ──
  labActivities: [
    {
      id: 1,
      activity: 'Listen and Identify',
      studentTask: 'Identify the speaker and situation.',
      hindiTask: 'वक्ता और परिस्थिति पहचानें।',
      iconName: 'UserCheck',
      exampleExercise: 'Recognize whether the speaker is a pilot, anchor, doctor, or customer.',
    },
    {
      id: 2,
      activity: 'Listen for Details',
      studentTask: 'Find names, places, dates, and numbers.',
      hindiTask: 'नाम, स्थान, तारीख और संख्या पहचानें।',
      iconName: 'Hash',
      exampleExercise: 'Extract gate number (B-24), percentage (42%), or price ($120).',
    },
    {
      id: 3,
      activity: 'Main Idea',
      studentTask: 'Identify the main core message.',
      hindiTask: 'मुख्य विचार समझें।',
      iconName: 'Lightbulb',
      exampleExercise: 'State in one sentence what the entire conversation was about.',
    },
    {
      id: 4,
      activity: 'Listen and Summarize',
      studentTask: 'Write a short summary of the key message.',
      hindiTask: 'संक्षिप्त सारांश लिखें।',
      iconName: 'FileText',
      exampleExercise: 'Condense a 2-minute lecture into a 3-bullet-point synopsis.',
    },
    {
      id: 5,
      activity: 'Listen and Retell',
      studentTask: 'Explain what you heard in your own spoken words.',
      hindiTask: 'सुनी हुई बात अपने शब्दों में बताएं।',
      iconName: 'Mic',
      exampleExercise: 'Record a 45-second spoken retell of the audio news report.',
    },
    {
      id: 6,
      activity: 'Missing Words (Cloze)',
      studentTask: 'Fill in missing words from the audio transcript.',
      hindiTask: 'खाली स्थानों में सही शब्द भरें।',
      iconName: 'Edit3',
      exampleExercise: 'Listen and write down fast connected words like "kinda", "overwhelmed".',
    },
    {
      id: 7,
      activity: 'Speaker Identification',
      studentTask: 'Identify different speakers and their relationships.',
      hindiTask: 'अलग-अलग वक्ताओं को पहचानें।',
      iconName: 'Users',
      exampleExercise: 'Differentiate between the manager, candidate, and interview panel.',
    },
    {
      id: 8,
      activity: 'Note Taking',
      studentTask: 'Write important points and keywords while listening.',
      hindiTask: 'महत्वपूर्ण बातें और मुख्य बिंदु लिखें।',
      iconName: 'Bookmark',
      exampleExercise: 'Jot down lecture subtopics: generation vs grid-scale battery storage.',
    },
    {
      id: 9,
      activity: 'True or False',
      studentTask: 'Identify correct and incorrect statements based on audio.',
      hindiTask: 'सही और गलत कथन पहचानें।',
      iconName: 'CheckCheck',
      exampleExercise: 'True/False: The customer was outside the replacement window.',
    },
    {
      id: 10,
      activity: 'Opinion Identification',
      studentTask: "Understand the speaker's feelings, stance, or opinion.",
      hindiTask: 'वक्ता की राय या भावनाएँ समझें।',
      iconName: 'HeartHandshake',
      exampleExercise: 'Determine if the speaker is optimistic, critical, or anxious.',
    },
  ] as ListeningActivityType[],
};

