/**
 * READING & LISTENING LAB DATA
 * Extracted directly from PostgreSQL database (learning_modules_data)
 */

export interface SpeedReadingQuestion {
  id: number;
  question: string;
  questionHi?: string;
  options: string[];
  optionsHi?: string[];
  correctIndex: number;
  correctLetter?: string;
  explanation: string;
  explanationHi?: string;
}

export interface SpeedReadingExercise {
  id: string;
  number: number;
  level: string;
  levelCode: 'easy' | 'medium' | 'advanced';
  title: string;
  titleHi?: string;
  badge: string;
  durationMinutes: number;
  durationSeconds: number;
  instruction: string;
  instructionHi?: string;
  passage: string;
  passageHi?: string;
  questions: SpeedReadingQuestion[];
}

export interface SpeedReadingBenchmark {
  range: string;
  label: string;
  desc: string;
}

export interface SpeedReadingCustomLevel {
  id: string;
  number: number;
  level: string;
  title: string;
  badge: string;
  instruction: string;
  defaultSampleText: string;
  benchmarks: SpeedReadingBenchmark[];
}

export interface ReadUpSpeedUpData {
  unitId: string;
  title: string;
  subtitle: string;
  labBreadcrumb: string;
  exercises: SpeedReadingExercise[];
  customLevel: SpeedReadingCustomLevel;
}

export interface ActiveListeningHeader {
  folderId: string;
  folderName: string;
  unitId: string;
  unitName: string;
  displayName: string;
  badge: string;
  learningObjectives: string;
}

export interface ActiveListeningMCQQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  explanation: string;
}

export interface ActiveListeningClozeQuestion {
  id: number;
  promptPrefix: string;
  promptSuffix: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export interface ActiveListeningExercise1 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  passage: string;
  questions: ActiveListeningMCQQuestion[];
}

export interface ActiveListeningExercise2 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  questions: ActiveListeningClozeQuestion[];
}

export interface ActiveListeningKeyPoint {
  id: string;
  title: string;
  description: string;
  keywords: string[];
}

export interface ActiveListeningExercise4 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  activityTitle: string;
  activityPrompt: string;
  minSentences: number;
  maxSentences: number;
  recommendedWordsMin: number;
  recommendedWordsMax: number;
  keyPoints: ActiveListeningKeyPoint[];
  sampleRetelling: string;
}

export interface ActiveListeningVideo {
  id: string;
  title: string;
  filename: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
}

export interface ActiveListeningLabData {
  header: ActiveListeningHeader;
  video: ActiveListeningVideo;
  exercise1: ActiveListeningExercise1;
  exercise2: ActiveListeningExercise2;
  exercise4: ActiveListeningExercise4;
}

