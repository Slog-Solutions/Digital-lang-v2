// Listening Question Bank Data (Grammar & Test Bank - 10 Audios, 30 Questions)

export interface ListeningQuestion {
  id: number;
  questionNumber: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ListeningAudioTrack {
  id: number;
  trackNumber: number;
  title: string;
  hindiTitle: string;
  category: string;
  audioScript: string;
  estimatedDurationSec: number;
  questions: ListeningQuestion[];
}

export const LISTENING_QUESTION_BANK_TRACKS: ListeningAudioTrack[] = [
  {
    id: 1,
    trackNumber: 1,
    title: 'My Best Friend',
    hindiTitle: 'मेरा सबसे अच्छा दोस्त',
    category: 'People & Relationships',
    audioScript:
      "My best friend's name is Aman. He is twenty years old and lives near my house. He is studying computer science at a college. He enjoys playing cricket and reading books. Every evening, we go for a walk together. Aman is very helpful and friendly.",
    estimatedDurationSec: 25,
    questions: [
      {
        id: 1,
        questionNumber: 1,
        question: "What is the name of the speaker's best friend?",
        options: [
          { key: 'A', text: 'Rahul' },
          { key: 'B', text: 'Aman' },
          { key: 'C', text: 'Rohit' },
          { key: 'D', text: 'Mohan' },
        ],
        correctAnswer: 'B',
        explanation: "The audio explicitly states: 'My best friend's name is Aman.'",
      },
      {
        id: 2,
        questionNumber: 2,
        question: 'What is Aman studying?',
        options: [
          { key: 'A', text: 'Mathematics' },
          { key: 'B', text: 'English' },
          { key: 'C', text: 'Computer Science' },
          { key: 'D', text: 'History' },
        ],
        correctAnswer: 'C',
        explanation: "The audio says: 'He is studying computer science at a college.'",
      },
      {
        id: 3,
        questionNumber: 3,
        question: 'What do they do every evening?',
        options: [
          { key: 'A', text: 'Play football' },
          { key: 'B', text: 'Watch movies' },
          { key: 'C', text: 'Go for a walk' },
          { key: 'D', text: 'Read newspapers' },
        ],
        correctAnswer: 'C',
        explanation: "The audio mentions: 'Every evening, we go for a walk together.'",
      },
    ],
  },
  {
    id: 2,
    trackNumber: 2,
    title: 'A Visit to the Hospital',
    hindiTitle: 'अस्पताल की यात्रा',
    category: 'Health & Daily Life',
    audioScript:
      'Yesterday, Priya took her younger brother to the hospital because he had a fever. They reached the hospital at 9 AM. The doctor examined him and prescribed some medicines. The doctor advised him to drink plenty of water and take proper rest. They returned home before lunchtime.',
    estimatedDurationSec: 26,
    questions: [
      {
        id: 4,
        questionNumber: 4,
        question: 'Why did Priya take her brother to the hospital?',
        options: [
          { key: 'A', text: 'He had a headache.' },
          { key: 'B', text: 'He had a fever.' },
          { key: 'C', text: 'He had a stomachache.' },
          { key: 'D', text: 'He had an injury.' },
        ],
        correctAnswer: 'B',
        explanation: 'Priya took her younger brother to the hospital because he had a fever.',
      },
      {
        id: 5,
        questionNumber: 5,
        question: 'At what time did they reach the hospital?',
        options: [
          { key: 'A', text: '8 AM' },
          { key: 'B', text: '9 AM' },
          { key: 'C', text: '10 AM' },
          { key: 'D', text: '11 AM' },
        ],
        correctAnswer: 'B',
        explanation: "The script confirms: 'They reached the hospital at 9 AM.'",
      },
      {
        id: 6,
        questionNumber: 6,
        question: 'What did the doctor advise?',
        options: [
          { key: 'A', text: 'Play outside.' },
          { key: 'B', text: 'Eat fast food.' },
          { key: 'C', text: 'Drink water and take rest.' },
          { key: 'D', text: 'Avoid sleeping.' },
        ],
        correctAnswer: 'C',
        explanation:
          'The doctor advised him to drink plenty of water and take proper rest.',
      },
    ],
  },
  {
    id: 3,
    trackNumber: 3,
    title: 'Saving Money',
    hindiTitle: 'पैसे बचाना',
    category: 'Finance & Good Habits',
    audioScript:
      'Saving money is a good habit. People should save a small amount of money regularly. Instead of spending money on unnecessary things, they should plan their expenses. Students can save their pocket money in a piggy bank. Saving money helps people during emergencies and allows them to achieve future goals.',
    estimatedDurationSec: 28,
    questions: [
      {
        id: 7,
        questionNumber: 7,
        question: 'What is a good habit?',
        options: [
          { key: 'A', text: 'Spending money' },
          { key: 'B', text: 'Saving money' },
          { key: 'C', text: 'Borrowing money' },
          { key: 'D', text: 'Shopping daily' },
        ],
        correctAnswer: 'B',
        explanation: "The audio opens with: 'Saving money is a good habit.'",
      },
      {
        id: 8,
        questionNumber: 8,
        question: 'Where can students save their pocket money?',
        options: [
          { key: 'A', text: 'School bag' },
          { key: 'B', text: 'Piggy bank' },
          { key: 'C', text: 'Classroom' },
          { key: 'D', text: 'Library' },
        ],
        correctAnswer: 'B',
        explanation: 'Students can save their pocket money in a piggy bank.',
      },
      {
        id: 9,
        questionNumber: 9,
        question: 'Why is saving money useful?',
        options: [
          { key: 'A', text: 'It helps during emergencies.' },
          { key: 'B', text: 'It increases expenses.' },
          { key: 'C', text: 'It wastes time.' },
          { key: 'D', text: 'It creates problems.' },
        ],
        correctAnswer: 'A',
        explanation:
          'Saving money helps people during emergencies and allows them to achieve future goals.',
      },
    ],
  },
  {
    id: 4,
    trackNumber: 4,
    title: 'The Morning Train',
    hindiTitle: 'सुबह की रेलगाड़ी',
    category: 'Travel & Schedules',
    audioScript:
      'Vikram had to travel to Delhi for a job interview. His train was scheduled to leave at 7:30 AM. He reached the railway station at 7 AM. He purchased a cup of tea and waited on platform number two. The train arrived five minutes late. He boarded the train and found his reserved seat near the window.',
    estimatedDurationSec: 27,
    questions: [
      {
        id: 10,
        questionNumber: 10,
        question: 'Why was Vikram travelling to Delhi?',
        options: [
          { key: 'A', text: 'For a wedding' },
          { key: 'B', text: 'For a job interview' },
          { key: 'C', text: 'For a holiday' },
          { key: 'D', text: 'To meet a friend' },
        ],
        correctAnswer: 'B',
        explanation: 'Vikram had to travel to Delhi for a job interview.',
      },
      {
        id: 11,
        questionNumber: 11,
        question: 'At what time was the train scheduled to leave?',
        options: [
          { key: 'A', text: '7 AM' },
          { key: 'B', text: '7:15 AM' },
          { key: 'C', text: '7:30 AM' },
          { key: 'D', text: '8 AM' },
        ],
        correctAnswer: 'C',
        explanation: "The audio says: 'His train was scheduled to leave at 7:30 AM.'",
      },
      {
        id: 12,
        questionNumber: 12,
        question: 'On which platform did Vikram wait?',
        options: [
          { key: 'A', text: 'Platform 1' },
          { key: 'B', text: 'Platform 2' },
          { key: 'C', text: 'Platform 3' },
          { key: 'D', text: 'Platform 4' },
        ],
        correctAnswer: 'B',
        explanation: 'He purchased a cup of tea and waited on platform number two.',
      },
    ],
  },
  {
    id: 5,
    trackNumber: 5,
    title: 'The Importance of Trees',
    hindiTitle: 'पेड़ों का महत्व',
    category: 'Nature & Environment',
    audioScript:
      'Trees are very important for our environment. They provide oxygen, fruits, wood and shade. They also provide shelter to birds and animals. Trees help reduce air pollution and maintain the balance of nature. Unfortunately, many trees are cut down every year. We should plant more trees and protect forests to keep our planet healthy.',
    estimatedDurationSec: 28,
    questions: [
      {
        id: 13,
        questionNumber: 13,
        question: 'What do trees provide us?',
        options: [
          { key: 'A', text: 'Plastic' },
          { key: 'B', text: 'Oxygen' },
          { key: 'C', text: 'Petrol' },
          { key: 'D', text: 'Electricity' },
        ],
        correctAnswer: 'B',
        explanation: 'Trees provide oxygen, fruits, wood and shade.',
      },
      {
        id: 14,
        questionNumber: 14,
        question: 'Where do birds and animals find shelter?',
        options: [
          { key: 'A', text: 'In factories' },
          { key: 'B', text: 'In vehicles' },
          { key: 'C', text: 'In trees' },
          { key: 'D', text: 'In offices' },
        ],
        correctAnswer: 'C',
        explanation: 'Trees provide shelter to birds and animals.',
      },
      {
        id: 15,
        questionNumber: 15,
        question: 'What should people do to protect the environment?',
        options: [
          { key: 'A', text: 'Cut more trees' },
          { key: 'B', text: 'Plant more trees' },
          { key: 'C', text: 'Burn forests' },
          { key: 'D', text: 'Waste water' },
        ],
        correctAnswer: 'B',
        explanation: 'We should plant more trees and protect forests to keep our planet healthy.',
      },
    ],
  },
  {
    id: 6,
    trackNumber: 6,
    title: 'A Day at the Library',
    hindiTitle: 'पुस्तकालय का एक दिन',
    category: 'Education & Community',
    audioScript:
      'Meena visited the public library on Saturday afternoon. She wanted to borrow a book about computers. The librarian helped her find a book about programming. Meena borrowed the book for seven days. Before leaving, she also read a newspaper and checked the latest job advertisements.',
    estimatedDurationSec: 26,
    questions: [
      {
        id: 16,
        questionNumber: 16,
        question: 'When did Meena visit the library?',
        options: [
          { key: 'A', text: 'Monday morning' },
          { key: 'B', text: 'Saturday afternoon' },
          { key: 'C', text: 'Sunday evening' },
          { key: 'D', text: 'Friday afternoon' },
        ],
        correctAnswer: 'B',
        explanation: 'Meena visited the public library on Saturday afternoon.',
      },
      {
        id: 17,
        questionNumber: 17,
        question: 'What type of book did Meena borrow?',
        options: [
          { key: 'A', text: 'Cooking' },
          { key: 'B', text: 'History' },
          { key: 'C', text: 'Programming' },
          { key: 'D', text: 'Geography' },
        ],
        correctAnswer: 'C',
        explanation: 'The librarian helped her find a book about programming.',
      },
      {
        id: 18,
        questionNumber: 18,
        question: 'For how many days did she borrow the book?',
        options: [
          { key: 'A', text: 'Three days' },
          { key: 'B', text: 'Five days' },
          { key: 'C', text: 'Seven days' },
          { key: 'D', text: 'Ten days' },
        ],
        correctAnswer: 'C',
        explanation: 'Meena borrowed the book for seven days.',
      },
    ],
  },
  {
    id: 7,
    trackNumber: 7,
    title: 'Online Education',
    hindiTitle: 'ऑनलाइन शिक्षा',
    category: 'Technology & Learning',
    audioScript:
      'Online education has become popular in recent years. Students can attend classes from their homes using computers or smartphones. They can watch recorded lectures and download study materials. Online learning saves travel time and provides flexibility. However, students need a good internet connection and must manage their time properly.',
    estimatedDurationSec: 28,
    questions: [
      {
        id: 19,
        questionNumber: 19,
        question: 'Where can students attend online classes?',
        options: [
          { key: 'A', text: 'Only in schools' },
          { key: 'B', text: 'From their homes' },
          { key: 'C', text: 'Only in libraries' },
          { key: 'D', text: 'In playgrounds' },
        ],
        correctAnswer: 'B',
        explanation: 'Students can attend classes from their homes using computers or smartphones.',
      },
      {
        id: 20,
        questionNumber: 20,
        question: 'What is one advantage of online education?',
        options: [
          { key: 'A', text: 'More travelling' },
          { key: 'B', text: 'Less flexibility' },
          { key: 'C', text: 'Saving travel time' },
          { key: 'D', text: 'No study materials' },
        ],
        correctAnswer: 'C',
        explanation: 'Online learning saves travel time and provides flexibility.',
      },
      {
        id: 21,
        questionNumber: 21,
        question: 'What do students need for online learning?',
        options: [
          { key: 'A', text: 'A good internet connection' },
          { key: 'B', text: 'A television only' },
          { key: 'C', text: 'A newspaper' },
          { key: 'D', text: 'A bicycle' },
        ],
        correctAnswer: 'A',
        explanation: 'Students need a good internet connection and must manage their time properly.',
      },
    ],
  },
  {
    id: 8,
    trackNumber: 8,
    title: 'A Lost Wallet',
    hindiTitle: 'खोया हुआ बटुआ',
    category: 'Civic Sense & Honesty',
    audioScript:
      "While returning from work, Suresh found a wallet near a bus stop. He opened it and found some money, an identity card and a visiting card. The identity card contained the owner's name and address. Suresh decided to visit the address and return the wallet. The owner was very happy and thanked him for his honesty.",
    estimatedDurationSec: 27,
    questions: [
      {
        id: 22,
        questionNumber: 22,
        question: 'Where did Suresh find the wallet?',
        options: [
          { key: 'A', text: 'Near a school' },
          { key: 'B', text: 'Near a bus stop' },
          { key: 'C', text: 'Inside a shop' },
          { key: 'D', text: 'In a park' },
        ],
        correctAnswer: 'B',
        explanation: 'While returning from work, Suresh found a wallet near a bus stop.',
      },
      {
        id: 23,
        questionNumber: 23,
        question: 'What information was present on the identity card?',
        options: [
          { key: 'A', text: "The owner's name and address" },
          { key: 'B', text: "The owner's salary" },
          { key: 'C', text: "The owner's phone password" },
          { key: 'D', text: "The owner's bank balance" },
        ],
        correctAnswer: 'A',
        explanation: "The identity card contained the owner's name and address.",
      },
      {
        id: 24,
        questionNumber: 24,
        question: 'Why was the wallet owner happy?',
        options: [
          { key: 'A', text: 'He received a gift.' },
          { key: 'B', text: 'He found a new job.' },
          { key: 'C', text: 'Suresh returned his wallet.' },
          { key: 'D', text: 'He bought a new wallet.' },
        ],
        correctAnswer: 'C',
        explanation:
          'Suresh decided to visit the address and return the wallet. The owner was very happy and thanked him.',
      },
    ],
  },
  {
    id: 9,
    trackNumber: 9,
    title: 'Preparing for an Examination',
    hindiTitle: 'परीक्षा की तैयारी',
    category: 'Study Habits & Routine',
    audioScript:
      'Anita had an important examination next week. She prepared a study timetable to manage her subjects. She studied mathematics in the morning and English in the afternoon. In the evening, she revised science and solved previous-year question papers. She also took short breaks to avoid feeling tired. Her teacher advised her to sleep for at least seven hours.',
    estimatedDurationSec: 29,
    questions: [
      {
        id: 25,
        questionNumber: 25,
        question: "When was Anita's examination?",
        options: [
          { key: 'A', text: 'Tomorrow' },
          { key: 'B', text: 'Next week' },
          { key: 'C', text: 'Next month' },
          { key: 'D', text: 'Yesterday' },
        ],
        correctAnswer: 'B',
        explanation: "The script states: 'Anita had an important examination next week.'",
      },
      {
        id: 26,
        questionNumber: 26,
        question: 'Which subject did Anita study in the morning?',
        options: [
          { key: 'A', text: 'English' },
          { key: 'B', text: 'Science' },
          { key: 'C', text: 'Mathematics' },
          { key: 'D', text: 'History' },
        ],
        correctAnswer: 'C',
        explanation: "The script specifies: 'She studied mathematics in the morning.'",
      },
      {
        id: 27,
        questionNumber: 27,
        question: 'How many hours of sleep did her teacher recommend?',
        options: [
          { key: 'A', text: 'Five hours' },
          { key: 'B', text: 'Six hours' },
          { key: 'C', text: 'Seven hours' },
          { key: 'D', text: 'Nine hours' },
        ],
        correctAnswer: 'C',
        explanation: 'Her teacher advised her to sleep for at least seven hours.',
      },
    ],
  },
  {
    id: 10,
    trackNumber: 10,
    title: 'Environmental Pollution',
    hindiTitle: 'पर्यावरण प्रदूषण',
    category: 'Ecology & Awareness',
    audioScript:
      'Environmental pollution is a serious problem in modern cities. Air pollution is caused by vehicles, factories and burning fuels. Water pollution happens when harmful chemicals and waste enter rivers and lakes. Noise pollution is caused by loudspeakers, traffic and machines. Pollution affects human health, animals and plants. Everyone should contribute to keeping the environment clean by reducing waste and using public transport.',
    estimatedDurationSec: 32,
    questions: [
      {
        id: 28,
        questionNumber: 28,
        question: 'What causes air pollution?',
        options: [
          { key: 'A', text: 'Trees and plants' },
          { key: 'B', text: 'Vehicles and factories' },
          { key: 'C', text: 'Rainwater' },
          { key: 'D', text: 'Clean rivers' },
        ],
        correctAnswer: 'B',
        explanation: 'Air pollution is caused by vehicles, factories and burning fuels.',
      },
      {
        id: 29,
        questionNumber: 29,
        question: 'What causes noise pollution?',
        options: [
          { key: 'A', text: 'Loudspeakers and traffic' },
          { key: 'B', text: 'Fresh air' },
          { key: 'C', text: 'Green forests' },
          { key: 'D', text: 'Clean water' },
        ],
        correctAnswer: 'A',
        explanation: 'Noise pollution is caused by loudspeakers, traffic and machines.',
      },
      {
        id: 30,
        questionNumber: 30,
        question: 'What is one way to reduce pollution?',
        options: [
          { key: 'A', text: 'Increase plastic waste' },
          { key: 'B', text: 'Burn more fuels' },
          { key: 'C', text: 'Use public transport' },
          { key: 'D', text: 'Cut down trees' },
        ],
        correctAnswer: 'C',
        explanation:
          'Everyone should contribute by reducing waste and using public transport.',
      },
    ],
  },
];

// All 30 questions flat list for easy indexed lookup
export const ALL_LISTENING_QUESTIONS: ListeningQuestion[] =
  LISTENING_QUESTION_BANK_TRACKS.flatMap((track) => track.questions);

// Official Teacher Answer Key Mapping
export const TEACHER_ANSWER_KEY: Record<number, 'A' | 'B' | 'C' | 'D'> = {
  1: 'B',
  2: 'C',
  3: 'C',
  4: 'B',
  5: 'B',
  6: 'C',
  7: 'B',
  8: 'B',
  9: 'A',
  10: 'B',
  11: 'C',
  12: 'B',
  13: 'B',
  14: 'C',
  15: 'B',
  16: 'B',
  17: 'C',
  18: 'C',
  19: 'B',
  20: 'C',
  21: 'A',
  22: 'B',
  23: 'A',
  24: 'C',
  25: 'B',
  26: 'C',
  27: 'C',
  28: 'B',
  29: 'A',
  30: 'C',
};

