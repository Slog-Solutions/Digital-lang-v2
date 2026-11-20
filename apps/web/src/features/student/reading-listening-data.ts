/**
 * READING & LISTENING LAB DATA
 * Extracted directly from PostgreSQL database (learning_modules_data)
 */

export interface SpeedReadingQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  correctLetter?: string;
  explanation: string;
}

export interface SpeedReadingExercise {
  id: string;
  number: number;
  level: string;
  levelCode: 'easy' | 'medium' | 'advanced';
  title: string;
  badge: string;
  durationMinutes: number;
  durationSeconds: number;
  instruction: string;
  passage: string;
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
  "subtitle": "Timed Reading Comprehension Studio • 7 Reading Assessment Tasks",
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
