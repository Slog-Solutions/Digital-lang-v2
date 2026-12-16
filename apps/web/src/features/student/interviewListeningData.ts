export interface InterviewTypeItem {
  id: number;
  typeEnglish: string;
  typeHindi: string;
  explanationHindi: string;
}

export interface CommonInterviewQuestion {
  id: number;
  questionNumber: number;
  questionEnglish: string;
  questionHindi: string;
  answerEnglish: string;
  answerHindi: string;
  audioKey: string;
  category: 'intro' | 'strengths' | 'goals' | 'teamwork' | 'behavioral' | 'closing';
}

export interface InterviewConversationTurn {
  id: string;
  speaker: 'Interviewer' | 'Candidate';
  englishText: string;
  hindiText: string;
  audioKey: string;
}

export interface MockInterviewPrompt {
  id: number;
  instructorQuestion: string;
  instructorQuestionHindi: string;
  idealAnswerPoints: string[];
  audioKey: string;
}

export const INTERVIEW_LISTENING_DATA = {
  unitId: 'b1_u04_interviews_listening',
  title: 'Interview Skills and Listening',
  hindiTitle: 'इंटरव्यू कौशल और श्रवण क्षमता',
  level: 'Level B1 Intermediate',
  subtitle: 'Master professional interview self-introductions, 15 core Q&As, job dialogue comprehension, and live mock interview practice.',

  video: {
    title: 'Interview Skills Masterclass',
    description: 'Learn how to present yourself professionally, tackle common questions with structured answers, and communicate with confidence in corporate interviews.',
    filename: 'Interview Skills final.mp4',
    primarySrc: '/videos/Interview Skills final.mp4',
    secondarySrc: '/videos/interview_skills.mp4',
    fallbackSrc: '/videos/level_b1_interviews.mp4',
  },

  section1Definition: {
    headingEnglish: '1. What is an Interview?',
    headingHindi: 'Interview क्या होता है?',
    english: 'An interview is a conversation between two or more people. Usually, one person asks questions, and another person answers them. An interview is commonly used when someone applies for a job, admission to a college, or another opportunity.',
    hindi: 'Interview दो या दो से अधिक लोगों के बीच होने वाली बातचीत है। इसमें आमतौर पर एक व्यक्ति सवाल पूछता है और दूसरा व्यक्ति उनका जवाब देता है। इंटरव्यू का उपयोग नौकरी पाने, कॉलेज में प्रवेश लेने या किसी अन्य अवसर के लिए किया जाता है।',
    example: {
      interviewerEnglish: 'What is your name?',
      interviewerHindi: 'आपका नाम क्या है?',
      candidateEnglish: 'My name is Rahul.',
      candidateHindi: 'मेरा नाम राहुल है।',
    },
  },

  section2Types: [
    {
      id: 1,
      typeEnglish: 'Job Interview',
      typeHindi: 'नौकरी का इंटरव्यू',
      explanationHindi: 'नौकरी पाने के लिए',
    },
    {
      id: 2,
      typeEnglish: 'College Interview',
      typeHindi: 'कॉलेज इंटरव्यू',
      explanationHindi: 'कॉलेज में प्रवेश के लिए',
    },
    {
      id: 3,
      typeEnglish: 'HR Interview',
      typeHindi: 'एचआर इंटरव्यू',
      explanationHindi: 'आपकी सोच, व्यवहार और व्यक्तित्व जानने के लिए',
    },
    {
      id: 4,
      typeEnglish: 'Technical Interview',
      typeHindi: 'तकनीकी इंटरव्यू',
      explanationHindi: 'आपके तकनीकी ज्ञान को जाँचने के लिए',
    },
    {
      id: 5,
      typeEnglish: 'Telephonic Interview',
      typeHindi: 'फोन पर इंटरव्यू',
      explanationHindi: 'फोन कॉल के माध्यम से',
    },
    {
      id: 6,
      typeEnglish: 'Video Interview',
      typeHindi: 'वीडियो इंटरव्यू',
      explanationHindi: 'वीडियो कॉल के माध्यम से',
    },
  ] as InterviewTypeItem[],

  section3SelfIntro: {
    headingEnglish: '3. How to Introduce Yourself in an Interview?',
    headingHindi: 'इंटरव्यू में अपना परिचय कैसे दें?',
    contextEnglish: 'Self-introduction is usually the first question in an interview.',
    contextHindi: 'इंटरव्यू में अक्सर सबसे पहला सवाल होता है – Tell me about yourself.',
    exampleEnglish: 'Good morning, sir/madam.\nMy name is Rahul. I am from India. I have completed my post-graduation in MCA. I have knowledge of programming and computer applications. I am a hardworking and quick learner. I enjoy learning new technologies and improving my skills. My goal is to build a successful career and contribute to the growth of the organization.\nThank you for giving me this opportunity.',
    exampleHindi: 'सुप्रभात सर/मैम।\nमेरा नाम राहुल है। मैं भारत से हूँ। मैंने MCA में अपनी पोस्ट-ग्रेजुएशन पूरी की है। मुझे प्रोग्रामिंग और कंप्यूटर एप्लिकेशन का ज्ञान है। मैं मेहनती हूँ और जल्दी सीखता हूँ। मुझे नई तकनीकें सीखना और अपने कौशल को बेहतर बनाना पसंद है। मेरा लक्ष्य एक सफल करियर बनाना और संस्था की प्रगति में योगदान देना है।\nमुझे यह अवसर देने के लिए धन्यवाद।',
    audioKey: 'self_intro_model',
  },

  section4CommonQuestions: [
    {
      id: 1,
      questionNumber: 1,
      questionEnglish: 'Tell me about yourself.',
      questionHindi: 'अपना परिचय दीजिए।',
      answerEnglish: 'My name is Rahul. I am a graduate. I am hardworking and interested in learning new things.',
      answerHindi: 'मेरा नाम राहुल है। मैंने स्नातक की पढ़ाई पूरी की है। मैं मेहनती हूँ और नई चीजें सीखने में रुचि रखता हूँ।',
      audioKey: 'q_tell_me_about_yourself',
      category: 'intro',
    },
    {
      id: 2,
      questionNumber: 2,
      questionEnglish: 'What are your strengths?',
      questionHindi: 'आपकी खूबियाँ क्या हैं?',
      answerEnglish: 'My strengths are hard work, teamwork, positive thinking, and quick learning.',
      answerHindi: 'मेरी खूबियाँ मेहनत करना, टीम के साथ काम करना, सकारात्मक सोच और जल्दी सीखना हैं।',
      audioKey: 'q_strengths',
      category: 'strengths',
    },
    {
      id: 3,
      questionNumber: 3,
      questionEnglish: 'What are your weaknesses?',
      questionHindi: 'आपकी कमियाँ क्या हैं?',
      answerEnglish: 'Sometimes, I feel nervous while speaking in front of many people. However, I am working to improve my confidence.',
      answerHindi: 'कभी-कभी बहुत सारे लोगों के सामने बोलते समय मैं घबरा जाता हूँ। हालाँकि, मैं अपना आत्मविश्वास बढ़ाने के लिए प्रयास कर रहा हूँ।',
      audioKey: 'q_weaknesses',
      category: 'strengths',
    },
    {
      id: 4,
      questionNumber: 4,
      questionEnglish: 'Why should we hire you?',
      questionHindi: 'हम आपको नौकरी क्यों दें?',
      answerEnglish: 'I am hardworking, responsible, and willing to learn. I will give my best to this organization.',
      answerHindi: 'मैं मेहनती और जिम्मेदार हूँ तथा नई चीजें सीखने के लिए तैयार हूँ। मैं इस संस्था में अपना सर्वश्रेष्ठ योगदान दूँगा।',
      audioKey: 'q_why_hire_you',
      category: 'behavioral',
    },
    {
      id: 5,
      questionNumber: 5,
      questionEnglish: 'Why do you want this job?',
      questionHindi: 'आप यह नौकरी क्यों चाहते हैं?',
      answerEnglish: 'I want this job because it will help me improve my skills and gain professional experience.',
      answerHindi: 'मैं यह नौकरी इसलिए चाहता हूँ क्योंकि इससे मुझे अपने कौशल को बेहतर बनाने और काम का अनुभव प्राप्त करने में मदद मिलेगी।',
      audioKey: 'q_why_want_job',
      category: 'goals',
    },
    {
      id: 6,
      questionNumber: 6,
      questionEnglish: 'What are your career goals?',
      questionHindi: 'आपके करियर के लक्ष्य क्या हैं?',
      answerEnglish: 'My goal is to develop my skills, gain experience, and become successful in my career.',
      answerHindi: 'मेरा लक्ष्य अपने कौशल को विकसित करना, अनुभव प्राप्त करना और अपने करियर में सफल होना है।',
      audioKey: 'q_career_goals',
      category: 'goals',
    },
    {
      id: 7,
      questionNumber: 7,
      questionEnglish: 'Are you comfortable working in a team?',
      questionHindi: 'क्या आप टीम में काम करने में सहज हैं?',
      answerEnglish: 'Yes, I enjoy working in a team because we can share ideas and learn from each other.',
      answerHindi: 'हाँ, मुझे टीम में काम करना पसंद है क्योंकि हम अपने विचार साझा कर सकते हैं और एक-दूसरे से सीख सकते हैं।',
      audioKey: 'q_team_work',
      category: 'teamwork',
    },
    {
      id: 8,
      questionNumber: 8,
      questionEnglish: 'How do you handle pressure?',
      questionHindi: 'आप दबाव में कैसे काम करते हैं?',
      answerEnglish: 'I stay calm, understand the problem, and complete my work step by step.',
      answerHindi: 'मैं शांत रहता हूँ, समस्या को समझता हूँ और अपना काम धीरे-धीरे पूरा करता हूँ।',
      audioKey: 'q_handle_pressure',
      category: 'behavioral',
    },
    {
      id: 9,
      questionNumber: 9,
      questionEnglish: 'What do you know about our company?',
      questionHindi: 'आप हमारी कंपनी के बारे में क्या जानते हैं?',
      answerEnglish: 'I know that your company works in its industry and provides services to customers. I would like to learn more and become a part of your organization.',
      answerHindi: 'मुझे पता है कि आपकी कंपनी अपने क्षेत्र में काम करती है और ग्राहकों को सेवाएँ प्रदान करती है। मैं इसके बारे में और जानना चाहता हूँ और आपकी संस्था का हिस्सा बनना चाहता हूँ।',
      audioKey: 'q_about_company',
      category: 'behavioral',
    },
    {
      id: 10,
      questionNumber: 10,
      questionEnglish: 'Are you a team player or an individual worker?',
      questionHindi: 'आप टीम में काम करना पसंद करते हैं या अकेले?',
      answerEnglish: 'I am comfortable with both. I can work independently as well as with a team.',
      answerHindi: 'मैं दोनों तरीकों से काम करने में सहज हूँ। मैं अकेले भी और टीम के साथ भी काम कर सकता हूँ।',
      audioKey: 'q_team_player',
      category: 'teamwork',
    },
    {
      id: 11,
      questionNumber: 11,
      questionEnglish: 'Where do you see yourself in five years?',
      questionHindi: 'आप खुद को पाँच साल बाद कहाँ देखते हैं?',
      answerEnglish: 'I see myself in a responsible position with good professional knowledge and experience.',
      answerHindi: 'मैं खुद को पाँच साल बाद अच्छे पेशेवर ज्ञान और अनुभव के साथ एक जिम्मेदार पद पर देखता हूँ।',
      audioKey: 'q_five_years',
      category: 'goals',
    },
    {
      id: 12,
      questionNumber: 12,
      questionEnglish: 'What motivates you?',
      questionHindi: 'आपको किस चीज से प्रेरणा मिलती है?',
      answerEnglish: 'Learning new things, achieving goals, and improving myself motivate me.',
      answerHindi: 'नई चीजें सीखना, लक्ष्य प्राप्त करना और खुद को बेहतर बनाना मुझे प्रेरित करता है।',
      audioKey: 'q_what_motivates',
      category: 'behavioral',
    },
    {
      id: 13,
      questionNumber: 13,
      questionEnglish: 'Are you willing to learn new skills?',
      questionHindi: 'क्या आप नए कौशल सीखने के लिए तैयार हैं?',
      answerEnglish: 'Yes, I am always ready to learn new skills and improve my knowledge.',
      answerHindi: 'हाँ, मैं हमेशा नए कौशल सीखने और अपना ज्ञान बढ़ाने के लिए तैयार हूँ।',
      audioKey: 'q_learn_skills',
      category: 'behavioral',
    },
    {
      id: 14,
      questionNumber: 14,
      questionEnglish: 'Do you have any questions for us?',
      questionHindi: 'क्या आपका हमारे लिए कोई सवाल है?',
      answerEnglish: 'Yes, I would like to know about the training process and growth opportunities in this organization.',
      answerHindi: 'हाँ, मैं इस संस्था में ट्रेनिंग प्रक्रिया और आगे बढ़ने के अवसरों के बारे में जानना चाहूँगा।',
      audioKey: 'q_questions_for_us',
      category: 'closing',
    },
    {
      id: 15,
      questionNumber: 15,
      questionEnglish: 'Why should we select you over other candidates?',
      questionHindi: 'हम दूसरे उम्मीदवारों की जगह आपको क्यों चुनें?',
      answerEnglish: 'I am dedicated, adaptable, and eager to learn. I will work sincerely and try to contribute positively to the organization.',
      answerHindi: 'मैं समर्पित हूँ, परिस्थितियों के अनुसार खुद को ढाल सकता हूँ और सीखने के लिए उत्सुक हूँ। मैं ईमानदारी से काम करूँगा और संस्था में सकारात्मक योगदान देने का प्रयास करूँगा।',
      audioKey: 'q_why_select_you',
      category: 'closing',
    },
  ] as CommonInterviewQuestion[],

  section5ConversationExample: [
    {
      id: 'c_1',
      speaker: 'Interviewer',
      englishText: 'Good morning. Please have a seat.',
      hindiText: 'सुप्रभात। कृपया बैठ जाइए।',
      audioKey: 'conv_1',
    },
    {
      id: 'c_2',
      speaker: 'Candidate',
      englishText: 'Good morning, sir. Thank you.',
      hindiText: 'सुप्रभात सर। धन्यवाद।',
      audioKey: 'conv_2',
    },
    {
      id: 'c_3',
      speaker: 'Interviewer',
      englishText: 'Tell me about yourself.',
      hindiText: 'अपने बारे में बताइए।',
      audioKey: 'conv_3',
    },
    {
      id: 'c_4',
      speaker: 'Candidate',
      englishText: 'My name is Rahul. I have completed my MCA. I am interested in technology and software development.',
      hindiText: 'मेरा नाम राहुल है। मैंने MCA पूरा किया है। मुझे तकनीक और सॉफ्टवेयर डेवलपमेंट में रुचि है।',
      audioKey: 'conv_4',
    },
    {
      id: 'c_5',
      speaker: 'Interviewer',
      englishText: 'What are your strengths?',
      hindiText: 'आपकी खूबियाँ क्या हैं?',
      audioKey: 'conv_5',
    },
    {
      id: 'c_6',
      speaker: 'Candidate',
      englishText: 'I am hardworking, flexible, and a quick learner.',
      hindiText: 'मैं मेहनती हूँ, परिस्थितियों के अनुसार खुद को ढाल सकता हूँ और जल्दी सीखता हूँ।',
      audioKey: 'conv_6',
    },
    {
      id: 'c_7',
      speaker: 'Interviewer',
      englishText: 'Do you have any work experience?',
      hindiText: 'क्या आपके पास काम का कोई अनुभव है?',
      audioKey: 'conv_7',
    },
    {
      id: 'c_8',
      speaker: 'Candidate',
      englishText: 'I am a fresher, but I have worked on academic projects and I am eager to gain professional experience.',
      hindiText: 'मैं फ्रेशर हूँ, लेकिन मैंने अकादमिक प्रोजेक्ट्स पर काम किया है और पेशेवर अनुभव प्राप्त करने के लिए उत्सुक हूँ।',
      audioKey: 'conv_8',
    },
    {
      id: 'c_9',
      speaker: 'Interviewer',
      englishText: 'Why do you want to join our company?',
      hindiText: 'आप हमारी कंपनी में क्यों शामिल होना चाहते हैं?',
      audioKey: 'conv_9',
    },
    {
      id: 'c_10',
      speaker: 'Candidate',
      englishText: 'I believe this company will give me an opportunity to learn, improve my skills, and grow professionally.',
      hindiText: 'मेरा मानना है कि यह कंपनी मुझे सीखने, अपने कौशल को बेहतर बनाने और पेशेवर रूप से आगे बढ़ने का अवसर देगी।',
      audioKey: 'conv_10',
    },
    {
      id: 'c_11',
      speaker: 'Interviewer',
      englishText: 'Thank you for your time.',
      hindiText: 'आपके समय के लिए धन्यवाद।',
      audioKey: 'conv_11',
    },
    {
      id: 'c_12',
      speaker: 'Candidate',
      englishText: 'Thank you for this opportunity, sir.',
      hindiText: 'इस अवसर के लिए धन्यवाद सर।',
      audioKey: 'conv_12',
    },
  ] as InterviewConversationTurn[],

  section6InstructorInterview: [
    {
      id: 1,
      instructorQuestion: 'Tell me about yourself and your educational background.',
      instructorQuestionHindi: 'कृपया अपने बारे में और अपनी शैक्षिक पृष्ठभूमि के बारे में बताइए।',
      idealAnswerPoints: [
        'Greet politely (Good morning/afternoon)',
        'State your name and location',
        'Mention qualifications and key technical or academic interests',
        'State your enthusiasm for professional growth',
      ],
      audioKey: 'inst_q1',
    },
    {
      id: 2,
      instructorQuestion: 'What are your key strengths, and give an example of where you demonstrated them?',
      instructorQuestionHindi: 'आपकी मुख्य खूबियाँ क्या हैं, और किसी एक खूबी का उदाहरण दीजिए?',
      idealAnswerPoints: [
        'Mention 2–3 positive qualities (hardworking, team-player, quick learner)',
        'Provide a concrete academic or project context',
      ],
      audioKey: 'inst_q2',
    },
    {
      id: 3,
      instructorQuestion: 'Why do you want to join our organization, and why should we select you?',
      instructorQuestionHindi: 'आप हमारी संस्था से क्यों जुड़ना चाहते हैं, और हम आपको क्यों चुनें?',
      idealAnswerPoints: [
        'Demonstrate awareness of the organization',
        'Express eagerness to contribute and grow',
        'Highlight dedication, adaptability, and sincerity',
      ],
      audioKey: 'inst_q3',
    },
    {
      id: 4,
      instructorQuestion: 'How do you handle challenging situations or deadlines?',
      instructorQuestionHindi: 'आप कठिन परिस्थितियों या काम के दबाव को कैसे संभालते हैं?',
      idealAnswerPoints: [
        'Staying calm and composed',
        'Breaking problems down into manageable steps',
        'Effective time management and asking for help when needed',
      ],
      audioKey: 'inst_q4',
    },
    {
      id: 5,
      instructorQuestion: 'Where do you see yourself in five years, and do you have any questions for me?',
      instructorQuestionHindi: 'आप खुद को पाँच साल बाद कहाँ देखते हैं, और क्या आपका मेरे लिए कोई सवाल है?',
      idealAnswerPoints: [
        'Responsible role with advanced skills and contributions',
        'Ask an insightful question about learning and training opportunities',
        'Conclude with polite gratitude',
      ],
      audioKey: 'inst_q5',
    },
  ] as MockInterviewPrompt[],
};

