/**
 * listeningReadingData.ts
 * Curriculum data for:
 * Level A2 Elementary -> Listening and Reading
 */

export interface ComprehensionQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ListeningPassage {
  id: string;
  passageNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium';
  suggestedTime: string;
  transcript: string;
  audioKey: string;
  questions: ComprehensionQuestion[];
}

export interface ReadingPassage {
  id: string;
  passageNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium';
  suggestedTime: string;
  text: string;
  questions: ComprehensionQuestion[];
}

export const LISTENING_READING_DATA = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Listening_And_Reading',
    displayName: 'Listening and Reading',
    badge: 'A2 Elementary • Comprehension Battery (50 Marks)',
  },

  learningObjectives:
    'By the end of this lesson, students will be able to listen to spoken English passages without visual text assistance and answer comprehension questions, read medium-length structured texts to extract main ideas and specific details, and demonstrate dual-skill CEFR A2 mastery.',

  video: {
    id: 'lr_video_lesson',
    title: 'Listening & Reading Masterclass',
    filename: 'Listening and Reading final.mp4',
    description:
      'Watch the comprehensive video masterclass covering active auditory processing, speed skimming, scanning techniques, and critical reading comprehension in English.',
    primarySrc: '/videos/Listening and Reading final.mp4',
    secondarySrc: '/videos/listening_reading_final.mp4',
    fallbackSrc: '/data/video/Listening and Reading final.mp4',
  },

  definition: {
    title: '1. Listening Skills (सुनने का कौशल)',
    meaningEn: 'Listening means carefully hearing and understanding what another person is saying.',
    meaningHi: 'Listening का मतलब है किसी व्यक्ति की बातों को ध्यान से सुनना और उनका अर्थ समझना।',
    examples: [
      'Listening to a teacher in the classroom.',
      'Listening to a conversation between two friends.',
      'Listening to news in English.',
      'Listening to an announcement at a railway station.',
      'Listening to an English story or podcast.',
    ],
  },

  instructions: {
    listening:
      'Listen carefully to each passage. The audio narrator will read the passage. The transcript is hidden to test your pure listening skills. Listen attentively and select the correct answer.',
    reading:
      'Read each passage carefully. Understand the main idea and important details. Then choose the correct answer for each question.',
  },

  part1Listening: [
    {
      id: 'list_1',
      passageNumber: 1,
      title: '1. A Busy Morning',
      difficulty: 'Easy',
      suggestedTime: '3–4 minutes',
      audioKey: 'audio_busy_morning',
      transcript:
        'Every morning, Priya wakes up at 6:00 AM. She brushes her teeth and goes for a morning walk with her mother. After returning home, she helps her mother prepare breakfast. She usually eats bread, eggs, and a glass of milk. At 8:00 AM, she gets ready and leaves for college by bus. Her first class starts at 9:00 AM. Priya enjoys her college life because she gets to learn new things and meet her friends.',
      questions: [
        {
          id: 1,
          question: 'What time does Priya wake up?',
          options: {
            A: '5:00 AM',
            B: '6:00 AM',
            C: '7:00 AM',
            D: '8:00 AM',
          },
          correctAnswer: 'B',
          explanation: "The passage states: 'Every morning, Priya wakes up at 6:00 AM.'",
        },
        {
          id: 2,
          question: 'With whom does Priya go for a morning walk?',
          options: {
            A: 'Her father',
            B: 'Her sister',
            C: 'Her mother',
            D: 'Her friend',
          },
          correctAnswer: 'C',
          explanation: "The passage says: 'she goes for a morning walk with her mother.'",
        },
        {
          id: 3,
          question: 'What does Priya usually eat for breakfast?',
          options: {
            A: 'Rice and vegetables',
            B: 'Bread, eggs, and milk',
            C: 'Fruits and juice',
            D: 'Paratha and curd',
          },
          correctAnswer: 'B',
          explanation: "The narrator specifies: 'She usually eats bread, eggs, and a glass of milk.'",
        },
        {
          id: 4,
          question: 'How does Priya travel to college?',
          options: {
            A: 'By car',
            B: 'By bicycle',
            C: 'By train',
            D: 'By bus',
          },
          correctAnswer: 'D',
          explanation: "The passage states: 'leaves for college by bus.'",
        },
        {
          id: 5,
          question: 'When does her first class start?',
          options: {
            A: '8:00 AM',
            B: '8:30 AM',
            C: '9:00 AM',
            D: '9:30 AM',
          },
          correctAnswer: 'C',
          explanation: "The audio says: 'Her first class starts at 9:00 AM.'",
        },
      ],
    },
    {
      id: 'list_2',
      passageNumber: 2,
      title: '2. At the Railway Station',
      difficulty: 'Easy',
      suggestedTime: '3–4 minutes',
      audioKey: 'audio_railway_station',
      transcript:
        'Rohit is travelling to Delhi to visit his uncle. He reaches the railway station at 7:30 in the morning. His train is scheduled to depart at 8:15 AM from platform number three. While waiting, he buys a bottle of water and a newspaper. He notices that the station is crowded because many people are travelling for the weekend. An announcement informs passengers that the train will arrive five minutes late. Rohit waits patiently near the platform.',
      questions: [
        {
          id: 6,
          question: 'Where is Rohit travelling?',
          options: {
            A: 'Mumbai',
            B: 'Delhi',
            C: 'Jaipur',
            D: 'Lucknow',
          },
          correctAnswer: 'B',
          explanation: "The passage starts with: 'Rohit is travelling to Delhi...'",
        },
        {
          id: 7,
          question: 'Why is Rohit travelling?',
          options: {
            A: 'For a job interview',
            B: 'For a college examination',
            C: 'To visit his uncle',
            D: 'To attend a wedding',
          },
          correctAnswer: 'C',
          explanation: "He is travelling 'to visit his uncle.'",
        },
        {
          id: 8,
          question: 'At what time does his train depart according to the schedule?',
          options: {
            A: '7:30 AM',
            B: '7:45 AM',
            C: '8:00 AM',
            D: '8:15 AM',
          },
          correctAnswer: 'D',
          explanation: "The narrator says: 'scheduled to depart at 8:15 AM.'",
        },
        {
          id: 9,
          question: 'Which platform is his train scheduled to depart from?',
          options: {
            A: 'Platform 1',
            B: 'Platform 2',
            C: 'Platform 3',
            D: 'Platform 4',
          },
          correctAnswer: 'C',
          explanation: "The audio mentions: 'from platform number three.'",
        },
        {
          id: 10,
          question: 'How late will the train arrive?',
          options: {
            A: 'Five minutes',
            B: 'Ten minutes',
            C: 'Fifteen minutes',
            D: 'Twenty minutes',
          },
          correctAnswer: 'A',
          explanation: "The announcement states the train will arrive 'five minutes late.'",
        },
      ],
    },
    {
      id: 'list_3',
      passageNumber: 3,
      title: '3. The Importance of Time Management',
      difficulty: 'Medium',
      suggestedTime: '4–5 minutes',
      audioKey: 'audio_time_management',
      transcript:
        'Time management is an important skill for students and working professionals. Many people complain that they do not have enough time to complete their daily tasks. However, the real problem is often poor planning. Students who prepare a timetable can organise their studies, hobbies, and personal activities more effectively. It is also important to prioritise tasks. Difficult and important tasks should be completed first, while less important activities can be done later. Taking short breaks between study sessions helps improve concentration. Good time management reduces stress and helps people achieve their goals.',
      questions: [
        {
          id: 11,
          question: 'According to the passage, what is often the real problem?',
          options: {
            A: 'Lack of money',
            B: 'Poor planning',
            C: 'Lack of teachers',
            D: 'Too many holidays',
          },
          correctAnswer: 'B',
          explanation: "The passage explicitly points out: 'However, the real problem is often poor planning.'",
        },
        {
          id: 12,
          question: 'What can help students organise their activities?',
          options: {
            A: 'Watching television',
            B: 'Playing games',
            C: 'Preparing a timetable',
            D: 'Sleeping longer',
          },
          correctAnswer: 'C',
          explanation: "'Students who prepare a timetable can organise their studies, hobbies, and personal activities...'",
        },
        {
          id: 13,
          question: 'Which tasks should be completed first?',
          options: {
            A: 'Easy and unimportant tasks',
            B: 'Difficult and important tasks',
            C: 'Entertainment activities',
            D: 'Weekend activities',
          },
          correctAnswer: 'B',
          explanation: "'Difficult and important tasks should be completed first...'",
        },
        {
          id: 14,
          question: 'Why are short breaks useful?',
          options: {
            A: 'They improve concentration.',
            B: 'They increase homework.',
            C: 'They reduce learning.',
            D: 'They waste time.',
          },
          correctAnswer: 'A',
          explanation: "'Taking short breaks between study sessions helps improve concentration.'",
        },
        {
          id: 15,
          question: 'What is one benefit of good time management?',
          options: {
            A: 'Increased confusion',
            B: 'More stress',
            C: 'Better achievement of goals',
            D: 'Less responsibility',
          },
          correctAnswer: 'C',
          explanation: "'Good time management reduces stress and helps people achieve their goals.'",
        },
      ],
    },
    {
      id: 'list_4',
      passageNumber: 4,
      title: '4. A Problem at the Hospital',
      difficulty: 'Medium',
      suggestedTime: '4–5 minutes',
      audioKey: 'audio_hospital_problem',
      transcript:
        'Last Monday, Meena took her younger brother to a nearby hospital because he had been suffering from a fever for two days. They reached the hospital at 10:00 AM and registered at the reception desk. After waiting for about thirty minutes, they met the doctor. The doctor examined the child and advised a blood test. The test results showed that he had a common viral infection. The doctor prescribed some medicines and advised him to drink plenty of water and take proper rest. Meena collected the medicines from the hospital pharmacy and returned home with her brother.',
      questions: [
        {
          id: 16,
          question: 'Why did Meena take her brother to the hospital?',
          options: {
            A: 'He had a headache.',
            B: 'He had a fever.',
            C: 'He had a stomach ache.',
            D: 'He had a toothache.',
          },
          correctAnswer: 'B',
          explanation: "He had 'been suffering from a fever for two days.'",
        },
        {
          id: 17,
          question: 'How long had he been suffering from a fever?',
          options: {
            A: 'One day',
            B: 'Two days',
            C: 'Three days',
            D: 'Four days',
          },
          correctAnswer: 'B',
          explanation: "The audio specifies 'for two days.'",
        },
        {
          id: 18,
          question: 'How long did they wait before meeting the doctor?',
          options: {
            A: '15 minutes',
            B: '20 minutes',
            C: '30 minutes',
            D: '45 minutes',
          },
          correctAnswer: 'C',
          explanation: "The narrator says: 'After waiting for about thirty minutes...'",
        },
        {
          id: 19,
          question: 'What test did the doctor advise?',
          options: {
            A: 'Urine test',
            B: 'Blood test',
            C: 'Eye test',
            D: 'X-ray',
          },
          correctAnswer: 'B',
          explanation: "The doctor 'advised a blood test.'",
        },
        {
          id: 20,
          question: 'What did the doctor advise besides taking medicine?',
          options: {
            A: 'Avoid drinking water.',
            B: 'Exercise regularly.',
            C: 'Drink plenty of water and rest.',
            D: 'Eat only fruits.',
          },
          correctAnswer: 'C',
          explanation: "The doctor advised him 'to drink plenty of water and take proper rest.'",
        },
      ],
    },
    {
      id: 'list_5',
      passageNumber: 5,
      title: '5. The Changing World of Technology',
      difficulty: 'Medium',
      suggestedTime: '5 minutes',
      audioKey: 'audio_changing_technology',
      transcript:
        'Technology has changed the way people live, work, and communicate. In the past, people depended on letters and landline telephones to communicate over long distances. Today, smartphones and the internet allow people to connect within seconds. Online education has also made learning more accessible. Students can attend classes, watch educational videos, and access digital libraries from their homes. Businesses use technology to manage information, communicate with customers, and improve productivity. However, excessive use of technology can create problems such as reduced physical activity, poor sleep, and less face-to-face communication. Therefore, people should use technology wisely and maintain a balance between online and offline activities.',
      questions: [
        {
          id: 21,
          question: 'How did people communicate over long distances in the past?',
          options: {
            A: 'Through video calls',
            B: 'Through social media',
            C: 'Through letters and landline phones',
            D: 'Through smartphones',
          },
          correctAnswer: 'C',
          explanation: "'people depended on letters and landline telephones to communicate over long distances.'",
        },
        {
          id: 22,
          question: 'What has made education more accessible?',
          options: {
            A: 'Online education',
            B: 'Television advertisements',
            C: 'Shopping websites',
            D: 'Computer games',
          },
          correctAnswer: 'A',
          explanation: "'Online education has also made learning more accessible.'",
        },
        {
          id: 23,
          question: 'How do businesses use technology?',
          options: {
            A: 'To avoid customers',
            B: 'To manage information and improve productivity',
            C: 'To reduce communication',
            D: 'To stop working',
          },
          correctAnswer: 'B',
          explanation: "'Businesses use technology to manage information, communicate with customers, and improve productivity.'",
        },
        {
          id: 24,
          question: 'Which problem can result from excessive technology use?',
          options: {
            A: 'Better sleep',
            B: 'Increased physical activity',
            C: 'Poor sleep',
            D: 'Improved face-to-face communication',
          },
          correctAnswer: 'C',
          explanation: "'excessive use of technology can create problems such as reduced physical activity, poor sleep...'",
        },
        {
          id: 25,
          question: 'What is the main message of the passage?',
          options: {
            A: 'Technology should be completely avoided.',
            B: 'People should use technology wisely.',
            C: 'Smartphones are better than computers.',
            D: 'Online education is not useful.',
          },
          correctAnswer: 'B',
          explanation: "'Therefore, people should use technology wisely and maintain a balance between online and offline activities.'",
        },
      ],
    },
  ] as ListeningPassage[],

  part2Reading: [
    {
      id: 'read_1',
      passageNumber: 1,
      title: '1. My Best Friend',
      difficulty: 'Easy',
      suggestedTime: '4 minutes',
      text:
        'I have a best friend named Arjun. We have been friends since school. He is a kind, honest, and helpful person. He lives near my house, so we often meet in the evening. We enjoy playing cricket and cycling together. Arjun is also very good at mathematics. Whenever I find a difficult question, he helps me understand it. He believes that hard work and discipline are important for success. I feel lucky to have such a good friend.',
      questions: [
        {
          id: 26,
          question: "What is the name of the writer's best friend?",
          options: {
            A: 'Rahul',
            B: 'Arjun',
            C: 'Aman',
            D: 'Rohit',
          },
          correctAnswer: 'B',
          explanation: "The passage begins: 'I have a best friend named Arjun.'",
        },
        {
          id: 27,
          question: 'Since when have they been friends?',
          options: {
            A: 'College',
            B: 'Childhood',
            C: 'School',
            D: 'University',
          },
          correctAnswer: 'C',
          explanation: "The text says: 'We have been friends since school.'",
        },
        {
          id: 28,
          question: 'What do they enjoy playing?',
          options: {
            A: 'Football',
            B: 'Basketball',
            C: 'Cricket',
            D: 'Tennis',
          },
          correctAnswer: 'C',
          explanation: "The text mentions: 'We enjoy playing cricket and cycling together.'",
        },
        {
          id: 29,
          question: 'Which subject is Arjun good at?',
          options: {
            A: 'English',
            B: 'Science',
            C: 'History',
            D: 'Mathematics',
          },
          correctAnswer: 'D',
          explanation: "The author notes: 'Arjun is also very good at mathematics.'",
        },
        {
          id: 30,
          question: 'According to Arjun, what is important for success?',
          options: {
            A: 'Money and fame',
            B: 'Hard work and discipline',
            C: 'Luck and popularity',
            D: 'Entertainment and travel',
          },
          correctAnswer: 'B',
          explanation: "The text says: 'He believes that hard work and discipline are important for success.'",
        },
      ],
    },
    {
      id: 'read_2',
      passageNumber: 2,
      title: '2. A Day at the Beach',
      difficulty: 'Easy',
      suggestedTime: '4–5 minutes',
      text:
        'Last summer, Neha and her family went to Goa for a holiday. They stayed in a hotel near the beach. Every morning, they walked along the seashore and enjoyed the cool breeze. Neha collected colourful seashells and took photographs of the beautiful scenery. In the afternoon, they visited local markets and purchased souvenirs. In the evening, they watched the sunset while enjoying coconut water. It was a memorable holiday for the entire family.',
      questions: [
        {
          id: 31,
          question: 'Where did Neha and her family go?',
          options: {
            A: 'Shimla',
            B: 'Jaipur',
            C: 'Goa',
            D: 'Delhi',
          },
          correctAnswer: 'C',
          explanation: "The passage states: 'Neha and her family went to Goa for a holiday.'",
        },
        {
          id: 32,
          question: 'Where was their hotel located?',
          options: {
            A: 'Near the airport',
            B: 'Near the beach',
            C: 'Near the railway station',
            D: 'Near the mountains',
          },
          correctAnswer: 'B',
          explanation: "They 'stayed in a hotel near the beach.'",
        },
        {
          id: 33,
          question: 'What did Neha collect?',
          options: {
            A: 'Flowers',
            B: 'Coins',
            C: 'Seashells',
            D: 'Stamps',
          },
          correctAnswer: 'C',
          explanation: "The text says: 'Neha collected colourful seashells...'",
        },
        {
          id: 34,
          question: 'What did they purchase from the local markets?',
          options: {
            A: 'Groceries',
            B: 'Souvenirs',
            C: 'Medicines',
            D: 'Clothes for school',
          },
          correctAnswer: 'B',
          explanation: "They 'visited local markets and purchased souvenirs.'",
        },
        {
          id: 35,
          question: 'What did they enjoy in the evening?',
          options: {
            A: 'Watching a movie',
            B: 'Playing cricket',
            C: 'Watching the sunset',
            D: 'Swimming in a pool',
          },
          correctAnswer: 'C',
          explanation: "'In the evening, they watched the sunset while enjoying coconut water.'",
        },
      ],
    },
    {
      id: 'read_3',
      passageNumber: 3,
      title: '3. The Importance of Reading Books',
      difficulty: 'Medium',
      suggestedTime: '5 minutes',
      text:
        "Reading books is one of the best habits a person can develop. Books provide knowledge, improve vocabulary, and help people understand different subjects. Regular reading also improves concentration and develops imagination. Students who read regularly often find it easier to express their thoughts in writing and speaking. Reading does not always mean studying textbooks. People can read novels, biographies, newspapers, magazines, and informative articles. Even reading for twenty minutes every day can make a significant difference over time. In today's digital world, people can also use e-books and online libraries to develop this habit.",
      questions: [
        {
          id: 36,
          question: 'What is one benefit of reading books?',
          options: {
            A: 'It reduces vocabulary.',
            B: 'It improves concentration.',
            C: 'It wastes time.',
            D: 'It reduces imagination.',
          },
          correctAnswer: 'B',
          explanation: "'Regular reading also improves concentration and develops imagination.'",
        },
        {
          id: 37,
          question: 'What can regular reading improve?',
          options: {
            A: 'Only physical strength',
            B: 'Only memory of numbers',
            C: 'Expression in writing and speaking',
            D: 'Cooking skills',
          },
          correctAnswer: 'C',
          explanation: "'Students who read regularly often find it easier to express their thoughts in writing and speaking.'",
        },
        {
          id: 38,
          question: 'Which of the following is NOT mentioned as reading material?',
          options: {
            A: 'Novels',
            B: 'Biographies',
            C: 'Newspapers',
            D: 'Shopping bills',
          },
          correctAnswer: 'D',
          explanation: "The text lists novels, biographies, newspapers, magazines, and informative articles. 'Shopping bills' is not mentioned.",
        },
        {
          id: 39,
          question: 'How much daily reading time is suggested?',
          options: {
            A: 'Five minutes',
            B: 'Ten minutes',
            C: 'Twenty minutes',
            D: 'Two hours',
          },
          correctAnswer: 'C',
          explanation: "'Even reading for twenty minutes every day can make a significant difference over time.'",
        },
        {
          id: 40,
          question: "How can people read books in today's digital world?",
          options: {
            A: 'Through e-books and online libraries',
            B: 'Only through printed newspapers',
            C: 'Only through television',
            D: 'Through radio programmes',
          },
          correctAnswer: 'A',
          explanation: "'In today's digital world, people can also use e-books and online libraries to develop this habit.'",
        },
      ],
    },
    {
      id: 'read_4',
      passageNumber: 4,
      title: '4. Environmental Protection',
      difficulty: 'Medium',
      suggestedTime: '5–6 minutes',
      text:
        'The environment plays an important role in human life. Clean air, fresh water, healthy soil, and green forests are necessary for the survival of all living organisms. However, pollution, deforestation, and excessive use of plastic are creating serious environmental problems. Factories release harmful gases, vehicles produce smoke, and plastic waste often reaches rivers and oceans. These activities affect humans, animals, and plants. Everyone can contribute to environmental protection by planting trees, saving water, using public transport, and avoiding single-use plastic. Small actions performed by many people can create a significant positive change.',
      questions: [
        {
          id: 41,
          question: 'Which of the following is necessary for the survival of living organisms?',
          options: {
            A: 'Plastic waste',
            B: 'Clean air and fresh water',
            C: 'Smoke from factories',
            D: 'Chemical pollution',
          },
          correctAnswer: 'B',
          explanation: "'Clean air, fresh water, healthy soil, and green forests are necessary for the survival of all living organisms.'",
        },
        {
          id: 42,
          question: 'Which activity contributes to deforestation?',
          options: {
            A: 'Planting trees',
            B: 'Saving water',
            C: 'Cutting down forests',
            D: 'Recycling paper',
          },
          correctAnswer: 'C',
          explanation: "Deforestation is the cutting down and destruction of forests.",
        },
        {
          id: 43,
          question: 'Where can plastic waste reach?',
          options: {
            A: 'Rivers and oceans',
            B: 'Only mountains',
            C: 'Only deserts',
            D: 'Only buildings',
          },
          correctAnswer: 'A',
          explanation: "'plastic waste often reaches rivers and oceans.'",
        },
        {
          id: 44,
          question: 'Which action can help protect the environment?',
          options: {
            A: 'Wasting water',
            B: 'Using more plastic',
            C: 'Using public transport',
            D: 'Burning waste',
          },
          correctAnswer: 'C',
          explanation: "The passage lists: 'planting trees, saving water, using public transport, and avoiding single-use plastic.'",
        },
        {
          id: 45,
          question: 'What does the passage suggest about small actions?',
          options: {
            A: 'They have no importance.',
            B: 'They can create positive change.',
            C: 'They increase pollution.',
            D: 'They are unnecessary.',
          },
          correctAnswer: 'B',
          explanation: "'Small actions performed by many people can create a significant positive change.'",
        },
      ],
    },
    {
      id: 'read_5',
      passageNumber: 5,
      title: '5. The Role of Artificial Intelligence in Education',
      difficulty: 'Medium',
      suggestedTime: '6 minutes',
      text:
        'Artificial Intelligence (AI) is becoming an important part of modern education. It helps students learn through personalised lessons, interactive exercises, and instant feedback. For example, language-learning applications can identify pronunciation mistakes and suggest improvements. AI tools can also help teachers prepare learning materials, evaluate certain types of assignments, and understand students\' learning progress.\n\nHowever, AI should not completely replace teachers. Teachers provide emotional support, motivation, practical guidance, and human interaction that technology cannot fully reproduce. Students must also learn to use AI responsibly. Depending entirely on AI for assignments can reduce independent thinking and problem-solving skills. The best approach is to use AI as a supporting tool while continuing to develop creativity, curiosity, and critical thinking.',
      questions: [
        {
          id: 46,
          question: 'What is one way AI helps students?',
          options: {
            A: 'By replacing all teachers',
            B: 'By providing personalised lessons',
            C: 'By stopping classroom activities',
            D: 'By removing examinations',
          },
          correctAnswer: 'B',
          explanation: "'It helps students learn through personalised lessons, interactive exercises, and instant feedback.'",
        },
        {
          id: 47,
          question: 'How can language-learning applications help students?',
          options: {
            A: 'By identifying pronunciation mistakes',
            B: 'By preventing communication',
            C: 'By reducing vocabulary',
            D: 'By replacing all books',
          },
          correctAnswer: 'A',
          explanation: "'language-learning applications can identify pronunciation mistakes and suggest improvements.'",
        },
        {
          id: 48,
          question: 'Why should AI not completely replace teachers?',
          options: {
            A: 'Teachers provide emotional support and human interaction.',
            B: 'Teachers cannot use technology.',
            C: 'AI cannot provide any information.',
            D: 'Technology is always expensive.',
          },
          correctAnswer: 'A',
          explanation: "'Teachers provide emotional support, motivation, practical guidance, and human interaction...'",
        },
        {
          id: 49,
          question: 'What may happen if students depend entirely on AI?',
          options: {
            A: 'Their independent thinking may decrease.',
            B: 'Their creativity will always increase.',
            C: 'They will never make mistakes.',
            D: 'They will stop using computers.',
          },
          correctAnswer: 'A',
          explanation: "'Depending entirely on AI for assignments can reduce independent thinking and problem-solving skills.'",
        },
        {
          id: 50,
          question: 'What is the best approach to using AI in education?',
          options: {
            A: 'Avoid AI completely.',
            B: 'Depend entirely on AI.',
            C: 'Use AI as a supporting tool.',
            D: 'Allow AI to make every decision.',
          },
          correctAnswer: 'C',
          explanation: "'The best approach is to use AI as a supporting tool while continuing to develop creativity, curiosity, and critical thinking.'",
        },
      ],
    },
  ] as ReadingPassage[],

  timeAndMarksTable: [
    { section: 'Listening 1 (A Busy Morning)', time: '4 min', questions: 5, marks: 5 },
    { section: 'Listening 2 (At the Railway Station)', time: '4 min', questions: 5, marks: 5 },
    { section: 'Listening 3 (Time Management)', time: '5 min', questions: 5, marks: 5 },
    { section: 'Listening 4 (Problem at Hospital)', time: '5 min', questions: 5, marks: 5 },
    { section: 'Listening 5 (World of Technology)', time: '5 min', questions: 5, marks: 5 },
    { section: 'Reading 1 (My Best Friend)', time: '4 min', questions: 5, marks: 5 },
    { section: 'Reading 2 (A Day at the Beach)', time: '5 min', questions: 5, marks: 5 },
    { section: 'Reading 3 (Importance of Books)', time: '5 min', questions: 5, marks: 5 },
    { section: 'Reading 4 (Environmental Protection)', time: '6 min', questions: 5, marks: 5 },
    { section: 'Reading 5 (Role of AI in Education)', time: '6 min', questions: 5, marks: 5 },
  ],
  totalSummary: {
    totalTime: '49 min',
    totalQuestions: 50,
    totalMarks: 50,
  },
};