export const READ_UP_SPEED_UP_DATA: ReadUpSpeedUpData = {
  "unitId": "09_read_up_speed_up",
  "title": "Read Up & Speed Up",
  "subtitle": "Timed Reading Comprehension Studio • 10 Reading Assessment Tasks",
  "labBreadcrumb": "09_Reading_And_Listening_Lab",
  "exercises": [
    {
      "id": "ex1_easy_library",
      "number": 1,
      "level": "Task 1",
      "levelCode": "easy",
      "title": "Task 1 – A Day at the Library",
      "badge": "Task 1 • 5 MCQs · Basic understanding",
      "durationMinutes": 5,
      "durationSeconds": 300,
      "instruction": "Read the passage carefully and choose the correct answer.",
      "passage": "Rohan is a college student who enjoys reading books. Every Saturday, he visits the public library near his home. He usually spends two hours there reading novels, newspapers, and magazines. Last Saturday, he found a book about famous scientists. He was particularly interested in the life of Dr. A.P.J. Abdul Kalam. The book inspired him to work hard and follow his dreams.\n\nBefore leaving the library, Rohan borrowed two books to read at home. He believes that reading regularly improves knowledge, vocabulary, and communication skills. He has decided to make reading a daily habit.",
      "questions": [
        {
          "id": 1,
          "question": "When does Rohan visit the library?",
          "options": [
            "Every Monday",
            "Every Saturday",
            "Every Sunday",
            "Every Friday"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "The passage explicitly states: \"Every Saturday, he visits the public library near his home.\""
        },
        {
          "id": 2,
          "question": "How much time does he usually spend there?",
          "options": [
            "One hour",
            "Three hours",
            "Two hours",
            "Four hours"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "The text notes: \"He usually spends two hours there reading novels, newspapers, and magazines.\""
        },
        {
          "id": 3,
          "question": "Which personality interested Rohan?",
          "options": [
            "Mahatma Gandhi",
            "Dr. A.P.J. Abdul Kalam",
            "Albert Einstein",
            "Isaac Newton"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "The passage mentions: \"He was particularly interested in the life of Dr. A.P.J. Abdul Kalam.\""
        },
        {
          "id": 4,
          "question": "What did Rohan borrow?",
          "options": [
            "One magazine",
            "Three novels",
            "Two books",
            "A newspaper"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "Before leaving, \"Rohan borrowed two books to read at home.\""
        },
        {
          "id": 5,
          "question": "What does Rohan believe reading improves?",
          "options": [
            "Physical strength",
            "Knowledge, vocabulary, and communication skills",
            "Cooking skills",
            "Driving skills"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "Rohan believes that \"reading regularly improves knowledge, vocabulary, and communication skills.\""
        }
      ]
    },
    {
      "id": "ex2_medium_work",
      "number": 2,
      "level": "Task 2",
      "levelCode": "medium",
      "title": "Task 2 – The Changing World of Work",
      "badge": "Task 2 • 7 MCQs · Inference and vocabulary",
      "durationMinutes": 8,
      "durationSeconds": 480,
      "instruction": "Read the passage and answer the following questions.",
      "passage": "Technology has changed the way people work and communicate. In the past, most employees had to travel to an office every day. Today, many companies allow their employees to work remotely using computers and internet connections. This arrangement saves travelling time and gives employees more flexibility.\n\nHowever, remote work also has some challenges. Employees may feel isolated because they do not interact with colleagues face-to-face. Communication problems can occur when team members work in different time zones. Some people also find it difficult to separate their professional responsibilities from their personal lives.\n\nTo overcome these challenges, companies are introducing regular online meetings, team-building activities, and flexible working schedules. Employees are also encouraged to maintain a proper daily routine and take short breaks.\n\nThe future of work may involve a combination of office-based and remote working. This approach, often called hybrid working, allows employees to enjoy flexibility while maintaining personal connections with their colleagues. Ultimately, successful working environments depend not only on technology but also on effective communication, cooperation, and time management.",
      "questions": [
        {
          "id": 1,
          "question": "What is one major advantage of remote work?",
          "options": [
            "More office meetings",
            "Saving travelling time",
            "Increased travelling expenses",
            "Less flexibility"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "The passage highlights that remote work \"saves travelling time and gives employees more flexibility.\""
        },
        {
          "id": 2,
          "question": "Why might remote employees feel isolated?",
          "options": [
            "They have too many holidays",
            "They do not interact face-to-face with colleagues",
            "They work fewer hours",
            "They travel frequently"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "Paragraph 2 explains: \"Employees may feel isolated because they do not interact with colleagues face-to-face.\""
        },
        {
          "id": 3,
          "question": "What does the word 'flexibility' mean in this passage?",
          "options": [
            "Ability to adjust working arrangements",
            "Strict working rules",
            "Avoiding responsibilities",
            "Working without a schedule"
          ],
          "correctIndex": 0,
          "correctLetter": "A",
          "explanation": "In this context, 'flexibility' refers to the ability to adapt schedules and work arrangements conveniently."
        },
        {
          "id": 4,
          "question": "Which problem can occur when employees work in different time zones?",
          "options": [
            "Poor internet speed",
            "Communication difficulties",
            "Lack of office space",
            "Increased salaries"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "The text states: \"Communication problems can occur when team members work in different time zones.\""
        },
        {
          "id": 5,
          "question": "What is hybrid working?",
          "options": [
            "Working only from home",
            "Working only at night",
            "Combining office-based and remote work",
            "Working without technology"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "Paragraph 4 defines hybrid working as: \"a combination of office-based and remote working.\""
        },
        {
          "id": 6,
          "question": "Which of the following is NOT suggested to overcome remote-work challenges?",
          "options": [
            "Online meetings",
            "Team-building activities",
            "Flexible schedules",
            "Avoiding communication with colleagues"
          ],
          "correctIndex": 3,
          "correctLetter": "D",
          "explanation": "Avoiding communication makes isolation worse; companies encourage online meetings and team-building."
        },
        {
          "id": 7,
          "question": "What is the central message of the passage?",
          "options": [
            "Technology alone guarantees success",
            "Office work is always better",
            "Successful work requires technology and human skills",
            "Remote work should replace every office"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "The concluding sentence states that success depends \"not only on technology but also on effective communication, cooperation, and time management.\""
        }
      ]
    },
    {
      "id": "ex3_advanced_time",
      "number": 3,
      "level": "Task 3",
      "levelCode": "advanced",
      "title": "Task 3 – The Value of Time Management",
      "badge": "Task 3 • 7 MCQs · Analysis and critical reading",
      "durationMinutes": 8,
      "durationSeconds": 480,
      "instruction": "Read the passage carefully and select the most appropriate answer for each question.",
      "passage": "Time is one of the most valuable resources in our lives. Unlike money, once time is lost, it can never be recovered. However, many students and working professionals struggle to manage their time effectively. They often delay important tasks, spend too much time on social media, or try to complete several activities at once.\n\nEffective time management does not mean staying busy throughout the day. Instead, it means using available time wisely and giving priority to important activities. One useful method is to prepare a daily schedule. By writing down tasks and setting realistic deadlines, individuals can organise their work and avoid unnecessary stress.\n\nAnother important technique is to divide large tasks into smaller steps. For example, a student preparing for an examination can study one topic at a time instead of trying to complete the entire syllabus in a single day. Taking short breaks between study sessions can also improve concentration and productivity.\n\nTechnology can be helpful in managing time. Digital calendars, reminder applications, and task management tools allow users to track their responsibilities. However, technology can also become a source of distraction when people spend excessive time browsing entertainment platforms or checking notifications.\n\nUltimately, successful time management requires discipline, consistency, and the ability to recognise priorities. People who manage their time effectively are often better prepared to achieve their goals while maintaining a healthy balance between work, studies, and personal life.",
      "questions": [
        {
          "id": 1,
          "question": "What does the passage identify as one of the biggest problems people face?",
          "options": [
            "Lack of money",
            "Difficulty managing time effectively",
            "Lack of technology",
            "Too many holidays"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "Paragraph 1 points out that \"many students and working professionals struggle to manage their time effectively.\""
        },
        {
          "id": 2,
          "question": "According to the passage, what is effective time management?",
          "options": [
            "Staying busy all day",
            "Completing every task immediately",
            "Using available time wisely and prioritising important activities",
            "Working without taking breaks"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "Paragraph 2 explains: \"it means using available time wisely and giving priority to important activities.\""
        },
        {
          "id": 3,
          "question": "Why should large tasks be divided into smaller steps?",
          "options": [
            "To make tasks more confusing",
            "To make tasks easier to manage",
            "To avoid completing the work",
            "To increase working hours"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "Dividing large tasks into manageable steps makes complex assignments easier to complete systematically."
        },
        {
          "id": 4,
          "question": "How can short breaks help students?",
          "options": [
            "They reduce the need to study",
            "They improve concentration and productivity",
            "They increase distractions",
            "They make examinations easier"
          ],
          "correctIndex": 1,
          "correctLetter": "B",
          "explanation": "Paragraph 3 notes: \"Taking short breaks between study sessions can also improve concentration and productivity.\""
        },
        {
          "id": 5,
          "question": "What is one disadvantage of technology mentioned in the passage?",
          "options": [
            "It cannot set reminders",
            "It always wastes money",
            "It can distract people through entertainment and notifications",
            "It makes scheduling impossible"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "Paragraph 4 states: \"technology can also become a source of distraction when people spend excessive time browsing entertainment platforms or checking notifications.\""
        },
        {
          "id": 6,
          "question": "What does the word 'priorities' mean in the final paragraph?",
          "options": [
            "Tasks that are most important",
            "Activities that are unnecessary",
            "Things that should be avoided",
            "Tasks that take the longest time"
          ],
          "correctIndex": 0,
          "correctLetter": "A",
          "explanation": "'Priorities' refers to tasks and responsibilities that have the highest importance and value."
        },
        {
          "id": 7,
          "question": "Which statement best expresses the main idea of the passage?",
          "options": [
            "Technology is the only way to manage time",
            "Time management is useful only for students",
            "Effective time management requires planning, discipline, and balance",
            "People should avoid taking breaks while working"
          ],
          "correctIndex": 2,
          "correctLetter": "C",
          "explanation": "The conclusion emphasizes that successful time management relies on discipline, planning, consistency, and maintaining a healthy life balance."
        }
      ]
    },
    {
        "id": "ex4_exercise",
        "number": 4,
        "level": "Task 4",
        "levelCode": "medium",
        "title": "Task 4 – The Benefits of Exercise",
        "badge": "Task 4 • 5 MCQs · Health & Wellbeing",
        "durationMinutes": 5,
        "durationSeconds": 300,
        "instruction": "Read the passage carefully and choose the correct answer.",
        "passage": "Physical exercise is important for maintaining a healthy lifestyle. Many people exercise every day to keep their bodies strong and active. Walking, running, cycling, and swimming are some common forms of exercise. Regular exercise improves blood circulation, strengthens muscles, and helps control body weight. It also reduces stress and improves mental health. However, people should choose exercises according to their age and physical ability. A balanced diet and proper sleep are also necessary for good health. Even thirty minutes of daily physical activity can make a big difference in our lives.",
        "questions": [
            {
                "id": 1,
                "question": "Why do people exercise every day?",
                "options": [
                    "To waste time",
                    "To keep their bodies healthy and active",
                    "To avoid sleeping",
                    "To become famous"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The passage states: \"Many people exercise every day to keep their bodies strong and active.\""
            },
            {
                "id": 2,
                "question": "Which of the following is a form of exercise?",
                "options": [
                    "Watching television",
                    "Sleeping",
                    "Cycling",
                    "Playing video games"
                ],
                "correctIndex": 2,
                "correctLetter": "C",
                "explanation": "The text lists: \"Walking, running, cycling, and swimming are some common forms of exercise.\""
            },
            {
                "id": 3,
                "question": "What does regular exercise improve?",
                "options": [
                    "Blood circulation",
                    "Traffic conditions",
                    "Mobile networks",
                    "Internet speed"
                ],
                "correctIndex": 0,
                "correctLetter": "A",
                "explanation": "The text explains: \"Regular exercise improves blood circulation, strengthens muscles, and helps control body weight.\""
            },
            {
                "id": 4,
                "question": "What should people consider when choosing exercises?",
                "options": [
                    "Their favourite colour",
                    "Their age and physical ability",
                    "Their income only",
                    "Their clothes"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The passage states: \"However, people should choose exercises according to their age and physical ability.\""
            },
            {
                "id": 5,
                "question": "According to the passage, how much daily physical activity can make a difference?",
                "options": [
                    "5 minutes",
                    "10 minutes",
                    "30 minutes",
                    "3 hours"
                ],
                "correctIndex": 2,
                "correctLetter": "C",
                "explanation": "The conclusion notes: \"Even thirty minutes of daily physical activity can make a big difference in our lives.\""
            }
        ]
    },
    {
        "id": "ex5_ai",
        "number": 5,
        "level": "Task 5",
        "levelCode": "medium",
        "title": "Task 5 – Artificial Intelligence in Everyday Life",
        "badge": "Task 5 • 5 MCQs · Technology & Innovation",
        "durationMinutes": 6,
        "durationSeconds": 360,
        "instruction": "Read the passage carefully and choose the correct answer.",
        "passage": "Artificial Intelligence (AI) is changing the way people live and work. It allows computers and machines to perform tasks that usually require human intelligence, such as understanding language, recognising images, and solving problems. Today, AI is used in smartphones, healthcare, education, banking, and transportation. For example, virtual assistants help users find information, while AI-powered systems can help doctors analyse medical images. In education, AI tools can provide personalised learning experiences based on students' performance.\n\nDespite its advantages, AI also creates challenges. Some jobs may change or disappear because of automation. There are also concerns about data privacy, security, and incorrect information generated by AI systems. Therefore, people should use AI responsibly and understand its limitations. AI can be a powerful tool, but human judgement and decision-making remain important.",
        "questions": [
            {
                "id": 1,
                "question": "What does Artificial Intelligence allow machines to do?",
                "options": [
                    "Perform only physical activities",
                    "Perform tasks that usually require human intelligence",
                    "Replace all human beings",
                    "Work without electricity"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Paragraph 1 notes: \"It allows computers and machines to perform tasks that usually require human intelligence, such as understanding language, recognising images, and solving problems.\""
            },
            {
                "id": 2,
                "question": "How can AI help doctors?",
                "options": [
                    "By preparing their meals",
                    "By analysing medical images",
                    "By replacing hospitals",
                    "By selling medicines"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The passage mentions: \"while AI-powered systems can help doctors analyse medical images.\""
            },
            {
                "id": 3,
                "question": "What is one possible challenge of AI?",
                "options": [
                    "Increased rainfall",
                    "Changes in employment due to automation",
                    "Shortage of vegetables",
                    "Less internet connectivity everywhere"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Paragraph 2 states: \"Some jobs may change or disappear because of automation.\""
            },
            {
                "id": 4,
                "question": "What does personalised learning mean in this passage?",
                "options": [
                    "Every student studies exactly the same way",
                    "Learning is adjusted according to students' performance",
                    "Students stop attending classes",
                    "Teachers stop preparing lessons"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The text explains: \"In education, AI tools can provide personalised learning experiences based on students' performance.\""
            },
            {
                "id": 5,
                "question": "According to the passage, why is human judgement still important?",
                "options": [
                    "AI systems have no limitations",
                    "AI always provides correct information",
                    "AI can have limitations and generate incorrect information",
                    "Humans cannot use technology"
                ],
                "correctIndex": 2,
                "correctLetter": "C",
                "explanation": "Paragraph 2 notes concerns about incorrect information generated by AI systems and highlights: \"people should use AI responsibly and understand its limitations. AI can be a powerful tool, but human judgement and decision-making remain important.\""
            }
        ]
    },
    {
        "id": "ex6_water",
        "number": 6,
        "level": "Task 6",
        "levelCode": "medium",
        "title": "Task 6 – Water Conservation",
        "badge": "Task 6 • 5 MCQs · Environmental Science",
        "durationMinutes": 6,
        "durationSeconds": 360,
        "instruction": "Read the passage carefully and choose the correct answer.",
        "passage": "Water is one of the most valuable natural resources on Earth. Although a large part of our planet is covered with water, only a small amount is available as freshwater for human use. Growing populations, industrial activities, climate change, and excessive groundwater extraction have increased water shortages in many regions. Agriculture also consumes a significant amount of freshwater.\n\nWater conservation is necessary to protect this limited resource. People can save water by repairing leaking taps, collecting rainwater, using water-efficient appliances, and avoiding unnecessary wastage. Farmers can adopt modern irrigation methods, such as drip irrigation, which delivers water directly to plant roots. Governments should also promote awareness and introduce policies for sustainable water management. Conserving water today is essential for ensuring that future generations have access to clean and sufficient water.",
        "questions": [
            {
                "id": 1,
                "question": "Why is freshwater considered a limited resource?",
                "options": [
                    "All water is polluted",
                    "Only a small amount of Earth's water is available as freshwater for human use",
                    "Water is not found on Earth",
                    "Humans do not need water"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Paragraph 1 states: \"Although a large part of our planet is covered with water, only a small amount is available as freshwater for human use.\""
            },
            {
                "id": 2,
                "question": "Which factor contributes to water shortages?",
                "options": [
                    "Excessive groundwater extraction",
                    "Planting more trees",
                    "Repairing leaking taps",
                    "Collecting rainwater"
                ],
                "correctIndex": 0,
                "correctLetter": "A",
                "explanation": "Paragraph 1 points out that \"climate change, and excessive groundwater extraction have increased water shortages in many regions.\""
            },
            {
                "id": 3,
                "question": "What is the main advantage of drip irrigation?",
                "options": [
                    "It wastes more water",
                    "It delivers water directly to plant roots",
                    "It stops plants from growing",
                    "It removes all soil nutrients"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The text explains: \"Farmers can adopt modern irrigation methods, such as drip irrigation, which delivers water directly to plant roots.\""
            },
            {
                "id": 4,
                "question": "What does the word \"conservation\" mean in the passage?",
                "options": [
                    "Wasting natural resources",
                    "Protecting and using resources carefully",
                    "Selling natural resources",
                    "Ignoring environmental problems"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Conservation in this context means protecting and preserving water resources from unnecessary depletion and wastage."
            },
            {
                "id": 5,
                "question": "Why should we conserve water today?",
                "options": [
                    "To increase water pollution",
                    "To ensure future generations have enough clean water",
                    "To stop agricultural activities",
                    "To reduce rainfall"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "The concluding sentence states: \"Conserving water today is essential for ensuring that future generations have access to clean and sufficient water.\""
            }
        ]
    },
    {
        "id": "ex7_social_media",
        "number": 7,
        "level": "Task 7",
        "levelCode": "advanced",
        "title": "Task 7 – The Impact of Social Media on Society",
        "badge": "Task 7 • 5 MCQs · Modern Communication",
        "durationMinutes": 6,
        "durationSeconds": 360,
        "instruction": "Read the passage carefully and choose the correct answer.",
        "passage": "Social media has become an important part of modern communication. Platforms allow people to share information, connect with friends, promote businesses, and express their opinions. Students can use social media to access educational content, participate in discussions, and learn new skills. Businesses use these platforms to reach customers and advertise their products at a relatively low cost.\n\nHowever, social media also has negative effects when used without control. The spread of false information can create confusion and influence public opinion. Excessive use may affect concentration, sleep patterns, and personal relationships. Furthermore, sharing personal information publicly can create privacy and security risks.\n\nResponsible use of social media requires users to verify information before sharing it, protect their personal details, and manage their screen time. Social media is neither completely good nor completely bad; its impact depends largely on how people use it.",
        "questions": [
            {
                "id": 1,
                "question": "How do businesses benefit from social media?",
                "options": [
                    "They can reach customers and advertise products",
                    "They can stop all competition",
                    "They can avoid communication",
                    "They can eliminate all expenses"
                ],
                "correctIndex": 0,
                "correctLetter": "A",
                "explanation": "Paragraph 1 states: \"Businesses use these platforms to reach customers and advertise their products at a relatively low cost.\""
            },
            {
                "id": 2,
                "question": "What is one negative effect of false information?",
                "options": [
                    "It improves concentration",
                    "It creates confusion and influences public opinion",
                    "It increases physical fitness",
                    "It improves sleep"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Paragraph 2 states: \"The spread of false information can create confusion and influence public opinion.\""
            },
            {
                "id": 3,
                "question": "Why should users protect their personal information?",
                "options": [
                    "To increase online advertisements",
                    "To avoid privacy and security risks",
                    "To become popular",
                    "To spend more time online"
                ],
                "correctIndex": 1,
                "correctLetter": "B",
                "explanation": "Paragraph 2 explains: \"Furthermore, sharing personal information publicly can create privacy and security risks.\""
            },
            {
                "id": 4,
                "question": "What does the passage suggest users should do before sharing information?",
                "options": [
                    "Share it immediately",
                    "Delete all social media accounts",
                    "Verify whether the information is correct",
                    "Ask strangers to share it"
                ],
                "correctIndex": 2,
                "correctLetter": "C",
                "explanation": "Paragraph 3 advises: \"Responsible use of social media requires users to verify information before sharing it, protect their personal details, and manage their screen time.\""
            },
            {
                "id": 5,
                "question": "What is the central message of the passage?",
                "options": [
                    "Social media should never be used",
                    "Social media is useful only for businesses",
                    "The impact of social media depends on how responsibly people use it",
                    "Social media has no disadvantages"
                ],
                "correctIndex": 2,
                "correctLetter": "C",
                "explanation": "The conclusion points out: \"Social media is neither completely good nor completely bad; its impact depends largely on how people use it.\""
            }
        ]
    },
{
    "id": "ex8_ai_employment",
    "number": 8,
    "level": "Task 8",
    "levelCode": "advanced",
    "title": "Task 8 – The Future of Artificial Intelligence and Human Employment",
    "titleHi": "कृत्रिम बुद्धिमत्ता (AI) और मानव रोजगार का भविष्य",
    "badge": "Task 8 • 5 MCQs · AI & Employment",
    "durationMinutes": 6,
    "durationSeconds": 360,
    "instruction": "Read the passage carefully and choose the correct answer.",
    "instructionHi": "गद्यांश को ध्यानपूर्वक पढ़ें और सही उत्तर चुनें।",
    "passage": "The rapid advancement of Artificial Intelligence has initiated a significant transformation in the global employment landscape. Traditionally, technological developments have been associated with increased productivity and economic growth. However, the current wave of AI innovation presents a more complicated challenge because it is capable of performing not only repetitive physical tasks but also activities involving cognitive abilities, such as analysing information, generating reports, and making predictions.\n\nAlthough automation may eliminate certain job roles, it is equally likely to create new professional opportunities. Industries may increasingly require specialists in AI development, cybersecurity, data analysis, and technology management. Consequently, the primary challenge is not necessarily the disappearance of employment but the mismatch between existing workforce skills and emerging industry requirements.\n\nExperts argue that continuous learning and professional adaptability will become essential in the coming decades. Educational institutions must therefore move beyond traditional teaching methods and focus on analytical thinking, creativity, communication, and practical problem-solving. Rather than competing directly with intelligent machines, individuals should learn to use technology as a tool to enhance their capabilities.\n\nUltimately, the future of employment will depend on how effectively societies manage technological change and prepare their populations for evolving professional demands.",
    "passageHi": "आर्टिफिशियल इंटेलिजेंस (AI) के तेजी से विकास ने वैश्विक रोजगार के क्षेत्र में एक बड़ा बदलाव शुरू कर दिया है। परंपरागत रूप से तकनीकी विकास को अधिक उत्पादकता और आर्थिक विकास से जोड़ा जाता रहा है। लेकिन AI में हो रहे वर्तमान विकास ने एक अधिक जटिल चुनौती पैदा कर दी है, क्योंकि यह केवल बार-बार किए जाने वाले शारीरिक कार्य ही नहीं, बल्कि सोचने और समझने से जुड़े कार्य भी कर सकता है, जैसे जानकारी का विश्लेषण करना, रिपोर्ट तैयार करना और भविष्यवाणी करना।\n\nहालाँकि ऑटोमेशन के कारण कुछ नौकरियाँ समाप्त हो सकती हैं, लेकिन इससे नए रोजगार के अवसर भी पैदा हो सकते हैं। आने वाले समय में उद्योगों को AI डेवलपमेंट, साइबर सिक्योरिटी, डेटा एनालिसिस और टेक्नोलॉजी मैनेजमेंट के विशेषज्ञों की अधिक आवश्यकता हो सकती है। इसलिए मुख्य चुनौती केवल नौकरियों का खत्म होना नहीं है, बल्कि कर्मचारियों के मौजूदा कौशल और उद्योगों की नई आवश्यकताओं के बीच अंतर होना है।\n\nविशेषज्ञों का मानना है कि आने वाले दशकों में लगातार सीखना और बदलती परिस्थितियों के अनुसार खुद को ढालना बहुत आवश्यक होगा। इसलिए शिक्षण संस्थानों को केवल पारंपरिक शिक्षा तक सीमित नहीं रहना चाहिए, बल्कि तार्किक सोच, रचनात्मकता, संचार कौशल और व्यावहारिक समस्या समाधान पर ध्यान देना चाहिए। बुद्धिमान मशीनों से सीधे प्रतिस्पर्धा करने के बजाय लोगों को तकनीक का उपयोग अपनी क्षमताओं को बेहतर बनाने के लिए करना सीखना चाहिए।\n\nअंततः रोजगार का भविष्य इस बात पर निर्भर करेगा कि समाज तकनीकी बदलावों को कितनी अच्छी तरह संभालता है और लोगों को बदलती व्यावसायिक आवश्यकताओं के लिए कितना तैयार करता है।",
    "questions": [
        {
            "id": 1,
            "question": "What makes the current development of AI different from earlier technological advancements?",
            "questionHi": "पहले के तकनीकी विकास की तुलना में AI का वर्तमान विकास किस कारण अलग है?",
            "options": [
                "It exclusively improves physical labour.",
                "It can perform tasks involving cognitive abilities.",
                "It eliminates the need for economic growth.",
                "It operates without human involvement."
            ],
            "optionsHi": [
                "यह केवल शारीरिक श्रम को बेहतर बनाता है।",
                "यह सोचने और समझने की क्षमता से जुड़े कार्य कर सकता है।",
                "यह आर्थिक विकास की आवश्यकता समाप्त कर देता है।",
                "यह बिना किसी मानव भागीदारी के काम करता है।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "The passage notes that the current wave of AI innovation is capable of performing cognitive tasks such as analysing information, generating reports, and making predictions, unlike earlier physical automation.",
            "explanationHi": "Passage में बताया गया है कि AI केवल शारीरिक काम नहीं करता, बल्कि जानकारी का विश्लेषण, रिपोर्ट तैयार करना और भविष्यवाणी जैसे सोचने-समझने वाले काम भी कर सकता है।"
        },
        {
            "id": 2,
            "question": "According to the passage, what is the primary employment challenge created by AI?",
            "questionHi": "इस passage के अनुसार AI के कारण रोजगार के क्षेत्र में मुख्य चुनौती क्या है?",
            "options": [
                "A complete absence of professional opportunities.",
                "A shortage of technological devices.",
                "A mismatch between workforce skills and industry requirements.",
                "A reduction in global communication."
            ],
            "optionsHi": [
                "रोजगार के अवसरों का पूरी तरह समाप्त हो जाना।",
                "तकनीकी उपकरणों की कमी।",
                "कर्मचारियों के कौशल और उद्योगों की आवश्यकताओं के बीच अंतर।",
                "वैश्विक संचार में कमी।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "The primary challenge is not necessarily the disappearance of employment but the mismatch between existing workforce skills and emerging industry requirements.",
            "explanationHi": "मुख्य समस्या केवल नौकरियों का खत्म होना नहीं है। समस्या यह है कि कर्मचारियों के पुराने कौशल और उद्योगों की नई जरूरतों में अंतर है।"
        },
        {
            "id": 3,
            "question": "What does the term \"professional adaptability\" most closely mean?",
            "questionHi": "\"Professional adaptability\" का सबसे उपयुक्त अर्थ क्या है?",
            "options": [
                "Refusing to change established working methods.",
                "The ability to adjust to changing professional requirements.",
                "Depending entirely on automated systems.",
                "Avoiding opportunities for professional development."
            ],
            "optionsHi": [
                "काम करने के पुराने तरीकों को बदलने से इनकार करना।",
                "बदलती व्यावसायिक आवश्यकताओं के अनुसार खुद को ढालने की क्षमता।",
                "पूरी तरह ऑटोमेटेड सिस्टम पर निर्भर रहना।",
                "व्यावसायिक विकास के अवसरों से बचना।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "Adaptability refers to adjusting to changing circumstances. Professional adaptability means learning new skills to match evolving career and industry demands.",
            "explanationHi": "Adaptability का अर्थ है बदलती परिस्थितियों के अनुसार खुद को ढालना। Professional adaptability का अर्थ है काम और करियर की बदलती आवश्यकताओं के अनुसार नए कौशल सीखना।"
        },
        {
            "id": 4,
            "question": "What can be inferred about the relationship between humans and AI?",
            "questionHi": "मनुष्यों और AI के संबंध के बारे में passage से क्या निष्कर्ष निकाला जा सकता है?",
            "options": [
                "Humans must always compete against AI.",
                "AI will make human intelligence unnecessary.",
                "Humans can improve their capabilities by using AI effectively.",
                "AI should be restricted to physical activities."
            ],
            "optionsHi": [
                "मनुष्यों को हमेशा AI से प्रतिस्पर्धा करनी चाहिए।",
                "AI मानव बुद्धिमत्ता को अनावश्यक बना देगा।",
                "मनुष्य AI का सही उपयोग करके अपनी क्षमताएँ बढ़ा सकते हैं।",
                "AI को केवल शारीरिक कार्यों तक सीमित रखना चाहिए।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Rather than competing directly with intelligent machines, the passage suggests individuals should learn to use AI as a tool to enhance their capabilities.",
            "explanationHi": "Passage में बताया गया है कि मनुष्यों को AI से प्रतिस्पर्धा करने के बजाय इसका उपयोग अपनी क्षमताओं को बढ़ाने के लिए करना चाहिए।"
        },
        {
            "id": 5,
            "question": "What is the central argument of the passage?",
            "questionHi": "इस passage का मुख्य विचार क्या है?",
            "options": [
                "AI will permanently eliminate all employment opportunities.",
                "Technological development should be stopped.",
                "Preparing people with relevant skills is essential for adapting to AI-driven changes.",
                "Traditional education is sufficient for future employment."
            ],
            "optionsHi": [
                "AI हमेशा के लिए सभी रोजगार के अवसर समाप्त कर देगा।",
                "तकनीकी विकास को रोक देना चाहिए।",
                "AI के कारण होने वाले बदलावों के अनुसार लोगों को आवश्यक कौशल सिखाना जरूरी है।",
                "भविष्य के रोजगार के लिए पारंपरिक शिक्षा पर्याप्त है।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "The central argument is that the future of employment depends on preparing people with analytical thinking, creativity, and relevant skills for evolving demands.",
            "explanationHi": "पूरे passage का मुख्य संदेश है कि AI के बदलते दौर में लोगों को नए कौशल, रचनात्मकता और समस्या समाधान की क्षमता विकसित करनी चाहिए।"
        }
    ]
},
{
    "id": "ex9_climate_inequality",
    "number": 9,
    "level": "Task 9",
    "levelCode": "advanced",
    "title": "Task 9 – Climate Change and Global Economic Inequality",
    "titleHi": "जलवायु परिवर्तन और वैश्विक आर्थिक असमानता",
    "badge": "Task 9 • 5 MCQs · Climate & Global Economy",
    "durationMinutes": 6,
    "durationSeconds": 360,
    "instruction": "Read the passage carefully and choose the correct answer.",
    "instructionHi": "गद्यांश को ध्यानपूर्वक पढ़ें और सही उत्तर चुनें।",
    "passage": "Climate change is frequently discussed as an environmental concern, but its consequences extend far beyond rising temperatures and unpredictable weather patterns. It also represents a major economic and social challenge, particularly for developing nations that possess limited financial and technological resources.\n\nExtreme weather events, including floods, droughts, and prolonged heatwaves, can destroy agricultural production, damage infrastructure, and disrupt economic activities. Communities that depend heavily on agriculture are especially vulnerable because their livelihoods are directly influenced by environmental conditions. When agricultural productivity declines, food prices may increase, employment opportunities may decrease, and poverty may become more widespread.\n\nAn important contradiction exists in the global climate crisis: countries that have contributed relatively little to historical greenhouse gas emissions often experience disproportionately severe consequences. Meanwhile, economically developed nations generally possess greater financial capacity to invest in renewable energy, disaster management, and climate adaptation technologies.\n\nAddressing this imbalance requires international cooperation, financial assistance, and the transfer of sustainable technologies. However, environmental protection should not be treated as a responsibility belonging exclusively to governments. Businesses, educational institutions, and individuals must also contribute to sustainable development.\n\nA genuinely effective climate strategy must therefore combine environmental responsibility with economic fairness. Without addressing social and financial inequalities, global climate initiatives may fail to protect the communities most at risk.",
    "passageHi": "जलवायु परिवर्तन पर अक्सर पर्यावरण से जुड़ी समस्या के रूप में चर्चा की जाती है, लेकिन इसके परिणाम केवल बढ़ते तापमान और अनिश्चित मौसम तक सीमित नहीं हैं। यह एक बड़ी आर्थिक और सामाजिक चुनौती भी है, विशेष रूप से विकासशील देशों के लिए, जिनके पास सीमित वित्तीय और तकनीकी संसाधन हैं।\n\nबाढ़, सूखा और लंबे समय तक चलने वाली गर्म हवाओं जैसी चरम मौसमी घटनाएँ कृषि उत्पादन को नष्ट कर सकती हैं, बुनियादी ढाँचे को नुकसान पहुँचा सकती हैं और आर्थिक गतिविधियों को बाधित कर सकती हैं। जो समुदाय कृषि पर अधिक निर्भर होते हैं, वे विशेष रूप से कमजोर होते हैं क्योंकि उनकी आजीविका सीधे पर्यावरण की परिस्थितियों पर निर्भर करती है। जब कृषि उत्पादकता घटती है, तो खाद्य पदार्थों की कीमतें बढ़ सकती हैं, रोजगार के अवसर कम हो सकते हैं और गरीबी बढ़ सकती है।\n\nवैश्विक जलवायु संकट में एक महत्वपूर्ण विरोधाभास मौजूद है: जिन देशों का ऐतिहासिक ग्रीनहाउस गैस उत्सर्जन में अपेक्षाकृत कम योगदान रहा है, उन्हें अक्सर असमान रूप से अधिक गंभीर परिणामों का सामना करना पड़ता है। दूसरी ओर, आर्थिक रूप से विकसित देशों के पास नवीकरणीय ऊर्जा, आपदा प्रबंधन और जलवायु अनुकूलन तकनीकों में निवेश करने के लिए अधिक वित्तीय क्षमता होती है।\n\nइस असंतुलन को दूर करने के लिए अंतरराष्ट्रीय सहयोग, वित्तीय सहायता और टिकाऊ तकनीकों के हस्तांतरण की आवश्यकता है। हालाँकि पर्यावरण संरक्षण को केवल सरकारों की जिम्मेदारी नहीं माना जाना चाहिए। व्यवसायों, शैक्षणिक संस्थानों और आम नागरिकों को भी सतत विकास में योगदान देना चाहिए।\n\nइसलिए वास्तव में प्रभावी जलवायु रणनीति में पर्यावरणीय जिम्मेदारी के साथ आर्थिक निष्पक्षता भी शामिल होनी चाहिए। सामाजिक और वित्तीय असमानताओं को दूर किए बिना वैश्विक जलवायु प्रयास उन समुदायों की रक्षा करने में असफल हो सकते हैं जो सबसे अधिक खतरे में हैं।",
    "questions": [
        {
            "id": 1,
            "question": "Why are developing nations often more vulnerable to climate change?",
            "questionHi": "विकासशील देश अक्सर जलवायु परिवर्तन के प्रति अधिक संवेदनशील क्यों होते हैं?",
            "options": [
                "They contribute the highest amount of greenhouse gases.",
                "They have unlimited financial resources.",
                "They often lack sufficient financial and technological resources.",
                "They do not experience extreme weather events."
            ],
            "optionsHi": [
                "वे सबसे अधिक ग्रीनहाउस गैसों का उत्सर्जन करते हैं।",
                "उनके पास असीमित वित्तीय संसाधन हैं।",
                "उनके पास अक्सर पर्याप्त वित्तीय और तकनीकी संसाधनों की कमी होती है।",
                "उन्हें कभी भी चरम मौसमी घटनाओं का सामना नहीं करना पड़ता।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Developing nations often lack adequate financial capital and technological tools, making it harder to cope with environmental damage.",
            "explanationHi": "विकासशील देशों के पास अक्सर पर्याप्त पैसा और आधुनिक तकनीक नहीं होती। इसलिए वे जलवायु परिवर्तन से होने वाले नुकसान का सामना करने में अधिक कठिनाई महसूस करते हैं।"
        },
        {
            "id": 2,
            "question": "What is the likely consequence of declining agricultural productivity?",
            "questionHi": "कृषि उत्पादकता में कमी आने का संभावित परिणाम क्या है?",
            "options": [
                "Lower food prices and increased employment.",
                "Higher food prices and reduced employment opportunities.",
                "Immediate economic development.",
                "Complete elimination of poverty."
            ],
            "optionsHi": [
                "खाद्य कीमतों में कमी और रोजगार में वृद्धि।",
                "खाद्य कीमतों में वृद्धि और रोजगार के अवसरों में कमी।",
                "तुरंत आर्थिक विकास।",
                "गरीबी का पूरी तरह समाप्त हो जाना।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "Decreased agricultural productivity reduces food supply, which increases food prices and cuts farm-related employment.",
            "explanationHi": "जब कृषि उत्पादन कम होता है, तो बाजार में खाद्य पदार्थों की उपलब्धता घट सकती है। इससे कीमतें बढ़ती हैं और कृषि से जुड़े रोजगार कम हो सकते हैं।"
        },
        {
            "id": 3,
            "question": "What contradiction does the passage highlight?",
            "questionHi": "यह passage किस विरोधाभास को उजागर करता है?",
            "options": [
                "Developed countries experience all environmental disasters.",
                "Countries contributing less to historical emissions can suffer greater climate consequences.",
                "Developing countries have more renewable energy resources.",
                "Climate change affects only agricultural communities."
            ],
            "optionsHi": [
                "सभी पर्यावरणीय आपदाएँ विकसित देशों में होती हैं।",
                "ऐतिहासिक उत्सर्जन में कम योगदान देने वाले देशों को भी जलवायु परिवर्तन के अधिक गंभीर परिणाम भुगतने पड़ सकते हैं।",
                "विकासशील देशों के पास अधिक नवीकरणीय ऊर्जा संसाधन हैं।",
                "जलवायु परिवर्तन केवल कृषि समुदायों को प्रभावित करता है।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "Countries that contributed relatively little to historical greenhouse gas emissions often experience disproportionately severe climate consequences.",
            "explanationHi": "Passage में बताया गया है कि कुछ देशों का ऐतिहासिक ग्रीनहाउस गैस उत्सर्जन में कम योगदान रहा है, फिर भी उन्हें जलवायु परिवर्तन का अधिक नुकसान उठाना पड़ता है। यही विरोधाभास है।"
        },
        {
            "id": 4,
            "question": "What does the phrase \"climate adaptation\" refer to in the passage?",
            "questionHi": "इस passage में \"Climate Adaptation\" का क्या अर्थ है?",
            "options": [
                "Ignoring environmental changes.",
                "Preventing all industrial development.",
                "Adjusting systems and practices to manage climate-related impacts.",
                "Increasing dependence on fossil fuels."
            ],
            "optionsHi": [
                "पर्यावरणीय बदलावों को नजरअंदाज करना।",
                "सभी औद्योगिक विकास को रोकना।",
                "जलवायु परिवर्तन के प्रभावों से निपटने के लिए व्यवस्थाओं और तरीकों में बदलाव करना।",
                "जीवाश्म ईंधन पर निर्भरता बढ़ाना।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Climate adaptation means adjusting social and technological systems and practices to cope with climate changes (e.g. water-saving irrigation).",
            "explanationHi": "Climate adaptation का अर्थ है जलवायु परिवर्तन के प्रभावों से निपटने के लिए अपने तरीकों और व्यवस्थाओं में बदलाव करना। उदाहरण: सूखा प्रभावित क्षेत्रों में पानी बचाने वाली सिंचाई तकनीक अपनाना।"
        },
        {
            "id": 5,
            "question": "Which approach does the author consider necessary for effective climate action?",
            "questionHi": "लेखक के अनुसार प्रभावी जलवायु कार्रवाई के लिए कौन-सा तरीका आवश्यक है?",
            "options": [
                "Environmental protection without economic considerations.",
                "Responsibility placed entirely on developing countries.",
                "International cooperation combined with economic fairness.",
                "Stopping all international trade."
            ],
            "optionsHi": [
                "आर्थिक परिस्थितियों पर विचार किए बिना पर्यावरण की रक्षा करना।",
                "पूरी जिम्मेदारी केवल विकासशील देशों पर डालना।",
                "अंतरराष्ट्रीय सहयोग के साथ आर्थिक निष्पक्षता बनाए रखना।",
                "सभी अंतरराष्ट्रीय व्यापार को रोक देना।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "A genuinely effective climate strategy must combine environmental responsibility with international cooperation and economic fairness.",
            "explanationHi": "जलवायु परिवर्तन से निपटने के लिए देशों को मिलकर काम करना चाहिए और आर्थिक रूप से कमजोर देशों को सहायता देनी चाहिए।"
        }
    ]
},
{
    "id": "ex10_decision_psychology",
    "number": 10,
    "level": "Task 10",
    "levelCode": "advanced",
    "title": "Task 10 – The Psychology of Decision-Making and Human Behaviour",
    "titleHi": "निर्णय लेने का मनोविज्ञान और मानव व्यवहार",
    "badge": "Task 10 • 5 MCQs · Psychology & Behaviour",
    "durationMinutes": 6,
    "durationSeconds": 360,
    "instruction": "Read the passage carefully and choose the correct answer.",
    "instructionHi": "गद्यांश को ध्यानपूर्वक पढ़ें और सही उत्तर चुनें।",
    "passage": "Human decision-making is often assumed to be a logical process in which individuals carefully evaluate available information before selecting the most appropriate option. However, psychological research suggests that human decisions are frequently influenced by unconscious biases, emotions, previous experiences, and social environments.\n\nOne common cognitive bias is confirmation bias, which occurs when individuals preferentially seek information that supports their existing beliefs while ignoring evidence that challenges them. This tendency can reinforce misconceptions and make people resistant to alternative viewpoints. Another phenomenon, known as the anchoring effect, occurs when individuals depend excessively on the first piece of information they receive while making subsequent judgements.\n\nThese psychological shortcuts are not necessarily signs of poor intelligence. In many situations, they help individuals make quick decisions without analysing every available detail. Nevertheless, they can produce inaccurate conclusions, particularly when decisions involve complex information or significant consequences.\n\nDeveloping critical thinking requires individuals to recognise their own assumptions, evaluate evidence objectively, and consider alternative explanations. It also involves understanding that confidence does not always indicate accuracy. A person may strongly believe something while having insufficient evidence to support that belief.\n\nTherefore, effective decision-making is not simply about acquiring more information. It requires the ability to question information, identify potential biases, and remain open to revising previously held opinions when new evidence becomes available.",
    "passageHi": "अक्सर यह माना जाता है कि मनुष्य निर्णय लेने के लिए एक तार्किक प्रक्रिया अपनाते हैं, जिसमें वे सबसे उपयुक्त विकल्प चुनने से पहले उपलब्ध जानकारी का सावधानीपूर्वक मूल्यांकन करते हैं। लेकिन मनोवैज्ञानिक शोध बताते हैं कि मनुष्यों के निर्णय अक्सर अचेतन पूर्वाग्रहों, भावनाओं, पिछले अनुभवों और सामाजिक वातावरण से प्रभावित होते हैं।\n\nएक सामान्य मानसिक पूर्वाग्रह को Confirmation Bias कहा जाता है। यह तब होता है जब व्यक्ति केवल ऐसी जानकारी खोजते हैं जो उनके पहले से बने विचारों का समर्थन करती है और उस जानकारी को नजरअंदाज कर देते हैं जो उनके विचारों को चुनौती देती है। यह आदत गलत धारणाओं को मजबूत कर सकती है और लोगों को दूसरे विचारों को स्वीकार करने से रोक सकती है। एक अन्य घटना को Anchoring Effect कहा जाता है। इसमें व्यक्ति आगे के निर्णय लेते समय शुरुआत में मिली जानकारी पर जरूरत से ज्यादा निर्भर हो जाते हैं।\n\nये मानसिक शॉर्टकट जरूरी नहीं कि कम बुद्धिमत्ता के संकेत हों। कई परिस्थितियों में ये लोगों को हर जानकारी का विश्लेषण किए बिना जल्दी निर्णय लेने में मदद करते हैं। फिर भी, ये गलत निष्कर्ष पैदा कर सकते हैं, विशेषकर तब जब निर्णय जटिल जानकारी या महत्वपूर्ण परिणामों से जुड़े हों।\n\nCritical Thinking विकसित करने के लिए लोगों को अपनी धारणाओं को पहचानना, प्रमाणों का निष्पक्ष मूल्यांकन करना और वैकल्पिक दृष्टिकोणों पर विचार करना जरूरी है। इसमें यह समझना भी शामिल है कि अत्यधिक आत्मविश्वास हमेशा सही होने का प्रमाण नहीं होता। कोई व्यक्ति किसी बात पर बहुत दृढ़ विश्वास रख सकता है, भले ही उसके पास उस विश्वास को साबित करने के लिए पर्याप्त प्रमाण न हों।\n\nइसलिए प्रभावी निर्णय लेना केवल अधिक जानकारी जुटाने तक सीमित नहीं है। इसके लिए जानकारी पर सवाल उठाने, संभावित पूर्वाग्रहों को पहचानने और नए प्रमाण सामने आने पर अपनी पुरानी राय को बदलने के लिए तैयार रहने की क्षमता आवश्यक है।",
    "questions": [
        {
            "id": 1,
            "question": "What is confirmation bias?",
            "questionHi": "Confirmation Bias क्या है?",
            "options": [
                "The ability to remember every piece of information.",
                "The tendency to prefer information that supports existing beliefs.",
                "The habit of changing opinions frequently.",
                "The ability to make decisions without emotions."
            ],
            "optionsHi": [
                "प्रत्येक जानकारी को याद रखने की क्षमता।",
                "ऐसी जानकारी को प्राथमिकता देना जो पहले से मौजूद विचारों का समर्थन करती हो।",
                "बार-बार अपने विचार बदलने की आदत।",
                "भावनाओं के बिना निर्णय लेने की क्षमता।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "Confirmation bias occurs when individuals preferentially seek information that supports their existing beliefs while ignoring contradictory evidence.",
            "explanationHi": "Confirmation Bias में व्यक्ति केवल ऐसी जानकारी स्वीकार करना पसंद करता है जो उसके पुराने विचारों को सही साबित करे। वह विरोधी जानकारी को नजरअंदाज करता है।"
        },
        {
            "id": 2,
            "question": "What happens during the anchoring effect?",
            "questionHi": "Anchoring Effect के दौरान क्या होता है?",
            "options": [
                "People ignore all available information.",
                "People rely excessively on the first information they receive.",
                "People always make scientifically accurate decisions.",
                "People avoid making decisions altogether."
            ],
            "optionsHi": [
                "लोग उपलब्ध सभी जानकारी को नजरअंदाज कर देते हैं।",
                "लोग शुरुआत में मिली जानकारी पर जरूरत से ज्यादा निर्भर हो जाते हैं।",
                "लोग हमेशा वैज्ञानिक रूप से सही निर्णय लेते हैं।",
                "लोग पूरी तरह निर्णय लेने से बचते हैं।"
            ],
            "correctIndex": 1,
            "correctLetter": "B",
            "explanation": "The anchoring effect occurs when individuals depend excessively on the first piece of information received when making judgements.",
            "explanationHi": "Anchoring Effect में व्यक्ति शुरुआत में मिली जानकारी से प्रभावित हो जाता है और बाद के निर्णय उसी जानकारी के आधार पर लेता है।"
        },
        {
            "id": 3,
            "question": "Why does the author suggest that psychological shortcuts are not necessarily signs of poor intelligence?",
            "questionHi": "लेखक क्यों कहता है कि मानसिक शॉर्टकट जरूरी नहीं कि कम बुद्धिमत्ता के संकेत हों?",
            "options": [
                "They always produce accurate results.",
                "They eliminate the need for critical thinking.",
                "They allow individuals to make quick decisions in everyday situations.",
                "They prevent people from experiencing emotions."
            ],
            "optionsHi": [
                "वे हमेशा सही परिणाम देते हैं।",
                "वे तार्किक सोच की आवश्यकता समाप्त कर देते हैं।",
                "वे लोगों को रोजमर्रा की परिस्थितियों में जल्दी निर्णय लेने में मदद करते हैं।",
                "वे लोगों को भावनाओं का अनुभव करने से रोकते हैं।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Psychological shortcuts help individuals make quick decisions in everyday situations without having to analyze every minute detail.",
            "explanationHi": "मानसिक शॉर्टकट लोगों को हर छोटी जानकारी का विश्लेषण किए बिना जल्दी निर्णय लेने में मदद करते हैं। इसलिए ये हमेशा कम बुद्धिमत्ता का संकेत नहीं होते।"
        },
        {
            "id": 4,
            "question": "Which statement best represents the author's view of confidence?",
            "questionHi": "आत्मविश्वास के बारे में लेखक का विचार कौन-सा कथन सबसे अच्छी तरह दर्शाता है?",
            "options": [
                "Confidence always guarantees correctness.",
                "Confident individuals never make mistakes.",
                "Confidence and accuracy are not necessarily the same.",
                "Confidence is more important than evidence."
            ],
            "optionsHi": [
                "आत्मविश्वास हमेशा सही होने की गारंटी देता है।",
                "आत्मविश्वासी लोग कभी गलती नहीं करते।",
                "आत्मविश्वास और सही होना जरूरी नहीं कि एक ही बात हों।",
                "आत्मविश्वास प्रमाणों से अधिक महत्वपूर्ण है।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Confidence does not automatically indicate factual accuracy; one can strongly hold a belief while having insufficient supporting evidence.",
            "explanationHi": "किसी व्यक्ति का आत्मविश्वास से बोलना यह साबित नहीं करता कि उसकी बात सही है। सही निर्णय के लिए पर्याप्त प्रमाण होना जरूरी है।"
        },
        {
            "id": 5,
            "question": "According to the passage, what is essential for effective decision-making?",
            "questionHi": "Passage के अनुसार प्रभावी निर्णय लेने के लिए क्या आवश्यक है?",
            "options": [
                "Accepting the first available explanation.",
                "Avoiding information that challenges personal beliefs.",
                "Questioning assumptions and evaluating evidence objectively.",
                "Depending entirely on previous experiences."
            ],
            "optionsHi": [
                "सबसे पहले उपलब्ध स्पष्टीकरण को स्वीकार करना।",
                "अपने विचारों को चुनौती देने वाली जानकारी से बचना।",
                "धारणाओं पर सवाल उठाना और प्रमाणों का निष्पक्ष मूल्यांकन करना।",
                "पूरी तरह पिछले अनुभवों पर निर्भर रहना।"
            ],
            "correctIndex": 2,
            "correctLetter": "C",
            "explanation": "Effective decision-making requires questioning assumptions, identifying biases, evaluating evidence objectively, and being willing to revise opinions.",
            "explanationHi": "सही निर्णय लेने के लिए अपनी धारणाओं पर सवाल उठाना, प्रमाणों की जाँच करना और नए तथ्यों के आधार पर अपने विचार बदलने के लिए तैयार रहना जरूरी है।"
        }
    ]
}
  ],
  "customLevel": {
    "id": "ex4_custom_speed",
    "number": 4,
    "level": "Custom Level",
    "title": "4. Custom Level – Paste & Measure Reading Speed",
    "badge": "Custom Passage • Live Stopwatch • WPM Speedometer",
    "instruction": "Paste any text or article in the box below. Click \"Start Reading\" to begin timing. When you finish reading, click \"Done Reading\" to instantly calculate your reading speed (Words Per Minute).",
    "defaultSampleText": "Reading is one of the most effective habits for expanding vocabulary, deepening comprehension, and developing sharp communication skills. When you read regularly, your brain processes complex grammatical patterns and acquires new words effortlessly from context. Fast readers do not read word-by-word; instead, they learn to fixate on phrase clusters, minimize silent vocalization, and keep their eyes moving smoothly across sentences. Testing your reading speed across various passages helps identify your optimal balance between reading velocity and accurate comprehension.",
    "benchmarks": [
      {
        "range": "< 100 WPM",
        "label": "Developing Reader",
        "desc": "Careful word-by-word pace. Practice reading phrases together."
      },
      {
        "range": "100–180 WPM",
        "label": "Conversational Reader",
        "desc": "Steady basic pace. Common for language learners building confidence."
      },
      {
        "range": "180–250 WPM",
        "label": "Fluent Reader",
        "desc": "Standard adult reading speed with strong comprehension."
      },
      {
        "range": "250–350 WPM",
        "label": "Fast Reader",
        "desc": "Quick processing with high efficiency and visual scanning."
      },
      {
        "range": "350+ WPM",
        "label": "Advanced Speed Reader",
        "desc": "Rapid information intake, skimming, and high-velocity reading."
      }
    ]
  }
};

export const ACTIVE_LISTENING_LAB_DATA: ActiveListeningLabData = {
  "header": {
    "folderId": "09_reading_and_listening_lab",
    "folderName": "09_Reading_And_Listening_Lab",
    "unitId": "09_active_listening",
    "unitName": "Active_Listening",
    "displayName": "Active Listening Studio",
    "badge": "Reading & Listening Lab • Essential Listening Comprehension",
    "learningObjectives": "Develop critical listening accuracy, extract specific details from natural spoken English, identify contextual information, and verify comprehension through targeted multiple-choice and cloze fill-in-the-blank assessments."
  },
  "video": {
    "id": "al_video_masterclass",
    "title": "Active Listening Masterclass Video",
    "filename": "Active Listening edit.mp4",
    "description": "Watch this comprehensive masterclass on active listening strategies: identifying core information, capturing spoken key details, focusing without notes, and summarising conversational narratives.",
    "primarySrc": "/videos/Active Listening edit.mp4",
    "secondarySrc": "/videos/active_listening_edit.mp4",
    "fallbackSrc": "/data/video/Active Listening edit.mp4"
  },
  "exercise1": {
    "id": "ex1_listen_choose",
    "title": "Exercise 1: Listen and Choose",
    "subtitle": "Listening for key information",
    "instruction": "Listen to the passage read aloud by your teacher or through an audio recording. Then answer the questions.",
    "passage": "Good morning! My name is Rohan. I usually wake up at six thirty and go for a walk. After breakfast, I take the bus to college. Today, I have an important English presentation at eleven o'clock. I feel a little nervous, but I have practised well.",
    "questions": [
      {
        "id": 1,
        "question": "What time does Rohan wake up?",
        "options": [
          "5:30 AM",
          "6:30 AM",
          "7:30 AM"
        ],
        "correctIndex": 1,
        "correctText": "6:30 AM",
        "explanation": "In the passage, Rohan explicitly mentions: \"I usually wake up at six thirty and go for a walk.\""
      },
      {
        "id": 2,
        "question": "How does he travel to college?",
        "options": [
          "By bus",
          "By train",
          "By bicycle"
        ],
        "correctIndex": 0,
        "correctText": "By bus",
        "explanation": "Rohan states: \"After breakfast, I take the bus to college.\""
      },
      {
        "id": 3,
        "question": "What does he have at 11 o'clock?",
        "options": [
          "A maths test",
          "An English presentation",
          "A sports event"
        ],
        "correctIndex": 1,
        "correctText": "An English presentation",
        "explanation": "Rohan notes: \"Today, I have an important English presentation at eleven o'clock.\""
      },
      {
        "id": 4,
        "question": "How does Rohan feel?",
        "options": [
          "Angry",
          "Bored",
          "A little nervous"
        ],
        "correctIndex": 2,
        "correctText": "A little nervous",
        "explanation": "Rohan shares his feelings: \"I feel a little nervous, but I have practised well.\""
      }
    ]
  },
  "exercise2": {
    "id": "ex2_fill_blanks",
    "title": "Exercise 2: Listen and Fill in the Blanks",
    "subtitle": "Listening for missing words",
    "instruction": "Listen to the following passage and fill in the missing words. Try not to read the passage first.",
    "narratorLabel": "Passage for the teacher or audio narrator",
    "passage": "Priya went to the market on Sunday. She bought apples, bananas, and a packet of biscuits. She met her friend Neha near the fruit shop. They decided to have lunch together at a small restaurant.",
    "questions": [
      {
        "id": 1,
        "promptPrefix": "Priya went to the market on ",
        "promptSuffix": ".",
        "acceptedAnswers": [
          "sunday"
        ],
        "displayAnswer": "Sunday",
        "explanation": "The narrator states: \"Priya went to the market on Sunday.\""
      },
      {
        "id": 2,
        "promptPrefix": "She bought apples, bananas, and a packet of ",
        "promptSuffix": ".",
        "acceptedAnswers": [
          "biscuits",
          "biscuit"
        ],
        "displayAnswer": "biscuits",
        "explanation": "The narrator mentions: \"She bought apples, bananas, and a packet of biscuits.\""
      },
      {
        "id": 3,
        "promptPrefix": "She met her friend ",
        "promptSuffix": ".",
        "acceptedAnswers": [
          "neha"
        ],
        "displayAnswer": "Neha",
        "explanation": "The passage says: \"She met her friend Neha near the fruit shop.\""
      },
      {
        "id": 4,
        "promptPrefix": "They decided to have ",
        "promptSuffix": " together.",
        "acceptedAnswers": [
          "lunch"
        ],
        "displayAnswer": "lunch",
        "explanation": "The passage concludes: \"They decided to have lunch together at a small restaurant.\""
      }
    ]
  },
  "exercise4": {
    "id": "ex4_listen_remember_retell",
    "title": "Exercise 4: Listen, Remember, and Retell",
    "subtitle": "Memory and summarising challenge",
    "instruction": "Listen carefully to the passage read by your teacher or an audio narrator. Do not take notes while listening. Then retell the main points in your own words.",
    "narratorLabel": "Listening passage (Transcript Hidden by Default)",
    "passage": "A college organised a cleanliness drive on Friday. Thirty students participated. They cleaned the campus garden, collected plastic waste, and planted ten trees. The event ended with a short speech about protecting the environment.\n\nThe college principal appreciated the students for their teamwork and dedication. The volunteers also encouraged other students to keep their classrooms clean and use dustbins properly. At the end of the event, everyone promised to reduce plastic use and take better care of the environment.",
    "activityTitle": "Activity 1: Retell the passage",
    "activityPrompt": "Retell the passage in 4–6 sentences using your own words.",
    "minSentences": 4,
    "maxSentences": 6,
    "recommendedWordsMin": 35,
    "recommendedWordsMax": 95,
    "keyPoints": [
      {
        "id": "kp1",
        "title": "Event & Day",
        "description": "Cleanliness drive organised by a college on Friday",
        "keywords": [
          "cleanliness",
          "drive",
          "college",
          "friday"
        ]
      },
      {
        "id": "kp2",
        "title": "Participants",
        "description": "Thirty students / volunteers participated",
        "keywords": [
          "thirty",
          "30",
          "student",
          "students",
          "volunteer",
          "volunteers",
          "participated",
          "participating"
        ]
      },
      {
        "id": "kp3",
        "title": "Actions Taken",
        "description": "Cleaned garden, picked plastic waste, planted ten trees",
        "keywords": [
          "garden",
          "clean",
          "cleaned",
          "plastic",
          "waste",
          "plant",
          "planted",
          "tree",
          "trees",
          "ten",
          "10"
        ]
      },
      {
        "id": "kp4",
        "title": "Principal & Speech",
        "description": "Principal appreciated teamwork & speech on environment protection",
        "keywords": [
          "principal",
          "speech",
          "protect",
          "protecting",
          "appreciated",
          "appreciation",
          "teamwork",
          "dedication"
        ]
      },
      {
        "id": "kp5",
        "title": "Classroom Care & Pledge",
        "description": "Advised dustbin use and promised to reduce plastic / care for nature",
        "keywords": [
          "dustbin",
          "dustbins",
          "classroom",
          "classrooms",
          "promise",
          "promised",
          "reduce",
          "environment",
          "care"
        ]
      }
    ],
    "sampleRetelling": "On Friday, a college organised a cleanliness drive with thirty student volunteers participating. The team cleaned the campus garden, collected plastic waste, and planted ten new trees. Afterwards, the event concluded with an environmental speech, and the principal praised the students for their dedicated teamwork. The volunteers also urged their classmates to keep classrooms neat and always use dustbins. Finally, all the students made a promise to reduce plastic usage and protect the environment."
  }
};
