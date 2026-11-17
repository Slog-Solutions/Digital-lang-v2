export interface QuestionWordRow {
  word: string;
  hindi: string;
  use: string;
}

export interface BilingualSentence {
  en: string;
  hi: string;
}

export interface ConversationLine {
  speaker: 'A' | 'B';
  en: string;
  hi: string;
}

export interface SituationGroup {
  title: string;
  items: BilingualSentence[];
}

export interface AskingPracticeItem {
  id: number;
  hindi: string;
  modelAnswer: string;
  acceptedAnswers: string[];
}

export const COMMON_QUESTION_WORDS: QuestionWordRow[] = [
  { word: 'What', hindi: 'क्या', use: 'चीज़ या जानकारी' },
  { word: 'Who', hindi: 'कौन', use: 'व्यक्ति' },
  { word: 'Where', hindi: 'कहाँ', use: 'स्थान' },
  { word: 'When', hindi: 'कब', use: 'समय' },
  { word: 'Why', hindi: 'क्यों', use: 'कारण' },
  { word: 'Which', hindi: 'कौन-सा', use: 'चुनाव' },
  { word: 'Whose', hindi: 'किसका', use: 'अधिकार' },
  { word: 'How', hindi: 'कैसे', use: 'तरीका' },
  { word: 'How much', hindi: 'कितना', use: 'कीमत / मात्रा' },
  { word: 'How many', hindi: 'कितने', use: 'गिनती' },
];

export const ASKING_INFO_EXAMPLES: BilingualSentence[] = [
  { en: 'What is your name?', hi: 'आपका नाम क्या है?' },
  { en: 'Where do you live?', hi: 'आप कहाँ रहते हैं?' },
  { en: 'What is your profession?', hi: 'आपका पेशा क्या है?' },
  { en: 'Who is your teacher?', hi: 'आपका शिक्षक कौन है?' },
  { en: 'When is your birthday?', hi: 'आपका जन्मदिन कब है?' },
  { en: 'Why are you late?', hi: 'आपको देर क्यों हुई?' },
  { en: 'How are you?', hi: 'आप कैसे हैं?' },
  { en: 'How much does it cost?', hi: 'इसकी कीमत कितनी है?' },
  { en: 'Which subject do you like?', hi: 'आपको कौन-सा विषय पसंद है?' },
  { en: 'How many brothers do you have?', hi: 'आपके कितने भाई हैं?' },
];

export const PERSONAL_INFO_CONVERSATION: ConversationLine[] = [
  { speaker: 'A', en: 'What is your name?', hi: 'आपका नाम क्या है?' },
  { speaker: 'B', en: 'My name is Rahul.', hi: 'मेरा नाम राहुल है।' },
  { speaker: 'A', en: 'Where are you from?', hi: 'आप कहाँ से हैं?' },
  { speaker: 'B', en: 'I am from Dehradun.', hi: 'मैं देहरादून से हूँ।' },
  { speaker: 'A', en: 'What do you do?', hi: 'आप क्या करते हैं?' },
  { speaker: 'B', en: 'I am a student.', hi: 'मैं एक विद्यार्थी हूँ।' },
  { speaker: 'A', en: 'What are your hobbies?', hi: 'आपके शौक क्या हैं?' },
  { speaker: 'B', en: 'I like reading and playing cricket.', hi: 'मुझे पढ़ना और क्रिकेट खेलना पसंद है।' },
];

export const POLITE_WAYS_EXAMPLES: BilingualSentence[] = [
  { en: 'Can you tell me your name?', hi: 'क्या आप मुझे अपना नाम बता सकते हैं?' },
  { en: 'Could you please help me?', hi: 'क्या आप कृपया मेरी मदद कर सकते हैं?' },
  { en: 'May I know your address?', hi: 'क्या मैं आपका पता जान सकता हूँ?' },
  { en: 'Could you explain this?', hi: 'क्या आप इसे समझा सकते हैं?' },
  { en: 'Can I ask you a question?', hi: 'क्या मैं आपसे एक सवाल पूछ सकता हूँ?' },
  { en: 'Would you mind sharing the details?', hi: 'क्या आप जानकारी साझा करेंगे?' },
];

