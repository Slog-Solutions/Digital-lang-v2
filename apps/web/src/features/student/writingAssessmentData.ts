// Writing Assessment Tasks Data (Grammar & Test Bank - 10 Structured Writing Tasks)

export interface WritingAssessmentTask {
  id: number;
  taskNumber: number;
  title: string;
  hindiTitle: string;
  category: string;
  instructions: string;
  instructionsHindi: string;
  recommendedWords: string;
  topics?: {
    id: string;
    title: string;
    hindiTitle: string;
    promptText: string;
    guidelines?: string[];
    modelAnswer: string;
  }[];
  wordsList?: {
    word: string;
    hindiMeaning: string;
    example: string;
    modelSentence: string;
  }[];
  pictures?: {
    id: string;
    title: string;
    url: string;
    descriptionPrompt: string;
    checkpoints: string[];
    modelDescription: string;
  }[];
  dialogueSituations?: {
    id: string;
    title: string;
    hindiTitle: string;
    speakers: [string, string];
    context: string;
    modelDialogue: { speaker: string; text: string }[];
  }[];
  storyBeginnings?: {
    id: string;
    prompt: string;
    suggestedTitle: string;
    modelStory: string;
  }[];
  professionalTask?: {
    taskA: {
      title: string;
      position: string;
      requiredSections: string[];
      modelResume: {
        personalDetails: string;
        careerObjective: string;
        education: string;
        technicalSkills: string[];
        projects: string;
        certifications: string[];
        strengths: string[];
      };
    };
    taskB: {
      title: string;
      subject: string;
      recipient: string;
      modelEmail: string;
    };
  };
}

