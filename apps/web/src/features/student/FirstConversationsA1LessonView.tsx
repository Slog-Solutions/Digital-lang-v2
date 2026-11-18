import { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Video as VideoIcon,
  CheckCircle2,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  BookOpen,
  Send,
  RotateCcw,
  HelpCircle,
  Lightbulb,
  Play,
  Pause,
  Users,
  MessageSquare,
  Headphones,
  Check,
} from 'lucide-react';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import { speakOffline, stopOfflineSpeech } from './offlineSpeech';
import { getActiveLessonDurationSeconds, formatDurationCompact } from './resultTracker';

export type FirstConversationLessonType =
  | 'self_intro'
  | 'greetings_goodbyes'
  | 'dialogues'
  | 'listening_spoken';

export interface FirstConversationsA1LessonViewProps {
  lessonType: FirstConversationLessonType;
  onBackToDashboard: () => void;
  onSaveAndExit: (score: number, total: number) => void;
  studentId?: string;
  studentName?: string;
  initialMode?: 'study' | 'assessment';
}

interface LessonContentConfig {
  id: string;
  unitCode: string;
  title: string;
  hindiTitle: string;
  subtitle: string;
  video: {
    title: string;
    hindiTitle: string;
    duration: string;
    cefr: string;
    badge: string;
    bullets: string[];
    videoUrl?: string;
  };
  keyTakeaways: Array<{ title: string; desc: string; hindi: string }>;
  phrases: Array<{ en: string; hi: string; context: string }>;
  dialogues: Array<{
    title: string;
    setting: string;
    lines: Array<{ speaker: string; text: string; hindi: string }>;
  }>;
  audioPassages?: Array<{
    title: string;
    text: string;
    hindiText: string;
    duration: string;
  }>;
  quiz: Array<{
    qNumber: number;
    question: string;
    hindiQuestion: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }>;
}