export const SITUATION_GROUPS: SituationGroup[] = [
  {
    title: 'At a College (कॉलेज में)',
    items: [
      { en: 'Where is the computer lab?', hi: 'कंप्यूटर लैब कहाँ है?' },
      { en: 'What time does the class start?', hi: 'क्लास कितने बजे शुरू होती है?' },
      { en: 'Who is our English teacher?', hi: 'हमारे अंग्रेज़ी शिक्षक कौन हैं?' },
    ],
  },
  {
    title: 'At a Railway Station (रेलवे स्टेशन पर)',
    items: [
      { en: 'Where is platform number 2?', hi: 'प्लेटफॉर्म नंबर 2 कहाँ है?' },
      { en: 'When will the train arrive?', hi: 'ट्रेन कब आएगी?' },
      { en: 'How much is the ticket?', hi: 'टिकट कितने का है?' },
    ],
  },
  {
    title: 'At an Office (ऑफिस में)',
    items: [
      { en: 'Who is the manager?', hi: 'मैनेजर कौन हैं?' },
      { en: 'What are the office timings?', hi: 'ऑफिस का समय क्या है?' },
      { en: 'Where should I submit this document?', hi: 'मुझे यह दस्तावेज़ कहाँ जमा करना चाहिए?' },
    ],
  },
];

export const ASKING_PRACTICE_ITEMS: AskingPracticeItem[] = [
  {
    id: 1,
    hindi: 'आपका नाम क्या है?',
    modelAnswer: 'What is your name?',
    acceptedAnswers: ['what is your name', "what's your name"],
  },
  {
    id: 2,
    hindi: 'आप कहाँ रहते हैं?',
    modelAnswer: 'Where do you live?',
    acceptedAnswers: ['where do you live'],
  },
  {
    id: 3,
    hindi: 'आपकी उम्र कितनी है?',
    modelAnswer: 'How old are you?',
    acceptedAnswers: ['how old are you', 'what is your age', "what's your age"],
  },
  {
    id: 4,
    hindi: 'आप क्या करते हैं?',
    modelAnswer: 'What do you do?',
    acceptedAnswers: ['what do you do'],
  },
  {
    id: 5,
    hindi: 'आपका जन्मदिन कब है?',
    modelAnswer: 'When is your birthday?',
    acceptedAnswers: ['when is your birthday', "when's your birthday"],
  },
  {
    id: 6,
    hindi: 'आपका पसंदीदा विषय कौन-सा है?',
    modelAnswer: 'Which is your favourite subject?',
    acceptedAnswers: [
      'which is your favourite subject',
      'which is your favorite subject',
      'what is your favourite subject',
      'what is your favorite subject',
      'which subject do you like',
    ],
  },
  {
    id: 7,
    hindi: 'आप अंग्रेज़ी क्यों सीख रहे हैं?',
    modelAnswer: 'Why are you learning English?',
    acceptedAnswers: ['why are you learning english', 'why are you studying english'],
  },
  {
    id: 8,
    hindi: 'कॉलेज कहाँ है?',
    modelAnswer: 'Where is the college?',
    acceptedAnswers: ['where is the college', 'where is college', "where's the college"],
  },
  {
    id: 9,
    hindi: 'आप ऑफिस कैसे जाते हैं?',
    modelAnswer: 'How do you go to office?',
    acceptedAnswers: ['how do you go to office', 'how do you go to the office'],
  },
  {
    id: 10,
    hindi: 'इस किताब की कीमत कितनी है?',
    modelAnswer: 'How much does this book cost?',
    acceptedAnswers: [
      'how much does this book cost',
      'what is the price of this book',
      'what is the cost of this book',
      'how much is this book',
    ],
  },
];

export const SPEAKING_ACTIVITY_QUESTIONS: string[] = [
  'What is your name?',
  'Where do you live?',
  'What is your favourite food?',
  'Which language do you speak?',
  'What do you do in your free time?',
  'Why are you learning English?',
  'How do you come to college?',
  'Who is your best friend?',
  'What is your future goal?',
  'How many languages do you know?',
];