export const WRITING_ASSESSMENT_TASKS: WritingAssessmentTask[] = [
  // ── TASK 1: SENTENCE FORMATION (BASIC) ──
  {
    id: 1,
    taskNumber: 1,
    title: 'Sentence Formation (Basic)',
    hindiTitle: 'वाक्य निर्माण (मूलभूत स्तर)',
    category: 'Sentence Building & Vocabulary',
    instructions:
      'Make meaningful, grammatically correct sentences using the five words below. Follow proper punctuation (capital letters and full stops).',
    instructionsHindi:
      'नीचे दिए गए 5 शब्दों का प्रयोग करके अर्थपूर्ण और व्याकरण की दृष्टि से सही वाक्य बनाएं। सही विराम चिह्नों (कैपिटल लेटर और फुल स्टॉप) का ध्यान रखें।',
    recommendedWords: '5 Sentences (1 per word)',
    wordsList: [
      {
        word: 'School',
        hindiMeaning: 'विद्यालय / स्कूल',
        example: 'Our school has a large playground.',
        modelSentence: 'Our school provides quality education and sports facilities for all students.',
      },
      {
        word: 'Beautiful',
        hindiMeaning: 'सुंदर / मनमोहक',
        example: 'The garden has beautiful red flowers.',
        modelSentence: 'The mountain valley looked beautiful in the golden rays of the sunrise.',
      },
      {
        word: 'Friendship',
        hindiMeaning: 'मित्रता / दोस्ती',
        example: 'True friendship is based on trust.',
        modelSentence: 'Friendship is a priceless bond built on mutual respect, trust, and shared joy.',
      },
      {
        word: 'Education',
        hindiMeaning: 'शिक्षा',
        example: 'Education is important for everyone.',
        modelSentence: 'Education empowers individuals to think critically and build a bright future.',
      },
      {
        word: 'Environment',
        hindiMeaning: 'पर्यावरण / वातावरण',
        example: 'We must protect our environment.',
        modelSentence: 'We must plant more trees and reduce plastic waste to protect our environment.',
      },
    ],
  },

  // ── TASK 2: PARAGRAPH WRITING ──
  {
    id: 2,
    taskNumber: 2,
    title: 'Paragraph Writing',
    hindiTitle: 'अनुच्छेद लेखन',
    category: 'Structured Composition',
    instructions:
      'Write a cohesive paragraph of 100–120 words on any ONE topic below. Ensure proper topic sentences, supporting ideas, and a concluding sentence.',
    instructionsHindi:
      'नीचे दिए गए किसी भी एक विषय पर 100-120 शब्दों का एक सुसंगत अनुच्छेद लिखें। शुरुआत, मुख्य विचार और समापन का ध्यान रखें।',
    recommendedWords: '100–120 words',
    topics: [
      {
        id: 'p_daily_routine',
        title: 'My Daily Routine',
        hindiTitle: 'मेरी दैनिक दिनचर्या',
        promptText:
          'Describe how you organize your typical day from morning to night, including study, meals, and leisure.',
        modelAnswer:
          'A well-disciplined daily routine helps me remain energetic and productive throughout the day. I wake up early at 6:00 AM, drink a glass of warm water, and go for a brisk thirty-minute walk. After returning, I freshen up and take a nutritious breakfast before heading to college. My classes run until the afternoon, where I focus attentively on academic lectures. In the evening, I spend an hour exercising and enjoying time with my family. I dedicate two hours every night to revising my college subjects and reading informative books. After a light dinner, I plan the next day’s schedule and go to sleep peacefully by 10:30 PM.',
      },
      {
        id: 'p_best_friend',
        title: 'My Best Friend',
        hindiTitle: 'मेरा सबसे अच्छा दोस्त',
        promptText:
          'Write about your closest companion, their personality traits, shared memories, and why their friendship is special.',
        modelAnswer:
          "My best friend's name is Rohan, and we have known each other since early childhood. Rohan is a polite, hardworking, and deeply trustworthy person who always encourages me during challenging times. We study together, share our dreams, and enjoy playing cricket every weekend. What makes our friendship extraordinary is his readiness to help others without expecting anything in return. Whenever I face academic difficulties or personal worries, Rohan offers patient guidance and sensible advice. Having such a supportive friend makes life joyful and inspires me to become a kinder human being every single day.",
      },
      {
        id: 'p_importance_education',
        title: 'Importance of Education',
        hindiTitle: 'शिक्षा का महत्व',
        promptText:
          'Explain why education is the cornerstone of personal growth, moral values, and nation-building.',
        modelAnswer:
          'Education is the most powerful instrument for transforming individual lives and advancing society as a whole. It broadens our thinking, dispels ignorance, and equips us with essential analytical skills to solve real-world problems. Beyond securing lucrative career opportunities, true education instills ethical values, empathy, and social responsibility. An educated populace makes informed decisions, respects diverse viewpoints, and actively contributes to national economic progress. By encouraging innovation and equality, quality education breaks the cycle of poverty and empowers future generations to lead dignified and meaningful lives.',
      },
      {
        id: 'p_favourite_teacher',
        title: 'My Favourite Teacher',
        hindiTitle: 'मेरे प्रिय शिक्षक',
        promptText:
          'Describe the educator who has inspired you the most, highlighting their teaching method, kindness, and influence.',
        modelAnswer:
          'My favourite teacher is Mr. Sharma, who teaches us English and Communication Skills. He has a remarkable teaching style that makes even complex grammar concepts simple and fascinating. Instead of relying solely on textbooks, he organizes interactive discussions, pronunciation drills, and practical vocabulary games. Mr. Sharma is extremely patient with struggling learners and treats every student with equal warmth and respect. His cheerful smile and motivational words inspire us to overcome our fear of public speaking. He has not only improved my English proficiency but also taught me the value of discipline and humility.',
      },
      {
        id: 'p_benefits_tech',
        title: 'Benefits of Technology',
        hindiTitle: 'तकनीक के लाभ',
        promptText:
          'Highlight how modern technology has enhanced communication, education, healthcare, and daily convenience.',
        modelAnswer:
          'Technology has revolutionized every sphere of human existence, making life significantly faster, safer, and more interconnected. The internet allows students to access world-class knowledge, digital libraries, and video masterclasses instantly from anywhere. High-speed communication tools enable families and colleagues across continents to collaborate effortlessly. In healthcare, cutting-edge medical devices and telemedicine have saved millions of lives through accurate diagnostics and remote consultations. Automation and digital banking have eliminated time-consuming queues in daily life. When used responsibly, modern technology is an invaluable boon that accelerates progress and enhances human potential.',
      },
    ],
  },

  // ── TASK 3: PICTURE-BASED WRITING ──
  {
    id: 3,
    taskNumber: 3,
    title: 'Picture-Based Writing',
    hindiTitle: 'चित्र-आधारित वर्णन लेखन',
    category: 'Observational & Descriptive Writing',
    instructions:
      'Observe the given scene carefully and write 8–10 complete sentences describing it. Address the key prompts: What can you see? How many people? What are they doing? Where is the activity? What is in the background?',
    instructionsHindi:
      'दिए गए चित्र को ध्यानपूर्वक देखें और उसका वर्णन करते हुए 8-10 पूर्ण वाक्य लिखें। इसमें क्या दिख रहा है, कितने लोग हैं, वे क्या कर रहे हैं, स्थान और पृष्ठभूमि का उल्लेख करें।',
    recommendedWords: '8–10 descriptive sentences',
    pictures: [
      {
        id: 'pic_soccer_kids',
        title: 'Children Playing Soccer in the Field',
        url: 'https://images.openai.com/static-rsc-4/MSfqwUGL5XdBj2Iz8oQzPdL6qou1kxSiqqv_N__I8XIsiMMVf2j5mq1jLL0Fs-T7kNlLOxnuxysCdOwDT9JJAcjc508HnpXLGpKQEPaY7fWA4_X_t_6WWyeZcEkGZjxMVvdAFJ2ZKfz0T3jf9LKvkeB6g1ZAEXB7Y8r06Q2T5MU?purpose=inline',
        descriptionPrompt:
          'Describe the soccer field scene: children playing sports, vibrant teamwork, outdoor weather, and surrounding greenery.',
        checkpoints: [
          'What can you see? (क्या दिखाई दे रहा है?)',
          'How many people are there? (कितने लोग/बच्चे हैं?)',
          'What are they doing? (वे क्या कर रहे हैं?)',
          'Where is the activity taking place? (गतिविधि कहाँ हो रही है?)',
          'What is happening in the background? (पृष्ठभूमि में क्या है?)',
        ],
        modelDescription:
          '1. The picture depicts a vibrant outdoor soccer field filled with enthusiastic young children playing football.\n2. There are several energetic boys and girls wearing colorful sports jerseys and running shoes.\n3. Two key players in the center are actively competing for possession of the black-and-white soccer ball.\n4. A young boy is skillfully dribbling the ball forward while his teammates signal for a pass.\n5. The activity is taking place on a lush green sports ground under a bright, sunny afternoon sky.\n6. In the middle ground, another group of friends can be seen cheering and encouraging their teammates from the sidelines.\n7. The background features tall shade trees, a wooden spectator bench, and an open blue sky.\n8. The joyful expressions on their faces demonstrate great teamwork, mutual friendship, and active physical fitness.\n9. Overall, the scene beautifully captures the vitality, health, and camaraderie of youth sports.',
      },
      {
        id: 'pic_education_gifted',
        title: 'Modern Collaborative Classroom Learning',
        url: 'https://images.openai.com/static-rsc-4/7ZSbaSiS_1qIu2eoUj3U8VTQ9NR0IFOBqWPZgYnG46gQGvp5gHzoXXW6VeEEAtiB4S5bVOnbg12x1nr_kDd84pts53e0QiZyJpYgUuSXCs0bXufI8JIN1398Xa2knMDVD_jHToqZyRzbTo8h8V9SoB-1Kz2kZI212VWouO1GwZY?purpose=inline',
        descriptionPrompt:
          'Describe the classroom learning environment, students collaborating with modern study tools, books, and interactive instruction.',
        checkpoints: [
          'What can you see? (क्या दिखाई दे रहा है?)',
          'How many people are there? (कितने छात्र/अध्यापक हैं?)',
          'What are they doing? (वे किस विषय पर काम कर रहे हैं?)',
          'Where is the activity taking place? (यह कक्षा कहाँ है?)',
          'What is happening in the background? (बैकग्राउंड में क्या है?)',
        ],
        modelDescription:
          '1. This image illustrates a well-lit, contemporary academic classroom designed for interactive student collaboration.\n2. A group of curious young learners is seated closely around a round study table.\n3. The students are working together on an analytical science project using colorful charts and digital tablets.\n4. One student is pointing enthusiastically at a diagram while explaining an idea to her peers.\n5. The teacher is standing nearby with an encouraging smile, providing gentle guidance and feedback.\n6. On the study desk, there are open notebooks, sharpened pencils, water bottles, and educational flashcards.\n7. In the background, large glass windows reveal pleasant daylight, alongside a chalkboard displaying math formulas.\n8. The atmosphere appears focused, creative, and supportive of intellectual curiosity.\n9. This picture highlights how cooperative learning fosters critical thinking and academic excellence.',
      },
    ],
  },

  // ── TASK 4: LETTER WRITING ──
  {
    id: 4,
    taskNumber: 4,
    title: 'Letter Writing',
    hindiTitle: 'पत्र लेखन (औपचारिक व अनौपचारिक)',
    category: 'Epistolary & Formal Correspondence',
    instructions:
      'Write a letter on any ONE topic below. Observe standard letter conventions: sender address, date, salutation, coherent body paragraphs, and complimentary close.',
    instructionsHindi:
      'नीचे दिए गए किसी भी एक विषय पर पत्र लिखें। पत्र के सभी अंगों (पता, दिनांक, संबोधन, मुख्य भाग और समापन) का सही प्रारूप बनाए रखें।',
    recommendedWords: '120–150 words',
    topics: [
      {
        id: 'let_birthday_invitation',
        title: 'Letter to Friend Inviting to Birthday Party',
        hindiTitle: 'मित्र को जन्मदिन पार्टी का निमंत्रण पत्र',
        promptText:
          'Write an informal letter inviting your best friend to your upcoming birthday celebration at home.',
        guidelines: ['Informal tone', 'Mention date, time, and venue', 'Highlight games and food'],
        modelAnswer:
          'Flat 402, Green Valley Apartments,\nMG Road, Pune – 411001\n\n15th November 2026\n\nDear Aman,\n\nI hope this letter finds you in high spirits and good health. As you know, my eighteenth birthday is coming up next Friday, 21st November. I am organizing a small birthday get-together at my home, and the celebration would be completely incomplete without you!\n\nThe party will commence at 6:30 PM with musical games, cake cutting, and delicious homemade snacks. Our entire school circle is coming, so it will also be a wonderful reunion for all of us.\n\nPlease confirm that you will arrive early around 5:00 PM so we can set up the sound system together. Give my warm regards to uncle and aunt.\n\nYours affectionately,\nRahul',
      },
      {
        id: 'let_leave_principal',
        title: 'Application to Principal Requesting Two Days Leave',
        hindiTitle: 'प्राचार्य को दो दिन के अवकाश हेतु प्रार्थना पत्र',
        promptText:
          'Write a formal application to your college principal requesting two days of leave due to sudden illness.',
        guidelines: ['Formal tone', 'Clear reason for leave', 'Exact dates requested'],
        modelAnswer:
          'To,\nThe Principal,\nGovernment Polytechnic College,\nCivil Lines, Jaipur – 302006\n\nDate: 12th November 2026\n\nSubject: Application for two days sick leave\n\nRespected Sir,\n\nI am Ashish Kumar, a student of Diploma in Computer Engineering (1st Year, Section B, Roll No. 24). I respectfully wish to inform you that I have been diagnosed with viral fever since yesterday evening, and our family physician has advised me complete bed rest for two days.\n\nTherefore, I kindly request you to grant me leave of absence for 13th and 14th November 2026. I assure you that I will consult my classmates and complete all pending practical lab journals immediately upon my return.\n\nI have attached the medical prescription for your kind verification.\n\nThanking you.\n\nYours obediently,\nAshish Kumar\nRoll No: 24, CSE Branch',
      },
      {
        id: 'let_college_father',
        title: 'Letter to Father Explaining College Experience',
        hindiTitle: 'पिताजी को कॉलेज के अनुभव बताते हुए पत्र',
        promptText:
          'Write a letter to your father sharing your initial impressions, hostel life, professors, and library facilities at college.',
        guidelines: ['Warm, respectful tone', 'Academic progress', 'Well-being and gratitude'],
        modelAnswer:
          'Hostel Block C, Room 108,\nNational Institute of Technology,\nBhopal – 462003\n\n10th November 2026\n\nRespected Papa,\n\nPranam. I hope you and Mummy are doing well. I am writing this letter to share my first-month experience here at college.\n\nThe academic environment here is truly inspiring. The professors are knowledgeable, approachable, and encourage us to conduct practical experiments. The central library is immense, housing thousands of technical textbooks and digital research journals where I spend my evenings studying. My hostel roommates are disciplined and friendly; we cook tea together and solve coding assignments as a team.\n\nPlease do not worry about my health, as the mess provides hygienic food on time. Thank you, Papa, for always believing in me and supporting my education.\n\nYour loving son,\nAmit',
      },
    ],
  },

  // ── TASK 5: EMAIL WRITING ──
  {
    id: 5,
    taskNumber: 5,
    title: 'Email Writing',
    hindiTitle: 'ईमेल लेखन',
    category: 'Digital & Professional Communication',
    instructions:
      'Write an email on any ONE topic below. Ensure a precise Subject line, professional greeting, concise purpose of writing, and formal sign-off.',
    instructionsHindi:
      'नीचे दिए गए किसी भी एक विषय पर ईमेल लिखें। संक्षिप्त और स्पष्ट विषय (Subject), औपचारिक अभिवादन, मुख्य बात और शिष्ट समापन का ध्यान रखें।',
    recommendedWords: '80–120 words',
    topics: [
      {
        id: 'em_assignment_extension',
        title: 'Email to Teacher Requesting Extension for Assignment Submission',
        hindiTitle: 'शिक्षक से असाइनमेंट जमा करने हेतु समय सीमा बढ़ाने का अनुरोध',
        promptText:
          'Write an email to your course professor requesting a 48-hour deadline extension due to a technical laptop failure.',
        modelAnswer:
          'To: professor.sharma@college.edu\nSubject: Request for Assignment Submission Extension – Ashish Kumar (Roll 24)\n\nRespected Sir,\n\nI hope you are having a pleasant day. I am writing to respectfully request a short extension of 48 hours for submitting our Python Programming Assignment 03, which was originally due on 14th November.\n\nUnfortunately, my laptop suffered a hardware drive crash yesterday evening, and the repair technician has informed me that the system will be restored by tomorrow afternoon. I have already completed seventy percent of the assignment logic and require this extra time only to test the final test cases.\n\nI would be extremely grateful if you could permit me to submit the assignment by 16th November at 5:00 PM.\n\nThank you for your kind consideration and understanding.\n\nSincerely,\nAshish Kumar\nComputer Science Engineering, 2nd Year\nStudent ID: STU-2026-88',
      },
      {
        id: 'em_internship_application',
        title: 'Email to Company Applying for Internship',
        hindiTitle: 'कंपनी में इंटर्नशिप हेतु औपचारिक आवेदन ईमेल',
        promptText:
          'Write a professional email to an HR manager applying for a Summer Web Development Internship.',
        modelAnswer:
          'To: careers@technosolutions.com\nSubject: Application for Summer Web Development Internship – Ashish Kumar\n\nDear Hiring Team,\n\nI am writing to express my keen interest in the Web Development Internship position at TechnoSolutions for the upcoming summer session. I am currently pursuing my Diploma in Computer Engineering and have developed a strong foundation in HTML, CSS, JavaScript, React, and REST APIs.\n\nDuring my academic coursework, I built an interactive offline student portal and published multiple responsive web projects on GitHub. I admire your company’s innovative software products and would love the opportunity to contribute to your development team while learning industry best practices.\n\nMy resume and portfolio links are attached for your kind perusal. I look forward to the possibility of discussing my candidacy in an interview.\n\nWarm regards,\nAshish Kumar\nPhone: +91 98765 43210\nLinkedIn: linkedin.com/in/ashish-developer',
      },
      {
        id: 'em_trip_description',
        title: 'Email to Friend Describing Recent Trip',
        hindiTitle: 'मित्र को हालिया यात्रा का अनुभव बताते हुए ईमेल',
        promptText:
          'Write an informal email to your close friend sharing highlights of your recent trek to Manali.',
        modelAnswer:
          'To: rohit.verma@gmail.com\nSubject: You won’t believe how breathtaking Manali was!\n\nHey Rohit,\n\nHow have you been? I just returned from a four-day trekking holiday to Manali with my family, and I couldn’t wait to share the experience with you!\n\nThe mountain weather was delightfully chilly, and we saw fresh snowfall at Solang Valley. We went river rafting in the Beas River, which gave us an incredible adrenaline rush. The local Himachali food, especially hot Siddu with pure ghee, was mouth-watering.\n\nI took tons of high-resolution pictures of the pine forests and snow-capped peaks that I will share on Google Drive tonight. Next time, you and I are definitely planning a bike trip there together!\n\nCheers,\nAshish',
      },
    ],
  },

  // ── TASK 6: STORY WRITING ──
  {
    id: 6,
    taskNumber: 6,
    title: 'Story Writing',
    hindiTitle: 'कहानी लेखन',
    category: 'Creative & Narrative Writing',
    instructions:
      'Write a short, engaging story of 150–200 words using any ONE beginning prompt below. Include a creative Title, a clear Beginning, Main Events with suspense/action, and a satisfying Ending.',
    instructionsHindi:
      'नीचे दी गई किसी एक शुरुआत का उपयोग करके 150-200 शब्दों की एक रोचक कहानी लिखें। शीर्षक (Title), शुरुआत, मुख्य घटनाएँ और एक सार्थक अंत अवश्य शामिल करें।',
    recommendedWords: '150–200 words',
    storyBeginnings: [
      {
        id: 'story_box',
        prompt: 'One day, I found a mysterious box outside my house...',
        suggestedTitle: 'The Whispering Antique Box',
        modelStory:
          'The Whispering Antique Box\n\nOne day, I found a mysterious box outside my house on a chilly October morning. It was crafted from polished mahogany with intricate brass carvings and had no postal address or sender stamp. Intrigued, I carried it inside to my study desk. As my fingers touched the tiny bronze latch, I heard a faint ticking sound from within, accompanied by a soft, melodic hum.\n\nWith a racing heart, I gently pushed open the lid. Instead of a dangerous contraption, the velvet interior revealed a vintage mechanical pocket watch and a handwritten parchment from my late grandfather. The letter congratulated me on completing my engineering entrance exam and explained that this heirloom had travelled through four generations of our family. Tears welled in my eyes as I wound the watch; its rhythmic ticking felt like a gentle blessing across time. That ordinary morning gave me my most cherished possession.',
      },
      {
        id: 'story_rain_door',
        prompt: 'It was raining heavily when I heard someone knocking at the door...',
        suggestedTitle: 'The Rainy Night Visitor',
        modelStory:
          'The Rainy Night Visitor\n\nIt was raining heavily when I heard someone knocking at the door past midnight. Lightning slashed across the dark sky, followed by an earth-shattering roar of thunder. Peering through the peephole with caution, I saw a shivering young boy drenched from head to toe, clutching a small injured stray puppy inside his soaked jacket.\n\nI immediately unbolted the door and ushered them into the warm hallway. The boy, whose name was Kabir, lived two blocks away and had heard the puppy whimpering from a flooded roadside drain. Together, we dried the tiny dog with soft towels and fed it warm milk, while my mother called Kabir’s worried parents to inform them of his safety. Within half an hour, his father arrived, thanking us with tears of relief. That stormy night reminded me that true courage and compassion know no age.',
      },
      {
        id: 'story_forest_rahul',
        prompt: 'Rahul was walking through the forest when he suddenly saw...',
        suggestedTitle: 'The Hidden Forest Sanctuary',
        modelStory:
          'The Hidden Forest Sanctuary\n\nRahul was walking through the forest when he suddenly saw a beam of golden light piercing through dense bamboo thickets. Driven by curiosity, he parted the wet leaves and stumbled upon a secluded, forgotten stone pavilion surrounded by flowering orchids and a crystal-clear natural stream.\n\nResting beside the water was a majestic injured peacock, unable to fly because a cruel nylon fishing thread was tangled around its leg. Rahul approached slowly, whispering soothing words to avoid startling the magnificent bird. Carefully taking out his pocket knife, he sliced away the tight nylon cords without causing any harm. The bird stood up, shook its brilliant turquoise feathers in gratitude, and let out a triumphant call before gliding across the stream. Rahul smiled deeply, knowing that nature had guided his steps that afternoon to save a precious life.',
      },
    ],
  },

  // ── TASK 7: DIALOGUE WRITING ──
  {
    id: 7,
    taskNumber: 7,
    title: 'Dialogue Writing',
    hindiTitle: 'संवाद लेखन',
    category: 'Conversational English',
    instructions:
      'Write a realistic conversation between two individuals on any ONE situation below. Include at least 10 conversational exchanges (5 turns per speaker). Use natural expressions, polite phrasing, and correct punctuation.',
    instructionsHindi:
      'नीचे दी गई किसी एक परिस्थिति पर दो व्यक्तियों के बीच कम से कम 10 संवादों (प्रत्येक के 5 बार बोलने) की बातचीत लिखें। स्वाभाविक और शिष्ट भाषा का प्रयोग करें।',
    recommendedWords: 'At least 10 exchanges',
    dialogueSituations: [
      {
        id: 'dial_exam_prep',
        title: 'A Student and a Teacher Discussing Exam Preparation',
        hindiTitle: 'छात्र और शिक्षक के बीच परीक्षा की तैयारी पर चर्चा',
        speakers: ['Student (Aman)', 'Teacher (Mrs. Rao)'],
        context: 'Aman visits Mrs. Rao after class to ask for advice on managing stress and revising mathematics.',
        modelDialogue: [
          { speaker: 'Aman', text: 'Good afternoon, ma’am. Do you have a few minutes to talk?' },
          { speaker: 'Mrs. Rao', text: 'Good afternoon, Aman. Yes, of course. How is your revision going?' },
          { speaker: 'Aman', text: 'To be honest, ma’am, I am feeling a bit anxious about the calculus section.' },
          { speaker: 'Mrs. Rao', text: 'That is completely normal before finals. Have you solved the previous years’ papers?' },
          { speaker: 'Aman', text: 'I started yesterday, but I got stuck on integration formulas and panicked.' },
          { speaker: 'Mrs. Rao', text: 'Instead of memorizing all at once, create a formula flashcard chart and practice five problems daily.' },
          { speaker: 'Aman', text: 'That sounds much more manageable. Should I study late at night?' },
          { speaker: 'Mrs. Rao', text: 'No, Aman. A rested brain retains far better. Aim for at least seven hours of sound sleep.' },
          { speaker: 'Aman', text: 'Thank you so much, ma’am! Your advice has given me genuine confidence.' },
          { speaker: 'Mrs. Rao', text: 'You are most welcome, Aman. Believe in yourself and keep practicing diligently!' },
        ],
      },
      {
        id: 'dial_two_friends_trip',
        title: 'Two Friends Planning a Trip',
        hindiTitle: 'दो मित्रों के बीच यात्रा की योजना पर बातचीत',
        speakers: ['Kunal', 'Sameer'],
        context: 'Kunal and Sameer meet at a café to plan a weekend getaway to the hill station of Nainital.',
        modelDialogue: [
          { speaker: 'Kunal', text: 'Hey Sameer! The long weekend is just two weeks away. Have you thought about our trip?' },
          { speaker: 'Sameer', text: 'Yes, buddy! I was looking up Nainital yesterday. The weather there is wonderful right now.' },
          { speaker: 'Kunal', text: 'Nainital sounds fantastic. Should we travel by train or book a self-drive cab?' },
          { speaker: 'Sameer', text: 'The overnight train to Kathgodam will be far more budget-friendly and relaxing.' },
          { speaker: 'Kunal', text: 'Great idea! I can book the train tickets tonight. How many days should we stay?' },
          { speaker: 'Sameer', text: 'Three days and two nights will be perfect to explore Naini Lake and Snow View point.' },
          { speaker: 'Kunal', text: 'What about the hotel? We should look for a hostel near the Mall Road.' },
          { speaker: 'Sameer', text: 'I found a highly-rated lakeside guest house with free breakfast for only fifteen hundred rupees.' },
          { speaker: 'Kunal', text: 'Lock it down immediately! I will create a packing checklist for trekking shoes and jackets.' },
          { speaker: 'Sameer', text: 'Awesome! This is going to be our most memorable trip of the year.' },
        ],
      },
      {
        id: 'dial_customer_shopkeeper',
        title: 'A Customer and a Shopkeeper Discussing Prices',
        hindiTitle: 'ग्राहक और दुकानदार के बीच कीमतों पर बातचीत',
        speakers: ['Customer (Pooja)', 'Shopkeeper (Mr. Gupta)'],
        context: 'Pooja is shopping for winter woollen shawls at a traditional craft store.',
        modelDialogue: [
          { speaker: 'Pooja', text: 'Namaste, uncle. Could you please show me some warm woollen shawls?' },
          { speaker: 'Mr. Gupta', text: 'Namaste, beti! Welcome. Look at these hand-woven Kashmiri shawls in pure merino wool.' },
          { speaker: 'Pooja', text: 'The embroidery on this navy blue one is exquisite. How much is it?' },
          { speaker: 'Mr. Gupta', text: 'That piece is twelve hundred rupees, madam. It comes with guaranteed fast colors.' },
          { speaker: 'Pooja', text: 'Twelve hundred seems a bit steep. Can you offer a reasonable discount?' },
          { speaker: 'Mr. Gupta', text: 'Because you are our regular customer, I can reduce it to one thousand rupees.' },
          { speaker: 'Pooja', text: 'If I purchase two shawls—the blue one and this maroon one—will you give them for eighteen hundred?' },
          { speaker: 'Mr. Gupta', text: 'You drive a hard bargain! Alright, eighteen hundred for both, packed in gift boxes.' },
          { speaker: 'Pooja', text: 'Thank you, uncle! Do you accept UPI digital payment?' },
          { speaker: 'Mr. Gupta', text: 'Yes, scan the QR code right here on the counter. Have a wonderful day!' },
        ],
      },
      {
        id: 'dial_interview_job',
        title: 'An Interviewer and a Candidate During a Job Interview',
        hindiTitle: 'नौकरी के साक्षात्कार में साक्षात्कारकर्ता और उम्मीदवार का संवाद',
        speakers: ['Interviewer (Ms. Sen)', 'Candidate (Vikram)'],
        context: 'Vikram attends a technical interview for an entry-level IT Support role.',
        modelDialogue: [
          { speaker: 'Ms. Sen', text: 'Good morning, Vikram. Please take a seat.' },
          { speaker: 'Vikram', text: 'Good morning, ma’am. Thank you for this opportunity.' },
          { speaker: 'Ms. Sen', text: 'Could you briefly introduce yourself and your technical background?' },
          { speaker: 'Vikram', text: 'Certainly! I recently graduated with a Diploma in Computer Engineering, specializing in networking and hardware troubleshooting.' },
          { speaker: 'Ms. Sen', text: 'How do you handle a situation when a user is frustrated with their system crashing?' },
          { speaker: 'Vikram', text: 'I remain calm, listen patiently to their issue, reassure them, and systematically analyze error logs to restore service quickly.' },
          { speaker: 'Ms. Sen', text: 'Are you comfortable working on rotating weekend shifts if required by clients?' },
          { speaker: 'Vikram', text: 'Yes, ma’am, I am adaptable and eager to gain comprehensive hands-on operational experience.' },
          { speaker: 'Ms. Sen', text: 'Do you have any questions for us regarding the position?' },
          { speaker: 'Vikram', text: 'Yes, ma’am. What professional growth and certification opportunities does the company provide for freshers?' },
        ],
      },
    ],
  },

  // ── TASK 8: REPORT WRITING ──
  {
    id: 8,
    taskNumber: 8,
    title: 'Report Writing',
    hindiTitle: 'रिपोर्ट लेखन (प्रतिवेदन)',
    category: 'Journalistic & Factual Reporting',
    instructions:
      'Write a formal factual report of 150–200 words on any ONE event below. Include: Title, Byline/Date & Place, Introduction, Key Activities, and Conclusion.',
    instructionsHindi:
      'नीचे दिए गए किसी एक विषय पर 150-200 शब्दों की एक औपचारिक रिपोर्ट लिखें। शीर्षक, दिनांक व स्थान, परिचय, मुख्य गतिविधियों और निष्कर्ष का स्पष्ट उल्लेख करें।',
    recommendedWords: '150–200 words',
    topics: [
      {
        id: 'rep_sports_day',
        title: 'Annual Sports Day Celebration in Your College',
        hindiTitle: 'कॉलेज में वार्षिक खेल दिवस का आयोजन',
        promptText:
          'Report on the college Annual Sports Day, covering march-past, track events, chief guest address, and medal distribution.',
        modelAnswer:
          'Vibrant Annual Sports Day Celebrated with High Spirit\nBy: Student Reporter | Date: 10th November 2026 | Place: Indore\n\nThe Government Polytechnic College celebrated its 25th Annual Sports Day with immense fervor and sportsman spirit on Saturday. The grand event commenced at 8:30 AM with an impressive march-past by all departmental contingents, led by the college sports captain.\n\nChief Guest, Mr. Rakesh Yadav (former national athlete), officially declared the meet open by releasing white pigeons and lighting the sports torch. Over five hundred energetic boys and girls participated in various track and field events, including the 100-meter sprint, 4x100m relay, long jump, and shot put. The 400-meter relay race witnessed thrilling competition that had the entire audience on their feet cheering enthusiastically.\n\nThe Computer Engineering Department lifted the coveted Overall Champions Trophy by bagging eight gold medals. In his inspiring closing address, the Chief Guest applauded the dedication of participants and emphasized that sports instill lifelong resilience, teamwork, and health. The celebration concluded at 4:30 PM with the rendition of the National Anthem.',
      },
      {
        id: 'rep_tree_plantation',
        title: 'Tree Plantation Programme',
        hindiTitle: 'वृक्षारोपण कार्यक्रम',
        promptText:
          'Write a report on a community green drive organized by NSS volunteers to plant saplings across the college campus.',
        modelAnswer:
          'Campus Goes Green: Over 300 Saplings Planted in Massive Drive\nBy: NSS Volunteer Head | Date: 5th November 2026 | Place: Bhopal\n\nIn commemoration of National Wildlife Week, the National Service Scheme (NSS) unit of the college organized a massive Tree Plantation Programme titled "Green Campus, Clean Future" on Tuesday morning.\n\nThe drive was inaugurated by College Principal Dr. K. S. Verma, who planted a sacred Peepal sapling near the main entrance. More than one hundred and fifty enthusiastic student volunteers, faculty members, and local municipal officers participated in the noble campaign. A variety of indigenous fruit-bearing and medicinal trees—such as Neem, Gulmohar, Amla, and Ashoka—were planted around the perimeter of the sports grounds and hostel blocks.\n\nVolunteers also distributed eco-friendly paper flyers among nearby residents, advocating for water conservation and organic gardening. Each student committed to adopting and watering at least one sapling throughout the academic year. The programme successfully raised ecological awareness and concluded with a unanimous pledge to protect our planet.',
      },
      {
        id: 'rep_tech_workshop',
        title: 'Technical Workshop Organized in Your College',
        hindiTitle: 'कॉलेज में आयोजित तकनीकी कार्यशाला',
        promptText:
          'Report on a two-day hands-on workshop on Artificial Intelligence and Cloud Computing conducted by industry experts.',
        modelAnswer:
          'Two-Day National Workshop on AI and Cloud Computing Concludes\nBy: Ashish Kumar, CSE Department | Date: 8th November 2026 | Place: Pune\n\nA comprehensive two-day hands-on technical workshop on "Practical Applications of Artificial Intelligence and Cloud Technologies" was conducted at the Computer Engineering Department on 6th and 7th November.\n\nThe workshop featured senior solution architects from leading tech corporations as keynote speakers. Over one hundred and twenty diploma students participated in live coding sessions covering Python libraries, neural networks, and automated cloud deployments on Linux servers. Students configured real-time machine learning models to detect handwritten digits and built automated API pipelines.\n\nThe interactive query session allowed students to clarify their doubts regarding career prospects, industry certifications, and open-source contributions. During the valedictory session, every participant was awarded an authorized certification of participation. Principal Dr. Joshi lauded the department for bridging the gap between academia and corporate tech practices.',
      },
      {
        id: 'rep_independence_day',
        title: 'Independence Day Celebration',
        hindiTitle: 'स्वतंत्रता दिवस समारोह',
        promptText:
          'Write a report describing the 79th Independence Day patriotic celebration on the college campus.',
        modelAnswer:
          'Patriotic Fervor Marks 79th Independence Day Celebrations\nBy: Cultural Committee Secretary | Date: 16th August 2026 | Place: Lucknow\n\nThe college campus resonated with patriotic fervor as staff and students gathered to celebrate the 79th Independence Day on Friday with great enthusiasm. The celebrations began promptly at 8:00 AM with the unfurling of the National Flag by Principal Dr. M. K. Sharma, accompanied by the soulful singing of the National Anthem.\n\nA disciplined parade was presented by the NCC cadets and NSS volunteers, paying solemn homage to freedom fighters who sacrificed their lives for India’s sovereignty. The cultural segment featured inspiring patriotic songs, a classical dance performance depicting national unity, and an eloquent speech competition on "Viksit Bharat 2047".\n\nCertificates and mementos were presented to academic toppers and social service volunteers. In his keynote address, the Principal urged youth to harness digital technologies for ethical nation-building. The memorable morning concluded with the distribution of sweets among all attendees.',
      },
    ],
  },

  // ── TASK 9: ESSAY WRITING ──
  {
    id: 9,
    taskNumber: 9,
    title: 'Essay Writing',
    hindiTitle: 'निबंध लेखन',
    category: 'Expository & Persuasive Essay',
    instructions:
      'Write a well-structured essay of 200–250 words on any ONE topic below. Organize your writing into: Introduction with thesis, Body Paragraphs with balanced arguments, and a thoughtful Conclusion.',
    instructionsHindi:
      'नीचे दिए गए किसी भी एक विषय पर 200-250 शब्दों का एक व्यवस्थित निबंध लिखें। प्रस्तावना (Introduction), मुख्य तर्क (Body Paragraphs) और निष्कर्ष (Conclusion) का स्पष्ट संतुलन रखें।',
    recommendedWords: '200–250 words',
    topics: [
      {
        id: 'ess_ai_pros_cons',
        title: 'Advantages and Disadvantages of Artificial Intelligence',
        hindiTitle: 'आर्टिफिशियल इंटेलिजेंस (AI) के लाभ और हानियाँ',
        promptText:
          'Analyze the revolutionary breakthroughs of AI alongside legitimate ethical, privacy, and employment challenges.',
        modelAnswer:
          'Artificial Intelligence (AI) represents the defining technological breakthrough of the twenty-first century, fundamentally altering how industries operate, communicate, and solve intricate challenges.\n\nOn the positive side, AI-powered algorithms process massive volumes of data at superhuman speeds, drastically accelerating medical diagnosis, scientific research, and automated manufacturing. Routine administrative tasks are streamlined, freeing human professionals to concentrate on creative, high-level problem solving. Furthermore, smart navigation, personalized education platforms, and intelligent assistants make everyday life remarkably convenient and accessible for millions around the globe.\n\nHowever, the rampant proliferation of AI brings significant socioeconomic challenges. The automation of clerical, coding, and analytical jobs raises legitimate fears of widespread workforce disruption and unemployment. Ethical concerns regarding algorithmic bias, digital surveillance, and the proliferation of convincing deepfakes pose severe threats to privacy and democratic integrity. In addition, an over-reliance on automated intelligence risks diminishing independent human critical thinking and emotional intuition.\n\nIn conclusion, Artificial Intelligence is neither purely a panacea nor an existential catastrophe. Its ultimate impact depends entirely upon human governance. By establishing robust ethical frameworks, investing in workforce reskilling, and promoting responsible innovation, humanity can harness the monumental power of AI while safeguarding human dignity and societal welfare.',
      },
      {
        id: 'ess_english_modern',
        title: 'Importance of English in Modern Life',
        hindiTitle: 'आधुनिक जीवन में अंग्रेजी का महत्व',
        promptText:
          'Discuss why English serves as the premier global lingua franca for international business, research, aviation, and higher education.',
        modelAnswer:
          'In today’s globalized civilization, the English language has firmly established itself as the indispensable bridge connecting diverse cultures, international economies, and cutting-edge academic scholarship.\n\nFirst and foremost, English functions as the undisputed international language of commerce, science, and the internet. More than eighty percent of peer-reviewed scientific journals, software coding documentation, and global research databases are published in English. For ambitious students and young professionals, fluency in English unlocks boundless career horizons, allowing seamless communication with international clients and multinational teams. It eliminates linguistic barriers in international diplomacy, aviation, maritime travel, and tourism.\n\nFurthermore, English proficiency enriches personal growth by providing unhindered access to world literature, digital entertainment, open online courses, and cross-cultural exchanges. It empowers individuals from modest backgrounds to participate effectively in global dialogues and present their unique perspectives on international platforms.\n\nTo conclude, mastering English does not diminish one’s respect for regional native languages; rather, it complements them by acting as a powerful tool for global empowerment. Cultivating proficient English communication skills is no longer a mere luxury but a vital necessity for thriving in the modern world.',
      },
      {
        id: 'ess_social_media',
        title: 'Social Media: Advantages and Disadvantages',
        hindiTitle: 'सोशल मीडिया: लाभ और हानियाँ',
        promptText:
          'Examine how digital social networking brings global connectivity while causing screen addiction and mental fatigue.',
        modelAnswer:
          'Social media platforms have undeniably reshaped the landscape of human social interaction, democratizing global communication while presenting profound psychological hazards.\n\nOn the beneficial front, social networks like LinkedIn, YouTube, and messaging apps have dissolved geographical boundaries. They allow friends to stay interconnected, facilitate remote collaborations, and provide entrepreneurs with free marketing platforms to launch small businesses. Social media also serves as a potent tool for rapid public awareness, raising funds for medical emergencies, and organizing community social movements.\n\nConversely, excessive social media consumption harbors dark consequences. Constant exposure to curated, unrealistic portrayals of luxury fosters feelings of inadequacy, anxiety, and depression among vulnerable teenagers. The addictive nature of algorithmic feeds severely diminishes attention spans, sleep quality, and offline social relationships. Moreover, the viral propagation of misinformation and cyberbullying poses alarming hazards to social cohesion.\n\nIn summary, social media is an amplifier of human intent. Practicing digital discipline, taking periodic screen detoxes, and consuming uplifting content are essential steps to ensure social media remains an enriching companion rather than an unhealthy obsession.',
      },
      {
        id: 'ess_environment_pollution',
        title: 'Environmental Pollution',
        hindiTitle: 'पर्यावरण प्रदूषण',
        promptText:
          'Discuss the alarming rise in air, water, and soil pollution, its consequences on human health, and collective solutions.',
        modelAnswer:
          'Environmental pollution is undeniably one of the most perilous crises confronting our planet, threatening ecosystems, human longevity, and the survival of future generations.\n\nThe uninhibited expansion of fossil-fuel industrialization and automotive traffic has severely poisoned the air we breathe. Cities regularly suffer from toxic winter smog, triggering respiratory ailments and cardiovascular complications in young children and the elderly. Simultaneously, industrial effluents, agricultural pesticides, and non-biodegradable plastics choke freshwater rivers and oceans, obliterating aquatic biodiversity. Rampant deforestation exacerbates global heating, leading to unpredictable droughts, wildfires, and catastrophic floods worldwide.\n\nCombating this ecological catastrophe demands urgent, concerted action on both systemic and individual fronts. Governments must strictly enforce emission standards, penalize polluting factories, and heavily subsidize renewable energy sources such as solar and wind power. Citizens must embrace sustainable lifestyles by minimizing single-use plastics, using public transport, and planting native trees.\n\nTo conclude, the Earth is our singular home. Protecting our air, water, and soil is not a charitable endeavor but an existential duty to guarantee a healthy, livable future.',
      },
      {
        id: 'ess_time_management',
        title: 'Importance of Time Management',
        hindiTitle: 'समय प्रबंधन का महत्व',
        promptText:
          'Highlight why punctuality, task prioritization, and structured routines are the foundation of excellence.',
        modelAnswer:
          'Time is the most impartial and irreplaceable asset bestowed upon humanity. While lost wealth or material possessions can be regained, a wasted second is lost forever, making efficient time management the bedrock of achievement.\n\nEffective time management involves prioritizing tasks, setting clear realistic deadlines, and systematically eliminating unproductive distractions. Individuals who manage their hours prudently accomplish superior academic and professional results without undergoing debilitating burnout. By breaking down daunting long-term objectives into structured daily micro-goals, one prevents procrastination and maintains consistent momentum.\n\nMoreover, disciplined time allocation fosters a balanced lifestyle. It creates designated periods for rigorous work, physical fitness, family relationships, and personal relaxation. In contrast, poor time habits lead to chronic stress, hurried subpar output, missed career opportunities, and persistent guilt.\n\nIn conclusion, mastering one’s schedule is synonymous with mastering one’s destiny. As the timeless proverb declares, "Time and tide wait for none." Respecting the value of every passing moment is the golden key that transforms ambitious dreams into reality.',
      },
    ],
  },

  // ── TASK 10: PROFESSIONAL WRITING – RESUME & JOB APPLICATION ──
  {
    id: 10,
    taskNumber: 10,
    title: 'Professional Writing – Resume & Job Application',
    hindiTitle: 'व्यावसायिक लेखन – रेज़्यूमे व जॉब एप्लीकेशन',
    category: 'Career & Professional Readiness',
    instructions:
      'Complete both sections: Task A involves preparing a comprehensive Resume for an entry-level IT Support Executive. Task B requires drafting a formal Job Application email to the HR Manager.',
    instructionsHindi:
      'दोनों भाग पूरे करें: टास्क A में IT सपोर्ट एग्जीक्यूटिव पद हेतु रेज़्यूमे तैयार करें, और टास्क B में HR मैनेजर को औपचारिक जॉब एप्लीकेशन ईमेल लिखें।',
    recommendedWords: 'Resume Format + 100–120 word Email',
    professionalTask: {
      taskA: {
        title: 'Task A: Resume Writing for IT Support Executive (Fresher)',
        position: 'IT Support Executive',
        requiredSections: [
          'Personal Details (नाम, संपर्क विवरण, ईमेल, पता)',
          'Career Objective (कैरियर उद्देश्य)',
          'Educational Qualifications (शैक्षणिक योग्यता)',
          'Technical Skills (तकनीकी कौशल)',
          'Academic Projects (शैक्षणिक प्रोजेक्ट)',
          'Certifications (प्रमाणपत्र)',
          'Key Strengths (मुख्य ताकत/विशेषताएं)',
        ],
        modelResume: {
          personalDetails:
            'ASHISH KUMAR\nEmail: ashish.kumar.tech@email.com | Phone: +91 98765 43210\nLocation: Pune, Maharashtra | LinkedIn: linkedin.com/in/ashish-tech-support',
          careerObjective:
            'Motivated and detail-oriented Diploma graduate in Computer Engineering seeking an entry-level IT Support Executive role to leverage hands-on hardware troubleshooting, networking fundamentals, and operating system expertise to maintain optimal system reliability and end-user productivity.',
          education:
            '• Diploma in Computer Engineering – Government Polytechnic College, Pune (2023–2026) | Aggregate: 82.4%\n• Higher Secondary Certificate (HSC - 10th) – Modern High School, Pune (2023) | Percentage: 88.0%',
          technicalSkills: [
            'Operating Systems: Windows 10/11, Windows Server 2022, Ubuntu Linux',
            'Hardware: PC assembling, Motherboard diagnostics, RAM/SSD upgrades, Peripheral troubleshooting',
            'Networking: TCP/IP, DNS, DHCP configuration, LAN crimping, Wi-Fi router setup, Ping/Traceroute diagnostics',
            'Tools & Utilities: Active Directory, Remote Desktop (TeamViewer, AnyDesk), MS Office 365, Ticketing systems',
          ],
          projects:
            'Campus Network Setup & Lab Diagnostics System (Final Year Project):\nDesigned and configured a secured 30-workstation local area network with dynamic IP allocation, centralized printer sharing, and firewall access controls for the college computer lab.',
          certifications: [
            'CompTIA A+ Certified Hardware & Software Fundamentals (Coursera - 2025)',
            'Cisco Networking Basics Certification (NetAcad - 2026)',
          ],
          strengths: [
            'Systematic root-cause problem solving and quick diagnostic aptitude',
            'Calm, empathetic, and polite end-user communication skills',
            'Readiness to work in 24/7 rotating shifts and urgent weekend escalations',
          ],
        },
      },
      taskB: {
        title: 'Task B: Formal Job Application Email to HR Manager',
        subject: 'Job Application: IT Support Executive – Ashish Kumar (Ref: IT-2026-SUPP)',
        recipient: 'hr.talent@infotechsolutions.com',
        modelEmail:
          'To: hr.talent@infotechsolutions.com\nSubject: Job Application: IT Support Executive – Ashish Kumar (Ref: IT-2026-SUPP)\n\nDear HR Manager,\n\nI am writing to formally apply for the position of IT Support Executive at InfoTech Solutions, as advertised on your official careers portal. Having recently graduated with a Diploma in Computer Engineering (82.4% aggregate), I am eager to apply my technical diagnostic skills and passion for customer-centric IT support to your esteemed organization.\n\nDuring my academic training, I developed sound expertise in Windows and Linux OS troubleshooting, TCP/IP networking, and hardware maintenance. For my final-year project, I successfully configured a 30-node secure college lab network with centralized domain permissions. My CompTIA A+ certification has further reinforced my knowledge of ticketing workflows, driver installations, and remote desktop troubleshooting.\n\nI admire InfoTech Solutions’ reputation for exceptional client service and would welcome the opportunity to contribute with dedication, diligence, and round-the-clock reliability. My complete resume and academic certificates are attached for your consideration.\n\nThank you for your valuable time and consideration. I look forward to hearing from you regarding a personal interview.\n\nSincerely,\nAshish Kumar\nPhone: +91 98765 43210\nLinkedIn: linkedin.com/in/ashish-tech-support',
      },
    },
  },
];