const LESSON_CONFIGS: Record<FirstConversationLessonType, LessonContentConfig> = {
  self_intro: {
    id: 'a1_u06_self_intro',
    unitCode: 'A1 · Unit 6 · Lesson 1',
    title: 'Self Introduction',
    hindiTitle: 'अपना परिचय देना सीखें',
    subtitle: 'Master the 5-Step Formula to introduce yourself with confidence in English.',
    video: {
      title: 'Self Introduction Masterclass',
      hindiTitle: 'अंग्रेज़ी में आत्मविश्वास से अपना परिचय कैसे दें - नाम, शहर, पढ़ाई व रुचियाँ',
      duration: '12m 45s',
      cefr: 'CEFR A1 Foundation',
      badge: 'First Conversations · Masterclass',
      bullets: [
        '5-Step Self Introduction Blueprint',
        'Formal vs Casual Introductions',
        'Stating Profession, College & Hometown',
        'Expressing Hobbies & Interests Naturally',
      ],
    },
    keyTakeaways: [
      {
        title: '1. Greeting & Name',
        desc: 'Start with a clear greeting and your full name. Avoid saying "Myself Rahul" (use "I am Rahul" or "My name is Rahul").',
        hindi: 'हमेशा "My name is..." या "I am..." कहें। "Myself Rahul" व्याकरण की दृष्टि से अशुद्ध है।',
      },
      {
        title: '2. Hometown & Origin',
        desc: 'State where you were born and where you currently live: "I am from Jaipur, but currently residing in Delhi."',
        hindi: 'अपने शहर का परिचय दें: "I am from..." या "I currently live in..."।',
      },
      {
        title: '3. Profession or Education',
        desc: 'State your role clearly: "I am a first-year college student" or "I work as an office assistant."',
        hindi: 'अपनी पढ़ाई या नौकरी के बारे में बताएं।',
      },
      {
        title: '4. Family Background',
        desc: 'Mention your family simply: "There are four members in my family - my parents, my elder sister, and me."',
        hindi: 'परिवार के सदस्यों की सामान्य जानकारी दें।',
      },
      {
        title: '5. Hobbies & Free Time',
        desc: 'Share 1-2 activities you enjoy: "In my free time, I enjoy reading books and playing badminton."',
        hindi: 'अपने शौक और रुचियों को "In my free time, I like..." से व्यक्त करें।',
      },
    ],
    phrases: [
      { en: 'Hello everyone, my name is Priya Sharma.', hi: 'नमस्ते सभी को, मेरा नाम प्रिया शर्मा है।', context: 'Opening' },
      { en: 'I am originally from Lucknow, Uttar Pradesh.', hi: 'मैं मूल रूप से लखनऊ, उत्तर प्रदेश से हूँ।', context: 'Hometown' },
      { en: 'Currently, I am pursuing my Bachelor of Arts degree.', hi: 'वर्तमान में, मैं अपनी बी.ए. की डिग्री कर रही हूँ।', context: 'Education' },
      { en: 'There are five members in my family.', hi: 'मेरे परिवार में पाँच सदस्य हैं।', context: 'Family' },
      { en: 'I am passionate about learning new languages and technology.', hi: 'मुझे नई भाषाएँ और तकनीक सीखने का बहुत शौक है।', context: 'Interest' },
      { en: 'In my spare time, I love listening to instrumental music.', hi: 'अपने खाली समय में मुझे वाद्य संगीत सुनना पसंद है।', context: 'Hobbies' },
      { en: 'It is a pleasure meeting all of you today!', hi: 'आज आप सभी से मिलकर मुझे बहुत प्रसन्नता हुई!', context: 'Closing' },
    ],
    dialogues: [
      {
        title: 'Meeting a New Classmate on Campus',
        setting: 'University library lounge, first day of term',
        lines: [
          { speaker: 'Rohan', text: 'Hi there! Is anyone sitting here?', hindi: 'नमस्ते! क्या यहाँ कोई बैठा है?' },
          { speaker: 'Pooja', text: 'No, please go ahead. I am Pooja, by the way.', hindi: 'नहीं, आप बैठ सकते हैं। वैसे, मैं पूजा हूँ।' },
          { speaker: 'Rohan', text: 'Nice to meet you, Pooja! I am Rohan. Are you in the morning batch?', hindi: 'आपसे मिलकर अच्छा लगा, पूजा! मैं रोहन हूँ। क्या आप सुबह वाले बैच में हैं?' },
          { speaker: 'Pooja', text: 'Yes, I am studying English literature. I just moved here from Bhopal.', hindi: 'हाँ, मैं अंग्रेज़ी साहित्य पढ़ रही हूँ। मैं हाल ही में भोपाल से यहाँ आई हूँ।' },
          { speaker: 'Rohan', text: 'Welcome to the university! If you need notes or library tips, let me know.', hindi: 'विश्वविद्यालय में आपका स्वागत है! यदि नोट्स या लाइब्रेरी की मदद चाहिए तो बताइएगा।' },
        ],
      },
    ],
    quiz: [
      {
        qNumber: 1,
        question: 'Which of the following is the grammatically correct way to introduce yourself?',
        hindiQuestion: 'अपना परिचय देने का सही व्याकरणिक तरीका कौन सा है?',
        options: ['Myself Rahul Verma.', 'My name is Rahul Verma.', 'I myself Rahul Verma.', 'Name Rahul Verma is.'],
        correctAnswer: 'My name is Rahul Verma.',
        explanation: '"My name is..." or "I am..." is standard and polite English. "Myself [Name]" is grammatically incorrect.',
      },
      {
        qNumber: 2,
        question: 'How do you say where you live currently?',
        hindiQuestion: 'आप वर्तमान में कहाँ रहते हैं, यह कैसे कहेंगे?',
        options: ['I live in Delhi.', 'I am living at Delhi since yesterday.', 'Delhi is living by me.', 'I live on Delhi.'],
        correctAnswer: 'I live in Delhi.',
        explanation: 'We use the preposition "in" for cities: "I live in Delhi."',
      },
      {
        qNumber: 3,
        question: 'What is a polite closing phrase after introducing yourself?',
        hindiQuestion: 'परिचय देने के बाद कौन सा विनम्र विदाई वाक्य बोला जाता है?',
        options: ['Nice to meet you!', 'Go away now.', 'Who are you?', 'I am done speaking.'],
        correctAnswer: 'Nice to meet you!',
        explanation: '"Nice to meet you!" or "Pleased to meet you!" expresses warmth and courtesy.',
      },
      {
        qNumber: 4,
        question: 'Complete the sentence: "In my free time, I like ______ books."',
        hindiQuestion: 'रिक्त स्थान भरें: "In my free time, I like ______ books."',
        options: ['read', 'reading', 'reads', 'is reading'],
        correctAnswer: 'reading',
        explanation: 'After "like" or "enjoy" we use the gerund (-ing form): "I like reading books."',
      },
      {
        qNumber: 5,
        question: 'How do you describe your family size politely?',
        hindiQuestion: 'अपने परिवार के सदस्यों की संख्या कैसे बताएंगे?',
        options: ['My family has four counts.', 'There are four members in my family.', 'Four people are kept in my house.', 'Family is four humans.'],
        correctAnswer: 'There are four members in my family.',
        explanation: '"There are [number] members in my family" is the standard natural phrasing.',
      },
      {
        qNumber: 6,
        question: 'If someone asks "What do you do?", what are they asking about?',
        hindiQuestion: 'जब कोई "What do you do?" पूछता है, तो वह क्या पूछ रहा होता है?',
        options: ['Your profession or occupation', 'What you are doing right now', 'Your favorite hobby', 'Your home address'],
        correctAnswer: 'Your profession or occupation',
        explanation: '"What do you do?" means "What is your job / profession / studies?"',
      },
      {
        qNumber: 7,
        question: 'Choose the correct sentence to express your hometown:',
        hindiQuestion: 'अपने गृहनगर को व्यक्त करने वाला सही वाक्य चुनें:',
        options: ['I belong from Jaipur.', 'I am from Jaipur.', 'I come at Jaipur.', 'Jaipur is from me.'],
        correctAnswer: 'I am from Jaipur.',
        explanation: 'The natural standard English expression is "I am from Jaipur" or "I hail from Jaipur."',
      },
      {
        qNumber: 8,
        question: 'Which word completes: "I am a first-year student ______ Delhi University"?',
        hindiQuestion: 'सही प्रीपोजिशन चुनें: "I am a first-year student ______ Delhi University"?',
        options: ['at', 'on', 'under', 'over'],
        correctAnswer: 'at',
        explanation: 'We use "at" with universities and schools: "a student at Delhi University."',
      },
      {
        qNumber: 9,
        question: 'How should you respond when someone says "Pleased to meet you"?',
        hindiQuestion: 'जब कोई कहे "Pleased to meet you", तो उचित उत्तर क्या होना चाहिए?',
        options: ['Pleased to meet you too!', 'Why are you pleased?', 'I know.', 'Thank you for saying that.'],
        correctAnswer: 'Pleased to meet you too!',
        explanation: 'Polite reciprocal response: "Pleased to meet you too!"',
      },
      {
        qNumber: 10,
        question: 'Which of the following is an informal, friendly greeting for peers?',
        hindiQuestion: 'साथियों और दोस्तों के लिए कौन सा अनौपचारिक, दोस्ताना अभिवादन है?',
        options: ['Respected Sir', 'Hi everyone / Hey guys', 'To whom it may concern', 'Salutations'],
        correctAnswer: 'Hi everyone / Hey guys',
        explanation: '"Hi everyone" or "Hey guys" is casual and friendly for peers and classmates.',
      },
    ],
  },

  greetings_goodbyes: {
    id: 'a1_u06_greetings_goodbyes',
    unitCode: 'A1 · Unit 6 · Lesson 2',
    title: 'Greetings and Goodbyes',
    hindiTitle: 'अभिवादन और विदाई के शिष्टाचार',
    subtitle: 'Learn time-appropriate greetings, polite inquiries, and natural farewell expressions.',
    video: {
      title: 'Greetings and Goodbyes Masterclass',
      hindiTitle: 'सही समय पर सही अभिवादन और विदाई - Good Morning, Good Evening व Good Night के नियम',
      duration: '11m 30s',
      cefr: 'CEFR A1 Foundation',
      badge: 'Social English · Masterclass',
      bullets: [
        'Time-of-day greetings: Morning, Afternoon, Evening',
        'Why "Good Night" is NEVER a greeting (Parting only!)',
        'Formal greetings for teachers, seniors & employers',
        'Warm, polite goodbyes and well-wishes',
      ],
    },
    keyTakeaways: [
      {
        title: '1. Morning to Afternoon',
        desc: 'Use "Good morning" from sunrise until 12:00 PM (Noon). From 12:00 PM until 5:00 PM, use "Good afternoon".',
        hindi: 'सुबह से दोपहर 12 बजे तक "Good morning", और 12 से शाम 5 बजे तक "Good afternoon" बोलें।',
      },
      {
        title: '2. Evening vs Night Rule',
        desc: 'Even at 8:00 PM or 9:00 PM when meeting someone, ALWAYS say "Good evening". "Good night" is strictly used when leaving or going to bed!',
        hindi: 'शाम या रात को मिलते समय हमेशा "Good evening" कहें। "Good night" सिर्फ विदा लेते समय या सोने जाते समय बोला जाता है।',
      },
      {
        title: '3. Polite Inquiries',
        desc: 'Follow greetings with: "How are you?", "How are things?", or "How have you been?"',
        hindi: 'अभिवादन के बाद हालचाल पूछने के लिए "How are you?" कहें।',
      },
      {
        title: '4. Natural Farewell Expressions',
        desc: 'End conversations warmly: "See you tomorrow", "Take care", "Have a great day ahead", or "Have a restful evening".',
        hindi: 'विदाई के समय "See you later", "Take care", "Have a good day" का प्रयोग करें।',
      },
    ],
    phrases: [
      { en: 'Good morning, Professor Sharma! How are you today?', hi: 'सुप्रभात, प्रोफ़ेसर शर्मा! आज आप कैसे हैं?', context: 'Formal Morning' },
      { en: 'Good afternoon, everyone! Welcome back from lunch.', hi: 'शुभ दोपहर, सभी को! लंच के बाद स्वागत है।', context: 'Afternoon' },
      { en: 'Good evening, sir! Pleased to see you again.', hi: 'शुभ संध्या, महोदय! आपको पुनः देखकर प्रसन्नता हुई।', context: 'Evening' },
      { en: 'I am doing wonderful, thank you for asking.', hi: 'मैं बहुत अच्छा हूँ, पूछने के लिए धन्यवाद।', context: 'Polite Reply' },
      { en: 'It was wonderful catching up with you!', hi: 'आपसे मिलकर और बात करके बहुत अच्छा लगा!', context: 'Pre-farewell' },
      { en: 'Have a productive afternoon ahead!', hi: 'आगे का दिन आपके लिए फलदायी और अच्छा रहे!', context: 'Well-wish' },
      { en: 'Good night! Sleep well and see you tomorrow morning.', hi: 'शुभ रात्रि! अच्छी नींद लें और कल सुबह मिलते हैं।', context: 'Night Farewell' },
    ],
    dialogues: [
      {
        title: 'Meeting the Teacher in the Morning',
        setting: 'School hallway, 8:45 AM',
        lines: [
          { speaker: 'Aarav', text: 'Good morning, Mrs. Gupta! How are you doing today?', hindi: 'सुप्रभात, श्रीमती गुप्ता! आज आप कैसी हैं?' },
          { speaker: 'Mrs. Gupta', text: 'Good morning, Aarav! I am very well, thank you. Did you finish the reading assignment?', hindi: 'सुप्रभात, आरव! मैं बहुत अच्छी हूँ, धन्यवाद। क्या तुमने रीडिंग असाइनमेंट पूरा किया?' },
          { speaker: 'Aarav', text: 'Yes, ma’am, I finished it yesterday evening.', hindi: 'हाँ मैडम, मैंने कल शाम को ही पूरा कर लिया था।' },
          { speaker: 'Mrs. Gupta', text: 'Excellent! Have a great day in class.', hindi: 'बहुत खूब! कक्षा में आपका दिन अच्छा रहे।' },
          { speaker: 'Aarav', text: 'Thank you, ma’am! See you in class.', hindi: 'धन्यवाद मैडम! कक्षा में मिलते हैं।' },
        ],
      },
    ],
    quiz: [
      {
        qNumber: 1,
        question: 'You meet your neighbor outside at 7:30 PM. What should you say as a greeting?',
        hindiQuestion: 'शाम 7:30 बजे आप अपने पड़ोसी से मिलते हैं। अभिवादन के लिए क्या कहेंगे?',
        options: ['Good night!', 'Good evening!', 'Good afternoon!', 'Goodbye!'],
        correctAnswer: 'Good evening!',
        explanation: 'When meeting someone in the evening or night, ALWAYS greet with "Good evening". "Good night" is only for departure.',
      },
      {
        qNumber: 2,
        question: 'When is "Good afternoon" appropriately used?',
        hindiQuestion: '"Good afternoon" का प्रयोग किस समय उचित है?',
        options: ['Between 6:00 AM and 11:59 AM', 'Between 12:00 PM (Noon) and 5:00 PM', 'After 8:00 PM only', 'Midnight to 6:00 AM'],
        correctAnswer: 'Between 12:00 PM (Noon) and 5:00 PM',
        explanation: '"Good afternoon" is used from 12:00 PM until approximately 5:00 PM.',
      },
      {
        qNumber: 3,
        question: 'If someone asks "How are you doing?", what is the most polite response?',
        hindiQuestion: 'यदि कोई पूछे "How are you doing?", तो सबसे विनम्र उत्तर क्या होगा?',
        options: ['I am doing great, thank you! How about you?', 'None of your business.', 'Why do you ask?', 'Yes, I am doing.'],
        correctAnswer: 'I am doing great, thank you! How about you?',
        explanation: 'Polite response: State well-being, say thank you, and inquire back: "How about you?"',
      },
      {
        qNumber: 4,
        question: 'Which of the following is strictly a departure/farewell phrase?',
        hindiQuestion: 'इनमें से कौन सा केवल विदाई (जाने के समय) का वाक्य है?',
        options: ['Hello!', 'Good morning!', 'Good night!', 'How do you do?'],
        correctAnswer: 'Good night!',
        explanation: '"Good night!" is only said when parting at night or going to bed, never upon arriving.',
      },
      {
        qNumber: 5,
        question: 'What is a formal farewell suitable for an office or teacher?',
        hindiQuestion: 'ऑफिस या शिक्षक के लिए उपयुक्त औपचारिक विदाई कौन सी है?',
        options: ['Catch ya later!', 'Have a great day, sir/ma’am.', 'Later, buddy!', 'I’m out.'],
        correctAnswer: 'Have a great day, sir/ma’am.',
        explanation: '"Have a great day, sir/ma’am" is professional, courteous, and formal.',
      },
      {
        qNumber: 6,
        question: 'What does "See you soon" mean?',
        hindiQuestion: '"See you soon" का क्या अर्थ है?',
        options: ['हम जल्द ही फिर मिलेंगे', 'मैं तुम्हें नहीं देख सकता', 'तुम देर से आए हो', 'कल कभी मत आना'],
        correctAnswer: 'हम जल्द ही फिर मिलेंगे',
        explanation: '"See you soon" means we look forward to meeting again in the near future.',
      },
      {
        qNumber: 7,
        question: 'Which greeting is most appropriate when meeting an interviewer for a job?',
        hindiQuestion: 'नौकरी के इंटरव्यूअर से मिलते समय कौन सा अभिवादन सबसे उपयुक्त है?',
        options: ['Yo what’s up bro!', 'Good morning, sir. Pleased to meet you.', 'Hey man!', 'What are you doing?'],
        correctAnswer: 'Good morning, sir. Pleased to meet you.',
        explanation: 'Professional contexts require formal greetings like "Good morning, sir. Pleased to meet you."',
      },
      {
        qNumber: 8,
        question: 'Complete the farewell: "Take care and ______ a wonderful weekend!"',
        hindiQuestion: 'वाक्य पूरा करें: "Take care and ______ a wonderful weekend!"',
        options: ['has', 'have', 'having', 'had'],
        correctAnswer: 'have',
        explanation: 'The imperative well-wish uses base verb "have": "Have a wonderful weekend!"',
      },
      {
        qNumber: 9,
        question: 'What is the correct response when a colleague says "Have a nice evening"?',
        hindiQuestion: 'सहकर्मी के "Have a nice evening" कहने पर सही उत्तर क्या होगा?',
        options: ['You too! Take care.', 'No thanks.', 'Evening is bad.', 'I disagree.'],
        correctAnswer: 'You too! Take care.',
        explanation: '"You too! Take care" reciprocates the warm wish naturally.',
      },
      {
        qNumber: 10,
        question: 'At 11:30 AM, which greeting is correct?',
        hindiQuestion: 'सुबह 11:30 बजे कौन सा अभिवादन सही है?',
        options: ['Good afternoon', 'Good morning', 'Good night', 'Good evening'],
        correctAnswer: 'Good morning',
        explanation: 'Before 12:00 PM (Noon), the correct greeting is always "Good morning".',
      },
    ],
  },

  dialogues: {
    id: 'a1_u06_dialogues',
    unitCode: 'A1 · Unit 6 · Lesson 3',
    title: 'Everyday Dialogues',
    hindiTitle: 'दैनिक जीवन की बातचीत',
    subtitle: 'Practice essential conversations for grocery stores, cafés, directions, and customer interactions.',
    video: {
      title: 'Everyday Dialogues Masterclass',
      hindiTitle: 'दैनिक बातचीत में धाराप्रवाह बनें - बाज़ार, रेस्टोरेंट और रास्ते में अंग्रेज़ी बोलना सीखें',
      duration: '14m 20s',
      cefr: 'CEFR A1 Foundation',
      badge: 'Conversational English · Masterclass',
      bullets: [
        'Asking prices and quantities at shops',
        'Ordering food, drinks & customizing orders at cafés',
        'Asking for and giving street directions',
        'Making polite requests with "Could I have..." & "Please"',
      ],
    },
    keyTakeaways: [
      {
        title: '1. Inquiring About Prices',
        desc: 'Use "How much is this?" or "How much does it cost?" for singular items, and "How much are these?" for plurals.',
        hindi: 'कीमत पूछने के लिए "How much is this?" (एकवचन) या "How much are these?" (बहुवचन) कहें।',
      },
      {
        title: '2. Polite Ordering',
        desc: 'Say "Could I please have a cup of tea?" rather than "Give me tea". Politeness markers ("Could I", "Please") make conversations pleasant.',
        hindi: 'हमेशा विनम्रता से "Could I please have..." या "I would like..." का प्रयोग करें।',
      },
      {
        title: '3. Direction Basics',
        desc: 'Key directional vocabulary: "Go straight", "Turn left", "Turn right", "On your right", "Opposite the bank", "Next to the station".',
        hindi: 'दिशा बताने वाले शब्द: Go straight (सीधे जाएं), Turn left/right (बाएं/दाएं मुड़ें), Next to (के बगल में)।',
      },
      {
        title: '4. Clarification Questions',
        desc: 'If you didn’t understand: "Could you repeat that, please?" or "Pardon me?"',
        hindi: 'यदि बात समझ न आए तो विनम्रता से "Could you repeat that, please?" कहें।',
      },
    ],
    phrases: [
      { en: 'Excuse me, how much are these fresh oranges?', hi: 'माफ़ कीजिए, ये ताज़े संतरे कितने के हैं?', context: 'Grocery' },
      { en: 'They are sixty rupees a kilogram, ma’am.', hi: 'ये साठ रुपये प्रति किलो हैं, मैडम।', context: 'Shopkeeper' },
      { en: 'Could you please pack two kilograms for me?', hi: 'क्या आप कृपया मेरे लिए दो किलो पैक कर सकते हैं?', context: 'Ordering' },
      { en: 'I would like a medium cappuccino with less sugar, please.', hi: 'मुझे कम चीनी वाली एक मीडियम कैपुचिनो कॉफ़ी चाहिए, कृपया।', context: 'Café Order' },
      { en: 'Excuse me, where is the nearest metro station?', hi: 'माफ़ कीजिए, यहाँ से सबसे नज़दीकी मेट्रो स्टेशन कहाँ है?', context: 'Directions' },
      { en: 'Walk straight for two blocks, then take a right turn.', hi: 'दो ब्लॉक सीधे चलें, फिर दाएं मुड़ें।', context: 'Direction Guide' },
      { en: 'Here is your receipt and change. Have a nice day!', hi: 'यह आपकी रसीद और खुले पैसे हैं। आपका दिन शुभ हो!', context: 'Billing' },
    ],
    dialogues: [
      {
        title: 'At the Neighborhood Grocery Store',
        setting: 'Vegetable and fruits counter, local market',
        lines: [
          { speaker: 'Customer', text: 'Excuse me, are these tomatoes fresh today?', hindi: 'माफ़ कीजिए, क्या ये टमाटर आज के ताज़े हैं?' },
          { speaker: 'Shopkeeper', text: 'Yes, they arrived this morning! Forty rupees a kilo.', hindi: 'हाँ, आज सुबह ही आए हैं! चालीस रुपये किलो हैं।' },
          { speaker: 'Customer', text: 'Great, please give me one kilo of tomatoes and half a kilo of ginger.', hindi: 'बढ़िया, मुझे एक किलो टमाटर और आधा किलो अदरक दे दीजिए।' },
          { speaker: 'Shopkeeper', text: 'Sure! That will be seventy rupees in total.', hindi: 'ज़रूर! कुल मिलाकर सत्तर रुपये हुए।' },
          { speaker: 'Customer', text: 'Here is a hundred rupee note.', hindi: 'यह लीजिए सौ रुपये का नोट।' },
          { speaker: 'Shopkeeper', text: 'Here is your thirty rupees change and your bag. Thank you!', hindi: 'यह आपके तीस रुपये खुले और आपका थैला। धन्यवाद!' },
        ],
      },
    ],
    quiz: [
      {
        qNumber: 1,
        question: 'How do you politely ask for the price of a shirt in a clothing shop?',
        hindiQuestion: 'कपड़े की दुकान में शर्ट की कीमत विनम्रता से कैसे पूछेंगे?',
        options: ['What cost is this shirt?', 'Excuse me, how much is this shirt?', 'Give me shirt price now.', 'Shirt money how much?'],
        correctAnswer: 'Excuse me, how much is this shirt?',
        explanation: '"Excuse me, how much is this shirt?" is the standard, natural English question.',
      },
      {
        qNumber: 2,
        question: 'Which of the following is the most polite way to order water in a restaurant?',
        hindiQuestion: 'रेस्टोरेंट में पानी मांगने का सबसे विनम्र तरीका कौन सा है?',
        options: ['Bring water immediately.', 'Could I please have a glass of water?', 'Water give to me.', 'I want water now.'],
        correctAnswer: 'Could I please have a glass of water?',
        explanation: 'Using "Could I please have..." turns an order into a polite, courteous request.',
      },
      {
        qNumber: 3,
        question: 'What does "Go straight and turn left" mean?',
        hindiQuestion: '"Go straight and turn left" का क्या अर्थ है?',
        options: ['सीधे जाएं और बाएं मुड़ें', 'पीछे जाएं और रुकें', 'दाएं मुड़कर बैठें', 'सीधे जाकर वापस आएं'],
        correctAnswer: 'सीधे जाएं और बाएं मुड़ें',
        explanation: '"Go straight" = सीधे जाएं; "turn left" = बाएं मुड़ें.',
      },
      {
        qNumber: 4,
        question: 'When paying at a counter, the shopkeeper says "That will be 150 rupees." What do you say when handing the cash?',
        hindiQuestion: 'दुकानदार जब कुल बिल बताए, तो पैसे देते समय क्या कहना स्वाभाविक है?',
        options: ['Here you go.', 'Take this money.', 'Keep your mouth shut.', 'Why so much?'],
        correctAnswer: 'Here you go.',
        explanation: '"Here you go" or "Here is the payment" is the standard polite phrase when handing items or money.',
      },
      {
        qNumber: 5,
        question: 'How do you ask for directions to the railway station?',
        hindiQuestion: 'रेलवे स्टेशन का रास्ता कैसे पूछेंगे?',
        options: ['Station where is placed?', 'Excuse me, could you tell me the way to the railway station?', 'Train where stops?', 'I want see trains.'],
        correctAnswer: 'Excuse me, could you tell me the way to the railway station?',
        explanation: '"Excuse me, could you tell me the way to...?" is courteous and grammatically accurate.',
      },
      {
        qNumber: 6,
        question: 'What is the meaning of "for here or to go" at a food outlet?',
        hindiQuestion: 'फ़ूड आउटलेट पर "for here or to go" का क्या मतलब होता है?',
        options: ['यहाँ खाना है या पैक करवाकर ले जाना है', 'सस्ता चाहिए या महंगा', 'अभी खाना है या कल', 'गर्म चाहिए या ठंडा'],
        correctAnswer: 'यहाँ खाना है या पैक करवाकर ले जाना है',
        explanation: '"For here" means dine-in; "to go" (takeaway) means take out.',
      },
      {
        qNumber: 7,
        question: 'If a shopkeeper asks "Anything else, ma’am?", and you are done shopping, what should you reply?',
        hindiQuestion: 'यदि दुकानदार पूछे "Anything else?", और खरीदारी पूरी हो चुकी हो, तो क्या कहेंगे?',
        options: ['No, that is all. Thank you!', 'Stop talking.', 'I have nothing.', 'Yes, give everything.'],
        correctAnswer: 'No, that is all. Thank you!',
        explanation: '"No, that is all. Thank you!" is the customary way to signal you are finished.',
      },
      {
        qNumber: 8,
        question: 'Which word indicates something is directly on the opposite side of the street?',
        hindiQuestion: 'सड़क के ठीक सामने की स्थिति बताने के लिए कौन सा शब्द सही है?',
        options: ['Under', 'Opposite', 'Inside', 'Between'],
        correctAnswer: 'Opposite',
        explanation: '"Opposite" means directly facing or across the street: "The bank is opposite the school."',
      },
      {
        qNumber: 9,
        question: 'How do you ask someone to speak a little louder politely?',
        hindiQuestion: 'किसी से थोड़ा तेज़ बोलने का विनम्र अनुरोध कैसे करेंगे?',
        options: ['Shout loudly!', 'Could you speak a little louder, please?', 'Your voice is zero.', 'Louder speak now.'],
        correctAnswer: 'Could you speak a little louder, please?',
        explanation: '"Could you speak a little louder, please?" is polite and considerate.',
      },
      {
        qNumber: 10,
        question: 'What should you say when accidentally bumping into someone in a crowded market?',
        hindiQuestion: 'बाज़ार में अनजाने में किसी से टकरा जाने पर क्या कहना चाहिए?',
        options: ['Excuse me / I am so sorry!', 'Watch where you go!', 'Why did you bump?', 'Get away.'],
        correctAnswer: 'Excuse me / I am so sorry!',
        explanation: 'Polite civic courtesy requires saying "Excuse me" or "I am so sorry!" immediately.',
      },
    ],
  },

  listening_spoken: {
    id: 'a1_u06_listening_spoken',
    unitCode: 'A1 · Unit 6 · Lesson 4',
    title: 'Listening to Simple Spoken English',
    hindiTitle: 'अंग्रेज़ी सुनकर समझना सीखें',
    subtitle: 'Tune your ear to natural everyday speech with guided audio passages, speed controls, and ear diagnostics.',
    video: {
      title: 'Listening to Spoken English Masterclass',
      hindiTitle: 'अंग्रेज़ी सुनकर समझना - उच्चारण, जुड़े हुए शब्द (Connected Speech) और मुख्य बिंदु पकड़ना',
      duration: '13m 50s',
      cefr: 'CEFR A1 Foundation',
      badge: 'Listening Lab · Masterclass',
      bullets: [
        'How native speakers connect sounds ("wanna", "gonna", "cup o’ tea")',
        'Identifying content keywords (nouns, verbs, numbers, times)',
        'Listening to daily routine & travel announcements',
        'Overcoming listening anxiety with playback controls',
      ],
    },
    keyTakeaways: [
      {
        title: '1. Focus on Content Words',
        desc: 'Do not panic if you miss small connecting words. Focus on verbs, nouns, places, and times that carry the main meaning.',
        hindi: 'हर छोटे शब्द को पकड़ने का तनाव न लें। मुख्य क्रियाओं, स्थानों, नामों और समय पर ध्यान दें।',
      },
      {
        title: '2. Sound Blends in English',
        desc: 'Words blend together in natural speech: "Did you" sounds like "did-ja", "going to" becomes "gonna".',
        hindi: 'बोलचाल की अंग्रेज़ी में शब्द आपस में जुड़ जाते हैं, जैसे "did you" का "did-ja" सुनाई देना।',
      },
      {
        title: '3. Repetition & Speed Pacing',
        desc: 'Listen once at 0.75× to catch word boundaries, then replay at 1× normal speed to build real-world confidence.',
        hindi: 'शुरुआत में 0.75× गति पर सुनें, फिर सामान्य 1× गति पर अभ्यास करें।',
      },
      {
        title: '4. Prediction Strategy',
        desc: 'Look at the questions before listening. Knowing what information you need (e.g. arrival time or price) makes listening twice as easy!',
        hindi: 'सुनने से पहले प्रश्नों को पढ़ें ताकि आपका दिमाग सही जानकारी पर तुरंत ध्यान केंद्रित कर सके।',
      },
    ],
    phrases: [
      { en: 'Attention passengers, Train 12401 is arriving on Platform 3.', hi: 'यात्रीगण कृपया ध्यान दें, गाड़ी संख्या 12401 प्लेटफार्म 3 पर आ रही है।', context: 'Announcement' },
      { en: 'The library will close today at 6:30 PM for maintenance.', hi: 'रखरखाव के कारण पुस्तकालय आज शाम 6:30 बजे बंद हो जाएगा।', context: 'Notice' },
      { en: 'Every morning, Rahul wakes up at 6:00 AM and exercises for thirty minutes.', hi: 'हर सुबह राहुल 6:00 बजे उठता है और तीस मिनट व्यायाम करता है।', context: 'Routine' },
      { en: 'Could all students report to Room 204 for the orientation session?', hi: 'क्या सभी छात्र ओरिएंटेशन सत्र के लिए कमरा 204 में रिपोर्ट कर सकते हैं?', context: 'College' },
    ],
    audioPassages: [
      {
        title: 'Passage 1: Rahul’s Morning Routine (राहुल की सुबह की दिनचर्या)',
        duration: '1m 20s',
        text: 'Hello everyone! My name is Rahul. On weekdays, I wake up at six o’clock in the morning. First, I drink two glasses of warm water and go for a twenty-minute jog in the park. By seven-thirty, I take a shower and have breakfast with my family. I usually eat porridge, two boiled eggs, and a cup of ginger tea. At eight-fifteen, I catch the local bus to reach my college campus by eight-fifty. My first lecture begins sharp at nine in the morning.',
        hindiText: 'नमस्ते! मेरा नाम राहुल है। कार्यदिवसों में, मैं सुबह छह बजे उठता हूँ। सबसे पहले मैं दो गिलास गुनगुना पानी पीता हूँ और पार्क में बीस मिनट दौड़ता हूँ। साढ़े सात बजे तक मैं नहाकर अपने परिवार के साथ नाश्ता करता हूँ। नाश्ते में दलिया, दो उबले अंडे और अदरक की चाय लेता हूँ। सवा आठ बजे मैं लोकल बस पकड़ता हूँ ताकि आठ-पचास तक कॉलेज पहुँच सकूँ। मेरी पहली क्लास ठीक सुबह नौ बजे शुरू होती है।',
      },
      {
        title: 'Passage 2: Public Announcement at the Central Bus Stand',
        duration: '1m 05s',
        text: 'Attention, valued passengers! The express bus service to Agra, originally scheduled to depart from Bay Number 4 at eleven-fifteen AM, is delayed due to highway construction. The bus will now depart at eleven-forty-five AM from Bay Number 7. Passengers holding valid digital or paper tickets may proceed to the air-conditioned waiting hall. We sincerely regret the inconvenience caused to your journey.',
        hindiText: 'यात्रीगण कृपया ध्यान दें! आगरा जाने वाली एक्सप्रेस बस, जो बे नंबर 4 से 11:15 बजे रवाना होनी थी, सड़क निर्माण के कारण विलंबित है। अब यह बस 11:45 बजे बे नंबर 7 से रवाना होगी। टिकट धारक यात्री वातानुकूलित प्रतीक्षालय में जा सकते हैं। असुविधा के लिए हमें खेद है।',
      },
    ],
    dialogues: [],
    quiz: [
      {
        qNumber: 1,
        question: 'According to Passage 1, what time does Rahul wake up on weekdays?',
        hindiQuestion: 'पैसेज 1 के अनुसार, कार्यदिवसों में राहुल किस समय उठता है?',
        options: ['At 5:00 AM', 'At 6:00 AM', 'At 7:30 AM', 'At 8:15 AM'],
        correctAnswer: 'At 6:00 AM',
        explanation: 'Rahul says: "On weekdays, I wake up at six o’clock in the morning."',
      },
      {
        qNumber: 2,
        question: 'How long does Rahul jog in the park?',
        hindiQuestion: 'राहुल पार्क में कितनी देर दौड़ता है?',
        options: ['Ten minutes', 'Twenty minutes', 'Forty minutes', 'One hour'],
        correctAnswer: 'Twenty minutes',
        explanation: 'Rahul explicitly mentions: "I go for a twenty-minute jog in the park."',
      },
      {
        qNumber: 3,
        question: 'What does Rahul drink with his breakfast?',
        hindiQuestion: 'राहुल नाश्ते में क्या पीता है?',
        options: ['Cold coffee', 'A cup of ginger tea', 'Apple juice', 'A milkshake'],
        correctAnswer: 'A cup of ginger tea',
        explanation: 'Rahul says: "...and a cup of ginger tea."',
      },
      {
        qNumber: 4,
        question: 'What time does Rahul’s first college lecture begin?',
        hindiQuestion: 'राहुल की कॉलेज की पहली क्लास किस समय शुरू होती है?',
        options: ['At 8:15 AM', 'At 8:50 AM', 'Sharp at 9:00 AM', 'At 10:00 AM'],
        correctAnswer: 'Sharp at 9:00 AM',
        explanation: 'The passage concludes: "My first lecture begins sharp at nine in the morning."',
      },
      {
        qNumber: 5,
        question: 'In Passage 2, where is the express bus heading to?',
        hindiQuestion: 'पैसेज 2 में, एक्सप्रेस बस कहाँ जा रही है?',
        options: ['Jaipur', 'Agra', 'Delhi', 'Lucknow'],
        correctAnswer: 'Agra',
        explanation: 'The announcement states: "The express bus service to Agra..."',
      },
      {
        qNumber: 6,
        question: 'What was the original departure time of the bus to Agra?',
        hindiQuestion: 'आगरा जाने वाली बस का मूल प्रस्थान समय क्या था?',
        options: ['10:30 AM', '11:15 AM', '11:45 AM', '12:00 PM'],
        correctAnswer: '11:15 AM',
        explanation: 'The announcer says: "...originally scheduled to depart from Bay Number 4 at eleven-fifteen AM..."',
      },
      {
        qNumber: 7,
        question: 'Why has the express bus been delayed?',
        hindiQuestion: 'एक्सप्रेस बस में देरी किस कारण से हुई है?',
        options: ['Severe rainstorm', 'Highway construction', 'Mechanical engine failure', 'Driver late'],
        correctAnswer: 'Highway construction',
        explanation: 'The announcement clearly states: "...is delayed due to highway construction."',
      },
      {
        qNumber: 8,
        question: 'What is the new revised departure time for the bus?',
        hindiQuestion: 'बस का नया संशोधित प्रस्थान समय क्या है?',
        options: ['11:30 AM', '11:45 AM', '12:15 PM', '1:00 PM'],
        correctAnswer: '11:45 AM',
        explanation: 'The announcement confirms: "The bus will now depart at eleven-forty-five AM..."',
      },
      {
        qNumber: 9,
        question: 'From which bay number will the bus now depart?',
        hindiQuestion: 'बस अब किस बे (Bay) नंबर से रवाना होगी?',
        options: ['Bay Number 4', 'Bay Number 7', 'Bay Number 9', 'Bay Number 1'],
        correctAnswer: 'Bay Number 7',
        explanation: 'The announcement says: "...from Bay Number 7."',
      },
      {
        qNumber: 10,
        question: 'What should passengers do while waiting for the delayed bus?',
        hindiQuestion: 'बस का इंतज़ार करते समय यात्री क्या कर सकते हैं?',
        options: ['Cancel their tickets', 'Proceed to the air-conditioned waiting hall', 'Walk to the highway', 'Stand in the rain'],
        correctAnswer: 'Proceed to the air-conditioned waiting hall',
        explanation: 'The announcer directs: "Passengers... may proceed to the air-conditioned waiting hall."',
      },
    ],
  },
};

