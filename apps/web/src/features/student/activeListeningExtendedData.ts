// Extended Active Listening Lab Curriculum (Exercises 4 - 13)
// Serial numbers arranged in unbroken continuation from Exercises 1-3

export interface ActiveListeningFillItem {
  id: number;
  promptPrefix: string;
  promptSuffix?: string;
  displayAnswer: string;
  acceptedAnswers: string[];
}

export interface ActiveListeningOrderItem {
  id: string;
  text: string;
}

export interface ActiveListeningQAItem {
  id: number;
  question: string;
  displayAnswer: string;
  acceptedAnswers: string[];
  explanation?: string;
}

export interface ActiveListeningDetectItem {
  id: number;
  statement: string;
  isCorrect: boolean;
  explanation: string;
}

export interface ActiveListeningNoteItem {
  id: number;
  label: string;
  displayAnswer: string;
  acceptedAnswers: string[];
}

export interface ActiveListeningSituationMCQ {
  id: number;
  speaker: string;
  situation: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  explanation: string;
}

export interface ExtendedActiveListeningExercise {
  id: string;
  exNumber: number;
  title: string;
  subtitle: string;
  levelBadge: 'Easy' | 'Medium' | 'Medium–Hard' | 'Hard';
  levelCode: 'easy' | 'medium' | 'hard';
  instruction: string;
  passage: string;
  type: 'fill' | 'arrange' | 'qa' | 'main_idea' | 'detect' | 'notes' | 'problem' | 'respond' | 'reconstruct';
  fillQuestions?: ActiveListeningFillItem[];
  orderItems?: ActiveListeningOrderItem[];
  correctOrder?: string[];
  qaQuestions?: ActiveListeningQAItem[];
  mainIdeaMCQ?: {
    question: string;
    options: string[];
    correctIndex: number;
  };
  detectItems?: ActiveListeningDetectItem[];
  noteItems?: ActiveListeningNoteItem[];
  situations?: ActiveListeningSituationMCQ[];
  reflectionPrompt?: string;
  modelAnswer?: string;
}

