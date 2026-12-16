const fs = require('fs');

const rawSentencePairs = [
  { id: 1, en: "My name is Rahul.", hi: "मेरा नाम राहुल है।" },
  { id: 2, en: "I am a student.", hi: "मैं एक विद्यार्थी हूँ।" },
  { id: 3, en: "I am happy.", hi: "मैं खुश हूँ।" },
  { id: 4, en: "This is my book.", hi: "यह मेरी किताब है।" },
  { id: 5, en: "That is my house.", hi: "वह मेरा घर है।" },
  { id: 6, en: "I am ready.", hi: "मैं तैयार हूँ।" },
  { id: 7, en: "He is my friend.", hi: "वह मेरा दोस्त है।" },
  { id: 8, en: "She is my sister.", hi: "वह मेरी बहन है।" },
  { id: 9, en: "We are friends.", hi: "हम दोस्त हैं।" },
  { id: 10, en: "They are at home.", hi: "वे घर पर हैं।" },
  { id: 11, en: "It is a beautiful day.", hi: "आज का दिन सुंदर है।" },
  { id: 12, en: "Please sit down.", hi: "कृपया बैठ जाइए।" },
  { id: 13, en: "Stand up.", hi: "खड़े हो जाइए।" },
  { id: 14, en: "Come here.", hi: "यहाँ आइए।" },
  { id: 15, en: "Open the door.", hi: "दरवाज़ा खोलिए।" },
  { id: 16, en: "I wake up early.", hi: "मैं जल्दी उठता/उठती हूँ।" },
  { id: 17, en: "I brush my teeth.", hi: "मैं अपने दाँत साफ करता/करती हूँ।" },
  { id: 18, en: "I take a bath every day.", hi: "मैं हर दिन नहाता/नहाती हूँ।" },
  { id: 19, en: "I eat breakfast in the morning.", hi: "मैं सुबह नाश्ता करता/करती हूँ।" },
  { id: 20, en: "I go to college by bus.", hi: "मैं बस से कॉलेज जाता/जाती हूँ।" },
  { id: 21, en: "I study English every day.", hi: "मैं हर दिन अंग्रेज़ी पढ़ता/पढ़ती हूँ।" },
  { id: 22, en: "My classes start at nine.", hi: "मेरी कक्षाएँ नौ बजे शुरू होती हैं।" },
  { id: 23, en: "I return home in the evening.", hi: "मैं शाम को घर लौटता/लौटती हूँ।" },
  { id: 24, en: "I help my parents.", hi: "मैं अपने माता-पिता की मदद करता/करती हूँ।" },
  { id: 25, en: "I go to bed at ten.", hi: "मैं दस बजे सोने जाता/जाती हूँ।" },
  { id: 26, en: "How are you?", hi: "आप कैसे हैं?" },
  { id: 27, en: "What is your name?", hi: "आपका नाम क्या है?" },
  { id: 28, en: "Where do you live?", hi: "आप कहाँ रहते हैं?" },
  { id: 29, en: "What are you doing?", hi: "आप क्या कर रहे हैं?" },
  { id: 30, en: "Where are you going?", hi: "आप कहाँ जा रहे हैं?" },
  { id: 31, en: "Could you help me, please?", hi: "क्या आप कृपया मेरी मदद कर सकते हैं?" },
  { id: 32, en: "Can you speak slowly?", hi: "क्या आप धीरे बोल सकते हैं?" },
  { id: 33, en: "Please repeat that.", hi: "कृपया उसे दोहराइए।" },
  { id: 34, en: "I do not understand.", hi: "मुझे समझ नहीं आया।" },
  { id: 35, en: "What does this word mean?", hi: "इस शब्द का क्या अर्थ है?" },
  { id: 36, en: "Nice to meet you.", hi: "आपसे मिलकर अच्छा लगा।" },
  { id: 37, en: "I will call you later.", hi: "मैं आपको बाद में फ़ोन करूँगा/करूँगी।" },
  { id: 38, en: "Please wait for a moment.", hi: "कृपया एक पल इंतज़ार कीजिए।" },
  { id: 39, en: "I am on my way.", hi: "मैं रास्ते में हूँ।" },
  { id: 40, en: "See you tomorrow.", hi: "कल मिलते हैं।" },
  { id: 41, en: "How much does this cost?", hi: "इसकी कीमत कितनी है?" },
  { id: 42, en: "I would like a glass of water.", hi: "मुझे एक गिलास पानी चाहिए।" },
  { id: 43, en: "Where is the nearest bus stop?", hi: "सबसे नज़दीकी बस स्टॉप कहाँ है?" },
  { id: 44, en: "I am looking for the railway station.", hi: "मैं रेलवे स्टेशन ढूँढ़ रहा/रही हूँ।" },
  { id: 45, en: "Please show me the way.", hi: "कृपया मुझे रास्ता बताइए।" },
  { id: 46, en: "I have an appointment today.", hi: "आज मेरी एक मुलाकात तय है।" },
  { id: 47, en: "I am feeling tired.", hi: "मुझे थकान महसूस हो रही है।" },
  { id: 48, en: "Could I speak to the manager?", hi: "क्या मैं मैनेजर से बात कर सकता/सकती हूँ?" },
  { id: 49, en: "I need some more time.", hi: "मुझे थोड़ा और समय चाहिए।" },
  { id: 50, en: "Thank you for your help.", hi: "आपकी मदद के लिए धन्यवाद।" },
  { id: 51, en: "I have been learning English for two years.", hi: "मैं दो साल से अंग्रेज़ी सीख रहा/रही हूँ।" },
  { id: 52, en: "Although it was raining, we went outside.", hi: "हालाँकि बारिश हो रही थी, फिर भी हम बाहर गए।" },
  { id: 53, en: "If you work hard, you will improve.", hi: "यदि आप मेहनत करेंगे, तो आप बेहतर होंगे।" },
  { id: 54, en: "I could not attend the meeting because I was ill.", hi: "मैं बीमार होने के कारण बैठक में शामिल नहीं हो सका/सकी।" },
  { id: 55, en: "She speaks English more confidently than before.", hi: "वह पहले की तुलना में अधिक आत्मविश्वास से अंग्रेज़ी बोलती है।" },
  { id: 56, en: "I am looking forward to meeting you.", hi: "मैं आपसे मिलने के लिए उत्सुक हूँ।" },
  { id: 57, en: "You should think carefully before making a decision.", hi: "आपको निर्णय लेने से पहले ध्यान से सोचना चाहिए।" },
  { id: 58, en: "The train had already left when we reached the station.", hi: "जब हम स्टेशन पहुँचे, तब तक ट्रेन जा चुकी थी।" },
  { id: 59, en: "I would have helped you if I had known about the problem.", hi: "अगर मुझे समस्या के बारे में पता होता, तो मैं आपकी मदद करता/करती।" },
  { id: 60, en: "The more you practise, the more confident you become.", hi: "आप जितना अधिक अभ्यास करते हैं, उतना ही अधिक आत्मविश्वासी बनते हैं।" }
];