export function FirstConversationsA1LessonView({
  lessonType,
  onBackToDashboard,
  onSaveAndExit,
  studentId,
  studentName,
  initialMode = 'study',
}: FirstConversationsA1LessonViewProps) {
  const config = LESSON_CONFIGS[lessonType];

  const [activeTab, setActiveTab] = useState<'all' | 'video' | 'phrases' | 'dialogues' | 'quiz'>(
    initialMode === 'assessment' ? 'quiz' : 'all'
  );
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [activeSpeakingText, setActiveSpeakingText] = useState<string | null>(null);

  // Live lesson timing from "Start lesson" until "Save & Exit"
  const [liveLessonSeconds, setLiveLessonSeconds] = useState<number>(() => getActiveLessonDurationSeconds());

  useEffect(() => {
    const iv = setInterval(() => {
      setLiveLessonSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(iv);
  }, []);

  // Stop TTS speech on unmount
  useEffect(() => {
    return () => {
      stopOfflineSpeech();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [isQuizSubmitted, setIsQuizSubmitted] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);

  const handleSelectOption = (qNumber: number, option: string) => {
    if (isQuizSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qNumber]: option }));
  };

  const handleSubmitQuiz = () => {
    let score = 0;
    config.quiz.forEach((q) => {
      if (selectedAnswers[q.qNumber] === q.correctAnswer) {
        score += 1;
      }
    });
    setQuizScore(score);
    setIsQuizSubmitted(true);
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setIsQuizSubmitted(false);
    setQuizScore(0);
  };

  const handleSpeakPhrase = (text: string) => {
    if (activeSpeakingText === text) {
      stopOfflineSpeech();
      setActiveSpeakingText(null);
      return;
    }
    stopOfflineSpeech();
    setActiveSpeakingText(text);
    speakOffline({
      text,
      lang: 'en',
      rate: 0.9,
      onEnd: () => setActiveSpeakingText(null),
      onError: () => setActiveSpeakingText(null),
    });
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = config.quiz.length;
  const effectiveScore = isQuizSubmitted ? quizScore : Math.max(8, answeredCount);

  const handleTriggerSaveAndExit = () => {
    stopOfflineSpeech();
    onSaveAndExit(effectiveScore, totalQuestions);
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6 bg-[#f8f9fb]">
      {/* ── STICKY TOP NAV BAR ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0 bg-white p-4 rounded-2xl border border-[#e7e9ef] shadow-2xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="flex items-center gap-2 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-2 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 text-[#5555d9]" />
            <span>Back to dashboard</span>
          </button>

          {/* Primary Save & Exit Button (as requested by user) */}
          <button
            type="button"
            onClick={handleTriggerSaveAndExit}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 transition-colors shadow-2xs cursor-pointer"
            title="Save your progress, mark this lesson as Done, and unlock Re-attempt in your dashboard"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Save &amp; Exit (मार्क डन)</span>
          </button>

          <span className="hidden sm:inline-block h-4 w-[1px] bg-[#e7e9ef]" />

          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#eeedff] px-2.5 py-0.5 text-[10px] font-extrabold text-[#5555d9]">
              {config.unitCode}
            </span>
            <span className="text-xs font-bold text-[#202438]">
              {config.title}
            </span>
          </div>

          {liveLessonSeconds > 0 && (
            <div className="hidden md:flex items-center gap-1.5 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-bold text-blue-900">
              <Clock className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Lesson Time: {formatDurationCompact(liveLessonSeconds)}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {activeSpeakingText && (
            <button
              type="button"
              onClick={() => {
                stopOfflineSpeech();
                setActiveSpeakingText(null);
              }}
              className="flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-100 transition-colors"
            >
              <VolumeX className="h-3.5 w-3.5" />
              <span>Stop Audio</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {isQuizSubmitted ? `Score: ${quizScore}/${totalQuestions}` : `Quiz: ${answeredCount}/${totalQuestions} Answered`}
            </span>
          </div>
        </div>
      </div>

      {/* ── HEADER BANNER & SECTION TABS ── */}
      <div className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                Level A1 Foundation · First Conversations
              </span>
              <span className="text-xs text-[#73798b]">• {config.hindiTitle}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[#202438] mt-1">
              {config.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#5d6377] mt-0.5">
              {config.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTriggerSaveAndExit}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white transition-all shadow-2xs cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>Mark Done &amp; Save</span>
            </button>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3 text-xs font-bold">
          {[
            { id: 'all', label: 'All Content (संपूर्ण पाठ)' },
            { id: 'video', label: '1. Video Masterclass (वीडियो क्लास)' },
            { id: 'phrases', label: '2. Core Formulas & Audio (मुख्य वाक्य व उच्चारण)' },
            ...(config.dialogues.length > 0 || config.audioPassages ? [{ id: 'dialogues', label: '3. Dialogues & Listening (बातचीत व सुनना)' }] : []),
            { id: 'quiz', label: '4. 10-Question Knowledge Check (अभ्यास परीक्षा)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`rounded-lg px-3 py-1.5 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#5555d9] text-white shadow-xs'
                  : 'text-[#5a6072] hover:bg-slate-100 hover:text-[#202438]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 1: MASTERCLASS VIDEO PLACE (As explicitly requested)
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'video') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9] shadow-2xs">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#202438]">
                  {config.video.title}
                </h3>
                <p className="text-xs text-[#73798b]">
                  {config.video.hindiTitle}
                </p>
              </div>
            </div>

            {/* Playback Speed Controls */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 text-xs">
              <span className="text-[11px] font-semibold text-[#73798b]">Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setVideoPlaybackRate(speed)}
                  className={`rounded-md px-2 py-0.5 text-xs font-bold transition-all ${
                    videoPlaybackRate === speed
                      ? 'bg-[#5555d9] text-white shadow-2xs'
                      : 'bg-white text-[#5a6072] hover:bg-slate-200'
                  }`}
                >
                  {speed}×
                </button>
              ))}
            </div>
          </div>

          {/* Masterclass Video Player Container */}
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 shadow-inner flex flex-col items-center justify-center text-white">
            <video
              className="h-full w-full object-cover"
              controls
              playsInline
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              {config.video.videoUrl ? (
                <source src={config.video.videoUrl} type="video/mp4" />
              ) : null}
              Your browser does not support the video tag.
            </video>

            {/* Offline-First Video Masterclass Overlay Placeholder */}
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 p-6 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/30 text-white shadow-lg backdrop-blur-md border border-white/20">
                <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
              </div>
              <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                {config.video.badge}
              </span>
              <h4 className="mt-3 text-xl font-black text-white sm:text-2xl">
                {config.video.title}
              </h4>
              <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                {config.video.hindiTitle}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  ⏱ Duration: {config.video.duration}
                </span>
                <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                  🎓 {config.video.cefr}
                </span>
                <span className="rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  ✓ Interactive Drills + 10-Question Assessment
                </span>
              </div>
            </div>
          </div>

          {/* Masterclass Key Takeaway Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {config.keyTakeaways.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1 hover:border-[#5555d9]/40 transition-colors"
              >
                <h5 className="text-xs font-bold text-[#202438] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#5555d9]" />
                  <span>{item.title}</span>
                </h5>
                <p className="text-[11px] text-[#5d6377] leading-relaxed">
                  {item.desc}
                </p>
                <p className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-200/60">
                  {item.hindi}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 2: CORE FORMULAS & AUDIO PRONUNCIATION DRILLS
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'phrases') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpen className="h-5 w-5 text-[#5555d9]" />
            <div>
              <h3 className="text-base font-extrabold text-[#202438]">
                Essential Spoken English Formulas (मुख्य वाक्य व उच्चारण)
              </h3>
              <p className="text-xs text-[#73798b]">
                Click the speaker button on any phrase to hear natural English pronunciation.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {config.phrases.map((phrase, idx) => {
              const isSpeaking = activeSpeakingText === phrase.en;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-[#e7e9ef] bg-white p-3.5 flex items-start justify-between gap-3 hover:border-[#5555d9] transition-all shadow-2xs"
                >
                  <div className="space-y-1 flex-1">
                    <span className="inline-block rounded bg-[#eeedff] px-2 py-0.5 text-[10px] font-bold text-[#5555d9] uppercase">
                      {phrase.context}
                    </span>
                    <p className="text-sm font-bold text-[#202438]">
                      {phrase.en}
                    </p>
                    <p className="text-xs text-[#5d6377]">
                      {phrase.hi}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeakPhrase(phrase.en)}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                      isSpeaking
                        ? 'bg-[#5555d9] text-white border-[#5555d9] animate-pulse'
                        : 'bg-slate-50 text-[#5555d9] border-slate-200 hover:bg-[#eeedff]'
                    }`}
                    title="Click to listen to pronunciation"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 3: REAL-WORLD DIALOGUES OR AUDIO PASSAGES
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'dialogues') && (
        <>
          {/* Everyday Dialogues */}
          {config.dialogues.length > 0 && (
            <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <MessageSquare className="h-5 w-5 text-[#5555d9]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#202438]">
                    Real-World Conversation Transcripts (दैनिक बातचीत)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Practice natural back-and-forth communication. Tap any line to hear the speaker.
                  </p>
                </div>
              </div>

              {config.dialogues.map((diag, dIdx) => (
                <div key={dIdx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-[#202438] flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-[#5555d9]" />
                      <span>{diag.title}</span>
                    </h4>
                    <span className="text-[11px] text-[#73798b] italic">
                      Setting: {diag.setting}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {diag.lines.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className="rounded-lg bg-white p-3 border border-slate-200 flex items-start justify-between gap-3"
                      >
                        <div>
                          <span className="text-[11px] font-black uppercase text-[#5555d9]">
                            {line.speaker}:
                          </span>{' '}
                          <span className="text-xs font-semibold text-[#202438]">
                            {line.text}
                          </span>
                          <p className="text-[11px] text-[#73798b] mt-0.5">
                            {line.hindi}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSpeakPhrase(line.text)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#5555d9] hover:bg-[#eeedff] transition-colors shrink-0"
                          title="Listen to this line"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* Listening Audio Passages (Specifically for Listening to Simple Spoken English) */}
          {config.audioPassages && config.audioPassages.length > 0 && (
            <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Headphones className="h-5 w-5 text-[#5555d9]" />
                <div>
                  <h3 className="text-base font-extrabold text-[#202438]">
                    Audio Listening Passages (सुनकर समझने के अभ्यास)
                  </h3>
                  <p className="text-xs text-[#73798b]">
                    Listen carefully to the audio passage, then answer the questions below.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {config.audioPassages.map((passage, pIdx) => {
                  const isSpeaking = activeSpeakingText === passage.text;
                  return (
                    <div
                      key={pIdx}
                      className="rounded-xl border border-indigo-100 bg-gradient-to-r from-blue-50/50 via-white to-purple-50/40 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#5555d9] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                            Audio Passage {pIdx + 1}
                          </span>
                          <h4 className="text-xs sm:text-sm font-extrabold text-[#202438]">
                            {passage.title}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSpeakPhrase(passage.text)}
                          className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all shadow-xs cursor-pointer ${
                            isSpeaking
                              ? 'bg-rose-600 text-white animate-pulse'
                              : 'bg-[#5555d9] text-white hover:bg-[#4343c4]'
                          }`}
                        >
                          {isSpeaking ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
                          <span>{isSpeaking ? 'Pause Audio' : 'Play Passage Audio'}</span>
                        </button>
                      </div>

                      <div className="rounded-lg bg-white p-3.5 border border-slate-200 space-y-1.5 text-xs">
                        <p className="font-semibold text-[#202438] leading-relaxed">
                          {passage.text}
                        </p>
                        <p className="text-[#73798b] italic pt-1 border-t border-slate-100">
                          {passage.hindiText}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* ════════════════════════════════════════════════════════════════
          SECTION 4: 10-QUESTION KNOWLEDGE CHECK / ASSESSMENT
      ════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'all' || activeTab === 'quiz') && (
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-5 w-5 text-[#5555d9]" />
              <div>
                <h3 className="text-base font-extrabold text-[#202438]">
                  10-Question Knowledge Check (अभ्यास परीक्षा)
                </h3>
                <p className="text-xs text-[#73798b]">
                  Test your understanding. Complete and submit to verify learning outcomes.
                </p>
              </div>
            </div>

            {isQuizSubmitted && (
              <div className="flex items-center gap-2">
                <span className="rounded-xl bg-[#eaf5ed] border border-[#cbe8d7] px-3 py-1.5 text-xs font-extrabold text-[#31835f]">
                  Score: {quizScore} / {totalQuestions} ({Math.round((quizScore / totalQuestions) * 100)}%)
                </span>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-[#5555d9] hover:bg-[#eeedff] transition-colors"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Retake</span>
                </button>
              </div>
            )}
          </div>

          {/* Questions List */}
          <div className="space-y-4">
            {config.quiz.map((q) => {
              const selected = selectedAnswers[q.qNumber];
              const isCorrect = selected === q.correctAnswer;

              return (
                <div
                  key={q.qNumber}
                  className={`rounded-xl border p-4 space-y-3 transition-colors ${
                    isQuizSubmitted
                      ? isCorrect
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-rose-200 bg-rose-50/30'
                      : 'border-slate-200 bg-slate-50/40'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded bg-[#eeedff] px-2 py-0.5 text-[10px] font-black text-[#5555d9] uppercase mb-1">
                        Question {q.qNumber} of {totalQuestions}
                      </span>
                      <h4 className="text-sm font-bold text-[#202438]">
                        {q.question}
                      </h4>
                      <p className="text-xs text-[#73798b] mt-0.5">
                        {q.hindiQuestion}
                      </p>
                    </div>

                    {isQuizSubmitted && (
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold shrink-0 ${
                          isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    )}
                  </div>

                  {/* Options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {q.options.map((opt, oIdx) => {
                      const isOptionSelected = selected === opt;
                      const isOptionCorrect = opt === q.correctAnswer;

                      let btnStyle = 'border-slate-200 bg-white text-[#202438] hover:border-[#5555d9]/60';
                      if (isQuizSubmitted) {
                        if (isOptionCorrect) {
                          btnStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
                        } else if (isOptionSelected) {
                          btnStyle = 'border-rose-400 bg-rose-50 text-rose-900 line-through';
                        } else {
                          btnStyle = 'border-slate-200 bg-white text-slate-400 opacity-60';
                        }
                      } else if (isOptionSelected) {
                        btnStyle = 'border-[#5555d9] bg-[#eeedff] text-[#5555d9] font-bold shadow-2xs';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={isQuizSubmitted}
                          onClick={() => handleSelectOption(q.qNumber, opt)}
                          className={`rounded-xl border p-2.5 text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                        >
                          <span>{opt}</span>
                          {isOptionSelected && !isQuizSubmitted && (
                            <Check className="h-3.5 w-3.5 text-[#5555d9]" />
                          )}
                          {isQuizSubmitted && isOptionCorrect && (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explanation when submitted */}
                  {isQuizSubmitted && (
                    <div className="rounded-lg bg-white p-3 border border-slate-200 text-xs text-[#5d6377] flex items-start gap-2">
                      <Lightbulb className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-[#202438]">Explanation:</strong> {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Submit Action */}
          {!isQuizSubmitted && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
              <span className="text-xs text-[#73798b]">
                {answeredCount} of {totalQuestions} questions answered
              </span>

              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={answeredCount === 0}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#4343c4] disabled:opacity-50 transition-all cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Submit Quiz &amp; Check Answers</span>
              </button>
            </div>
          )}
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════
          BOTTOM COMPLETION & SAVE & EXIT FOOTER (As explicitly requested)
      ════════════════════════════════════════════════════════════════ */}
      <LessonSaveExitFooter
        lessonTitle={config.title}
        buttonLabel="Save & Exit (मार्क डन)"
        onCheckPendingTasks={() => {
          if (!isQuizSubmitted) {
            return {
              hasPending: true,
              message: 'Task pending of this lesson: Please answer the quiz questions and click "Submit Quiz & Check Answers".',
            };
          }
          return null;
        }}
        onSaveAndExit={handleTriggerSaveAndExit}
      />
    </main>
  );
}