export const EXTENDED_ACTIVE_LISTENING_EXERCISES: ExtendedActiveListeningExercise[] = [
  // ── Exercise 4 (User Ex 11) ────────────────────────────────────────────────
  {
    id: 'ex4_fill_family',
    exNumber: 4,
    title: 'Exercise 4: Listen and Fill in the Blanks',
    subtitle: 'Personal Information • Family & Interests',
    levelBadge: 'Easy',
    levelCode: 'easy',
    instruction: 'Listen carefully to Priya introducing herself and fill in the missing words in each sentence.',
    passage: 'My name is Priya. I live in Dehradun with my family. My father is a teacher, and my mother is a doctor. I have one younger brother. I enjoy reading books and listening to music.',
    type: 'fill',
    fillQuestions: [
      { id: 1, promptPrefix: 'My name is ', promptSuffix: '.', displayAnswer: 'Priya', acceptedAnswers: ['priya'] },
      { id: 2, promptPrefix: 'I live in ', promptSuffix: ' with my family.', displayAnswer: 'Dehradun', acceptedAnswers: ['dehradun'] },
      { id: 3, promptPrefix: 'My father is a ', promptSuffix: '.', displayAnswer: 'teacher', acceptedAnswers: ['teacher'] },
      { id: 4, promptPrefix: 'My mother is a ', promptSuffix: '.', displayAnswer: 'doctor', acceptedAnswers: ['doctor'] },
      { id: 5, promptPrefix: 'I have one ', promptSuffix: ' brother.', displayAnswer: 'younger', acceptedAnswers: ['younger'] },
      { id: 6, promptPrefix: 'I enjoy reading ', promptSuffix: ' and listening to music.', displayAnswer: 'books', acceptedAnswers: ['books', 'book'] },
    ],
  },

  // ── Exercise 5 (User Ex 12) ────────────────────────────────────────────────
  {
    id: 'ex5_arrange_events',
    exNumber: 5,
    title: 'Exercise 5: Listen and Arrange the Events',
    subtitle: 'Chronological Sequence • Aman\'s Morning Routine',
    levelBadge: 'Easy',
    levelCode: 'easy',
    instruction: 'Listen to the narration of Aman\'s day. Then arrange the six activities in the correct chronological order.',
    passage: 'Yesterday, Aman woke up early in the morning. First, he brushed his teeth and took a bath. Then, he prepared breakfast. After breakfast, he packed his bag and went to college. In the evening, he completed his homework.',
    type: 'arrange',
    orderItems: [
      { id: 'A', text: 'Went to college.' },
      { id: 'B', text: 'Completed homework.' },
      { id: 'C', text: 'Brushed his teeth.' },
      { id: 'D', text: 'Prepared breakfast.' },
      { id: 'E', text: 'Woke up early.' },
      { id: 'F', text: 'Took a bath.' },
    ],
    correctOrder: ['E', 'C', 'F', 'D', 'A', 'B'],
  },

  // ── Exercise 6 (User Ex 13) ────────────────────────────────────────────────
  {
    id: 'ex6_identify_location',
    exNumber: 6,
    title: 'Exercise 6: Listen and Identify the Location',
    subtitle: 'Directions & Landmarks • Reaching the Railway Station',
    levelBadge: 'Easy',
    levelCode: 'easy',
    instruction: 'Listen to the pedestrian asking for directions and answer each question based on the details mentioned.',
    passage: 'Excuse me, could you tell me how to reach the railway station? Go straight for two hundred metres, turn left at the traffic signal, and walk past the bank. You will find the railway station next to the shopping mall.',
    type: 'qa',
    qaQuestions: [
      { id: 1, question: 'Where does the person want to go?', displayAnswer: 'Railway station', acceptedAnswers: ['railway station', 'the railway station', 'railway', 'station'] },
      { id: 2, question: 'How far should the person walk straight?', displayAnswer: '200 metres', acceptedAnswers: ['200 metres', 'two hundred metres', '200 meters', '200m', '200 metre', '200 meter', '200'] },
      { id: 3, question: 'In which direction should the person turn?', displayAnswer: 'Left', acceptedAnswers: ['left', 'turn left', 'to the left'] },
      { id: 4, question: 'What building is next to the railway station?', displayAnswer: 'Shopping mall', acceptedAnswers: ['shopping mall', 'the shopping mall', 'mall'] },
      { id: 5, question: 'What building will the person pass?', displayAnswer: 'Bank', acceptedAnswers: ['bank', 'the bank'] },
    ],
  },

  // ── Exercise 7 (User Ex 14) ────────────────────────────────────────────────
  {
    id: 'ex7_telephone_conversation',
    exNumber: 7,
    title: 'Exercise 7: Listen to a Telephone Conversation',
    subtitle: 'Professional Workplace Etiquette • Taking a Message',
    levelBadge: 'Medium',
    levelCode: 'medium',
    instruction: 'Listen to the telephone conversation between Neha and an office assistant. Then answer the comprehension questions.',
    passage: 'Hello, this is Neha speaking. May I speak to Mr Sharma? He is currently attending a meeting. Could you please ask him to call me back? Certainly. May I know what the call is regarding? It is about tomorrow\'s project presentation. I will pass on your message.',
    type: 'qa',
    qaQuestions: [
      { id: 1, question: 'Who is calling?', displayAnswer: 'Neha', acceptedAnswers: ['neha'] },
      { id: 2, question: 'Whom does she want to speak to?', displayAnswer: 'Mr Sharma', acceptedAnswers: ['mr sharma', 'mr. sharma', 'sharma'] },
      { id: 3, question: 'Why is Mr Sharma unavailable?', displayAnswer: 'He is attending a meeting', acceptedAnswers: ['attending a meeting', 'in a meeting', 'he is in a meeting', 'attending meeting', 'meeting'] },
      { id: 4, question: 'What is the purpose of the call?', displayAnswer: 'Tomorrow\'s project presentation', acceptedAnswers: ['tomorrow\'s project presentation', 'project presentation', 'presentation', 'tomorrows project presentation'] },
      { id: 5, question: 'What message should be passed on?', displayAnswer: 'Ask him to call Neha back', acceptedAnswers: ['ask him to call me back', 'ask him to call back', 'call back', 'call her back', 'ask mr sharma to call neha back', 'ask him to call neha back'] },
    ],
  },

  // ── Exercise 8 (User Ex 15) ────────────────────────────────────────────────
  {
    id: 'ex8_main_idea',
    exNumber: 8,
    title: 'Exercise 8: Listen and Identify the Main Idea',
    subtitle: 'Physical & Mental Fitness • Core Thesis & Recall',
    levelBadge: 'Medium',
    levelCode: 'medium',
    instruction: 'Listen to the passage about physical health. Select the main idea and answer the additional detail questions.',
    passage: 'Regular exercise plays an important role in maintaining good health. Walking, cycling, swimming, and playing outdoor games can improve physical fitness. Exercise also helps reduce stress and improves sleep quality. People should try to remain physically active every day.',
    type: 'main_idea',
    mainIdeaMCQ: {
      question: 'Choose the correct main idea:',
      options: [
        'A. Importance of healthy food',
        'B. Benefits of regular exercise',
        'C. Different types of sports competitions',
        'D. Importance of sleeping early',
      ],
      correctIndex: 1,
    },
    qaQuestions: [
      { id: 1, question: 'Name two activities mentioned in the audio.', displayAnswer: 'Walking, cycling, swimming, outdoor games', acceptedAnswers: ['walking', 'cycling', 'swimming', 'outdoor games', 'walking, cycling', 'walking and cycling', 'cycling and swimming'] },
      { id: 2, question: 'How does exercise help mental health?', displayAnswer: 'Reduces stress and improves sleep quality', acceptedAnswers: ['reduces stress', 'reduce stress', 'improves sleep', 'improves sleep quality', 'stress and sleep', 'helps reduce stress'] },
      { id: 3, question: 'How often should people remain active?', displayAnswer: 'Every day', acceptedAnswers: ['every day', 'daily', 'everyday'] },
    ],
  },

  // ── Exercise 9 (User Ex 16) ────────────────────────────────────────────────
  {
    id: 'ex9_detect_incorrect',
    exNumber: 9,
    title: 'Exercise 9: Listen and Detect Incorrect Information',
    subtitle: 'Fact Verification • City Library Rules & Schedule',
    levelBadge: 'Medium',
    levelCode: 'medium',
    instruction: 'Listen to the library announcement carefully. Determine whether each statement is Correct or Incorrect according to the audio.',
    passage: 'The city library opens at 9 AM from Monday to Saturday. It remains closed on Sundays. Students can borrow three books at a time for a period of fourteen days. The library also provides free internet access. Members must show their library cards when borrowing books.',
    type: 'detect',
    detectItems: [
      { id: 1, statement: 'The library opens at 10 AM.', isCorrect: false, explanation: 'Incorrect – The library opens at 9 AM, not 10 AM.' },
      { id: 2, statement: 'The library remains closed on Sundays.', isCorrect: true, explanation: 'Correct – It remains closed on Sundays.' },
      { id: 3, statement: 'Students can borrow five books.', isCorrect: false, explanation: 'Incorrect – Students can borrow 3 books, not 5.' },
      { id: 4, statement: 'Books can be borrowed for fourteen days.', isCorrect: true, explanation: 'Correct – The borrowing period is fourteen days.' },
      { id: 5, statement: 'Internet access is free.', isCorrect: true, explanation: 'Correct – The library provides free internet access.' },
      { id: 6, statement: 'Members must show their library cards.', isCorrect: true, explanation: 'Correct – Members must show library cards when borrowing.' },
    ],
  },

  // ── Exercise 10 (User Ex 17) ───────────────────────────────────────────────
  {
    id: 'ex10_take_notes',
    exNumber: 10,
    title: 'Exercise 10: Listen and Take Notes',
    subtitle: 'Academic Notice • Structured Note-Taking',
    levelBadge: 'Medium–Hard',
    levelCode: 'hard',
    instruction: 'Listen to the urgent campus announcement and complete the missing information in the structured notes table.',
    passage: 'Attention students! The computer laboratory will remain closed tomorrow due to maintenance work. All practical classes scheduled for tomorrow will be shifted to Laboratory Number Three. Students attending the afternoon session should report at 1:30 PM instead of 2 PM. Please inform your classmates about this change.',
    type: 'notes',
    noteItems: [
      { id: 1, label: 'Reason for laboratory closure', displayAnswer: 'Maintenance work', acceptedAnswers: ['maintenance work', 'maintenance'] },
      { id: 2, label: 'When will it be closed?', displayAnswer: 'Tomorrow', acceptedAnswers: ['tomorrow'] },
      { id: 3, label: 'New laboratory number', displayAnswer: 'Laboratory Number 3', acceptedAnswers: ['laboratory number three', 'laboratory number 3', 'lab 3', 'lab number 3', '3', 'three'] },
      { id: 4, label: 'Afternoon reporting time', displayAnswer: '1:30 PM', acceptedAnswers: ['1:30 pm', '1:30', '1.30 pm', '1.30'] },
      { id: 5, label: 'Who should be informed?', displayAnswer: 'Classmates', acceptedAnswers: ['classmates', 'your classmates'] },
    ],
  },

  // ── Exercise 11 (User Ex 18) ───────────────────────────────────────────────
  {
    id: 'ex11_understand_problem',
    exNumber: 11,
    title: 'Exercise 11: Listen and Understand a Problem',
    subtitle: 'Workplace Incident • Technical Trouble & Solution',
    levelBadge: 'Medium–Hard',
    levelCode: 'hard',
    instruction: 'Listen to Ravi\'s workplace situation before an important meeting. Answer the problem analysis questions.',
    passage: 'Ravi was preparing an important presentation for his office meeting. Unfortunately, his laptop stopped working just thirty minutes before the meeting. He tried restarting it, but the problem continued. He then contacted the IT support team. The technician discovered that the laptop battery was completely drained and the charger was faulty. Ravi borrowed another charger from his colleague and successfully completed his presentation.',
    type: 'problem',
    qaQuestions: [
      { id: 1, question: 'What was Ravi preparing?', displayAnswer: 'An important office presentation', acceptedAnswers: ['presentation', 'an important presentation', 'office presentation', 'important presentation'] },
      { id: 2, question: 'When did his laptop stop working?', displayAnswer: 'Thirty minutes before the meeting', acceptedAnswers: ['thirty minutes before the meeting', '30 minutes before the meeting', 'thirty minutes before', '30 minutes before'] },
      { id: 3, question: 'What was the problem with the laptop?', displayAnswer: 'The battery was drained, and the charger was faulty', acceptedAnswers: ['battery was drained and charger was faulty', 'battery drained and charger faulty', 'drained battery', 'charger was faulty', 'battery was drained', 'faulty charger'] },
      { id: 4, question: 'Who helped Ravi?', displayAnswer: 'The IT support technician', acceptedAnswers: ['it support technician', 'it support', 'technician', 'colleague', 'it support team'] },
      { id: 5, question: 'How did Ravi solve the problem?', displayAnswer: 'He borrowed another charger from his colleague', acceptedAnswers: ['borrowed another charger', 'borrowed charger from colleague', 'borrowed charger', 'borrowed another charger from his colleague'] },
    ],
    reflectionPrompt: 'What would you have done in his situation?',
    modelAnswer: 'I would contact IT support immediately, check if another charger or power outlet works, or borrow a backup device from a colleague.',
  },

  // ── Exercise 12 (User Ex 19) ───────────────────────────────────────────────
  {
    id: 'ex12_respond_appropriately',
    exNumber: 12,
    title: 'Exercise 12: Listen and Respond Appropriately',
    subtitle: 'Social & Professional Pragmatics • Contextual Responses',
    levelBadge: 'Hard',
    levelCode: 'hard',
    instruction: 'Listen to each spoken situation and select the most polite and appropriate professional response.',
    passage: 'Situation 1: Your colleague says: "I am sorry, I accidentally deleted your presentation."\nSituation 2: A customer says: "I have been waiting for my order for two hours."\nSituation 3: Your teacher says: "Could you explain your answer?"',
    type: 'respond',
    situations: [
      {
        id: 1,
        speaker: 'Colleague',
        situation: 'Your colleague says: "I am sorry, I accidentally deleted your presentation."',
        options: [
          'A. That\'s wonderful!',
          'B. Don\'t worry. Let\'s see if we can recover it.',
          'C. Congratulations!',
          'D. I don\'t understand English.',
        ],
        correctIndex: 1,
        correctText: 'B. Don\'t worry. Let\'s see if we can recover it.',
        explanation: 'Option B is empathetic, constructive, and focused on collaborative problem-solving.',
      },
      {
        id: 2,
        speaker: 'Customer',
        situation: 'A customer says: "I have been waiting for my order for two hours."',
        options: [
          'A. That\'s not my problem.',
          'B. Please wait forever.',
          'C. I apologize for the delay. Let me check your order.',
          'D. Call someone else.',
        ],
        correctIndex: 2,
        correctText: 'C. I apologize for the delay. Let me check your order.',
        explanation: 'Option C is courteous, acknowledges the grievance professionally, and takes direct action.',
      },
      {
        id: 3,
        speaker: 'Teacher',
        situation: 'Your teacher says: "Could you explain your answer?"',
        options: [
          'A. I don\'t care.',
          'B. Certainly. Let me explain my reasoning.',
          'C. No, never.',
          'D. Goodbye.',
        ],
        correctIndex: 1,
        correctText: 'B. Certainly. Let me explain my reasoning.',
        explanation: 'Option B is polite, academically confident, and expresses readiness to communicate.',
      },
    ],
  },

  // ── Exercise 13 (User Ex 20) ───────────────────────────────────────────────
  {
    id: 'ex13_reconstruct_conversation',
    exNumber: 13,
    title: 'Exercise 13: Listen and Reconstruct the Conversation',
    subtitle: 'Customer Support Interaction • Comprehensive Reconstruction',
    levelBadge: 'Hard',
    levelCode: 'hard',
    instruction: 'Listen to the dialogue between a customer and a support executive. Answer all specific factual inquiries and write a concise summary.',
    passage: 'Customer: Good afternoon. I purchased a mobile phone from your store last week, but it is not charging properly.\nSupport Executive: I am sorry to hear that. Could you tell me the model of your phone?\nCustomer: It is an X200 model.\nSupport Executive: Have you tried using a different charging cable?\nCustomer: Yes, I tried that, but the problem remains.\nSupport Executive: In that case, I recommend bringing the phone to our service centre. Our technician will inspect it.\nCustomer: Do I need to bring the purchase receipt?\nSupport Executive: Yes, please bring the receipt and warranty card.',
    type: 'reconstruct',
    qaQuestions: [
      { id: 1, question: 'Who contacted customer support?', displayAnswer: 'A customer', acceptedAnswers: ['a customer', 'customer'] },
      { id: 2, question: 'What problem did the customer experience?', displayAnswer: 'The mobile phone was not charging properly', acceptedAnswers: ['not charging properly', 'phone not charging', 'not charging', 'mobile phone was not charging properly', 'phone was not charging properly'] },
      { id: 3, question: 'Which mobile model did the customer purchase?', displayAnswer: 'X200', acceptedAnswers: ['x200', 'x200 model', 'the x200 model'] },
      { id: 4, question: 'What troubleshooting step was suggested?', displayAnswer: 'Try using a different charging cable', acceptedAnswers: ['using a different charging cable', 'different charging cable', 'try different charging cable', 'try using a different charging cable'] },
      { id: 5, question: 'Where should the customer take the phone?', displayAnswer: 'The service centre', acceptedAnswers: ['service centre', 'the service centre', 'service center', 'to the service centre'] },
      { id: 6, question: 'Which documents are required?', displayAnswer: 'Purchase receipt and warranty card', acceptedAnswers: ['purchase receipt and warranty card', 'receipt and warranty card', 'receipt, warranty card', 'warranty card and receipt', 'receipt and warranty'] },
    ],
    reflectionPrompt: 'Summarize the conversation in your own words:',
    modelAnswer: 'The customer contacted support because their new X200 mobile phone was not charging. After testing a different cable failed, the executive advised visiting the service centre with the purchase receipt and warranty card for inspection.',
  },
];