function getLevelMeta(id) {
  if (id <= 15) {
    return {
      levelId: 1,
      levelTitle: "Level 1: Basics",
      levelShortName: "Basics",
      levelBadge: "Level 1 • Basics"
    };
  }
  if (id <= 25) {
    return {
      levelId: 2,
      levelTitle: "Level 2: Daily Routine",
      levelShortName: "Daily Routine",
      levelBadge: "Level 2 • Daily Routine"
    };
  }
  if (id <= 40) {
    return {
      levelId: 3,
      levelTitle: "Level 3: Questions and Conversations",
      levelShortName: "Questions",
      levelBadge: "Level 3 • Questions & Dialogues"
    };
  }
  if (id <= 50) {
    return {
      levelId: 4,
      levelTitle: "Level 4: Common Situations",
      levelShortName: "Situations",
      levelBadge: "Level 4 • Common Situations"
    };
  }
  return {
    levelId: 5,
    levelTitle: "Level 5: Intermediate English",
    levelShortName: "Intermediate",
    levelBadge: "Level 5 • Intermediate English"
  };
}

const allSentences = rawSentencePairs.map(s => {
  const meta = getLevelMeta(s.id);
  return {
    id: s.id,
    en: s.en,
    hi: s.hi,
    levelId: meta.levelId,
    levelTitle: meta.levelTitle,
    levelShortName: meta.levelShortName,
    levelBadge: meta.levelBadge
  };
});

const levels = [
  {
    levelId: 1,
    title: "Level 1: Basics",
    shortName: "Basics",
    badge: "Level 1 • Basics",
    rangeText: "Sentences 01 – 15",
    description: "Foundational self-introductions, present identity, feelings, and basic imperative commands.",
    icon: "🌱",
    sentences: allSentences.filter(s => s.levelId === 1)
  },
  {
    levelId: 2,
    title: "Level 2: Daily Routine",
    shortName: "Daily Routine",
    badge: "Level 2 • Daily Routine",
    rangeText: "Sentences 16 – 25",
    description: "Simple present habit statements, daily schedules, transit, and family life.",
    icon: "⏰",
    sentences: allSentences.filter(s => s.levelId === 2)
  },
  {
    levelId: 3,
    title: "Level 3: Questions and Conversations",
    shortName: "Questions",
    badge: "Level 3 • Questions & Dialogues",
    rangeText: "Sentences 26 – 40",
    description: "Essential conversational questions, polite requests, clarification inquiries, and courtesy phrases.",
    icon: "💬",
    sentences: allSentences.filter(s => s.levelId === 3)
  },
  {
    levelId: 4,
    title: "Level 4: Common Situations",
    shortName: "Situations",
    badge: "Level 4 • Common Situations",
    rangeText: "Sentences 41 – 50",
    description: "Practical real-world English for shopping, transit, appointments, polite hospitality, and service inquiries.",
    icon: "🧭",
    sentences: allSentences.filter(s => s.levelId === 4)
  },
  {
    levelId: 5,
    title: "Level 5: Intermediate English",
    shortName: "Intermediate",
    badge: "Level 5 • Intermediate English",
    rangeText: "Sentences 51 – 60",
    description: "Complex sentence structures, subordinate clauses (although, if, because), past perfect, conditionals, and correlation patterns.",
    icon: "🎓",
    sentences: allSentences.filter(s => s.levelId === 5)
  }
];

const cleanPayload = {
  ALL_SENTENCES: allSentences,
  SENTENCE_READING_LEVELS: levels
};

fs.writeFileSync('scripts/content-inputs/sentences_clean.json', JSON.stringify(cleanPayload, null, 2), 'utf8');
console.log('Successfully wrote sentences_clean.json with all 60 clean sentences and 5 levels!');

