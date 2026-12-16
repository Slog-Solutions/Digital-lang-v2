/**
 * conversationRoleplayData.ts
 * Curriculum data for:
 * Level A2 Elementary -> Conversation and Roleplay
 */

export interface ConversationTurn {
  id: string;
  speaker: string;
  speakerRole: string;
  speakerHindi?: string;
  englishText: string;
  hindiText: string;
}

export interface DialogueModule {
  id: string;
  title: string;
  situation: string;
  imageUrl: string;
  alt: string;
  turns: ConversationTurn[];
}

export interface RoleplayActivity {
  id: string;
  title: string;
  imageUrl: string;
  alt: string;
  roleA: string;
  roleB: string;
  situation: string;
  usefulSentences: {
    english: string;
    hindi: string;
  }[];
  speakingTimeLimitSec: number;
}

export interface DialogueCompletionQuestion {
  id: number;
  promptSpeakerA: string;
  promptSpeakerB: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export const CONVERSATION_ROLEPLAY_DATA = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Conversation_And_Roleplay',
    displayName: 'Conversation and Roleplay',
    badge: 'A2 Elementary • Fluency & Real-Life Communication',
  },

  learningObjectives:
    'By the end of this lesson, students will understand the foundation of real-life conversations and roleplays, master 22 conversational starter, continuing, and ending expressions, practice 5 authentic daily life dialogues, perform 6 interactive roleplay scenarios, and complete dialogue synthesis checks.',

  video: {
    id: 'cr_video_lesson',
    title: 'Conversation & Roleplay Video Masterclass',
    filename: 'Conversation and Roleplay final.mp4',
    description:
      'Watch the comprehensive video masterclass covering conversational turn-taking, active listening expressions, roleplay scenarios, and communicative fluency in English.',
    primarySrc: '/videos/Conversation and Roleplay final.mp4',
    secondarySrc: '/videos/conversation_roleplay_final.mp4',
    fallbackSrc: '/data/video/Conversation and Roleplay final.mp4',
  },

  definitions: {
    conversation: {
      title: '1. What is a Conversation? (बातचीत क्या है?)',
      english:
        'A conversation is a talk between two or more people. People communicate with each other by asking questions, giving answers, sharing ideas and expressing their feelings.',
      hindi:
        'Conversation का मतलब बातचीत होता है। जब दो या दो से अधिक लोग आपस में सवाल-जवाब करते हैं, अपने विचार बताते हैं और जानकारी साझा करते हैं, तो उसे बातचीत कहते हैं।',
      examples: [
        { en: 'Two friends talking.', hi: 'दो दोस्तों का बातचीत करना।' },
        { en: 'A teacher talking to a student.', hi: 'एक शिक्षक का विद्यार्थी से बात करना।' },
        { en: 'A customer talking to a shopkeeper.', hi: 'एक ग्राहक का दुकानदार से बात करना।' },
      ],
    },

    roleplay: {
      title: '2. What is Roleplay? (रोलप्ले क्या है?)',
      english:
        'Roleplay means acting like another person in a particular situation. Students take different roles and practise real-life conversations.',
      hindi:
        'Roleplay का मतलब किसी विशेष परिस्थिति में किसी दूसरे व्यक्ति की भूमिका निभाना है। इसमें विद्यार्थी अलग-अलग किरदार निभाते हैं और वास्तविक जीवन में होने वाली बातचीत का अभ्यास करते हैं।',
      examples: [
        'One student acts as a doctor and another as a patient.',
        'One student acts as a teacher and another as a student.',
        'One student acts as a shopkeeper and another as a customer.',
      ],
      differenceTable: [
        { feature: 'Type of Talk', conversation: 'Normal बातचीत', roleplay: 'किसी किरदार को निभाकर बातचीत' },
        { feature: 'Context', conversation: 'Real-life discussion', roleplay: 'किसी परिस्थिति का अभिनय' },
        { feature: 'Role Assignment', conversation: 'No fixed role required', roleplay: 'Roles are assigned' },
        { feature: 'Classic Example', conversation: 'Friends talking', roleplay: 'Doctor and patient' },
      ],
    },
  },

  commonSentences: {
    title: '3. Common English Conversation Sentences (दैनिक बातचीत के उपयोगी वाक्य)',
    subtitle: 'These sentences are indispensable for smooth everyday social and formal interactions.',
    categories: [
      {
        id: 'cat_starting',
        title: 'A. Starting a conversation (बातचीत शुरू करना)',
        sentences: [
          { english: 'Hello! How are you?', hindi: 'नमस्ते! आप कैसे हैं?' },
          { english: 'Good morning!', hindi: 'सुप्रभात!' },
          { english: 'How is everything?', hindi: 'सब कैसा चल रहा है?' },
          { english: "What's going on?", hindi: 'क्या चल रहा है?' },
          { english: 'Nice to meet you.', hindi: 'आपसे मिलकर अच्छा लगा।' },
          { english: 'How have you been?', hindi: 'आप कैसे रहे हैं?' },
          { english: 'May I know your name?', hindi: 'क्या मैं आपका नाम जान सकता हूँ?' },
          { english: 'Where are you from?', hindi: 'आप कहाँ से हैं?' },
        ],
      },
      {
        id: 'cat_continuing',
        title: 'B. Continuing a conversation (बातचीत आगे बढ़ाना)',
        sentences: [
          { english: 'Really?', hindi: 'सच में?' },
          { english: "That's interesting.", hindi: 'यह दिलचस्प है।' },
          { english: 'Tell me more.', hindi: 'मुझे और बताइए।' },
          { english: 'What do you think?', hindi: 'आप क्या सोचते हैं?' },
          { english: 'I agree with you.', hindi: 'मैं आपसे सहमत हूँ।' },
          { english: "I don't think so.", hindi: 'मुझे ऐसा नहीं लगता।' },
          { english: "That's a good idea.", hindi: 'यह अच्छा विचार है।' },
          { english: 'Could you explain it again?', hindi: 'क्या आप इसे दोबारा समझा सकते हैं?' },
        ],
      },
      {
        id: 'cat_ending',
        title: 'C. Ending a conversation (बातचीत समाप्त करना)',
        sentences: [
          { english: 'It was nice talking to you.', hindi: 'आपसे बात करके अच्छा लगा।' },
          { english: 'See you soon.', hindi: 'जल्द मिलते हैं।' },
          { english: 'Take care.', hindi: 'अपना ध्यान रखना।' },
          { english: 'Have a nice day.', hindi: 'आपका दिन अच्छा रहे।' },
          { english: 'Talk to you later.', hindi: 'बाद में बात करते हैं।' },
          { english: 'Goodbye!', hindi: 'अलविदा!' },
        ],
      },
    ],
  },

  dailyConversations: [
    {
      id: 'conv_friends',
      title: 'Conversation 1: Two Friends Meeting',
      situation: 'Meeting a friend outside the university campus',
      imageUrl:
        'https://images.openai.com/static-rsc-4/Olyv4B5YF7nDpWKiZFaUNg9TeixRkl2De5138Wxrpvo-ri8vM37_7fn4E8xIBofQSDFMLW3YY-mNLtKtG91bsmd39lXQsjo3CLZbrqnD_4a1tP3SUXVFDFpEimbngUtFKQD4GLU2qCaFX4qxMi7csN1IgVMR2rGaeOWm5-74F-4?purpose=inline',
      alt: 'Two Indian university students meeting outside campus',
      turns: [
        {
          id: 'cf_1',
          speaker: 'Rahul',
          speakerRole: 'friend1',
          englishText: 'Hi Aman! How are you?',
          hindiText: 'नमस्ते अमन! तुम कैसे हो?',
        },
        {
          id: 'cf_2',
          speaker: 'Aman',
          speakerRole: 'friend2',
          englishText: 'I am fine. What about you?',
          hindiText: 'मैं ठीक हूँ। तुम कैसे हो?',
        },
        {
          id: 'cf_3',
          speaker: 'Rahul',
          speakerRole: 'friend1',
          englishText: 'I am doing well. Where are you going?',
          hindiText: 'मैं भी अच्छा हूँ। तुम कहाँ जा रहे हो?',
        },
        {
          id: 'cf_4',
          speaker: 'Aman',
          speakerRole: 'friend2',
          englishText: 'I am going to the library.',
          hindiText: 'मैं लाइब्रेरी जा रहा हूँ।',
        },
        {
          id: 'cf_5',
          speaker: 'Rahul',
          speakerRole: 'friend1',
          englishText: 'What are you studying?',
          hindiText: 'तुम क्या पढ़ रहे हो?',
        },
        {
          id: 'cf_6',
          speaker: 'Aman',
          speakerRole: 'friend2',
          englishText: 'I am preparing for my exams.',
          hindiText: 'मैं अपनी परीक्षाओं की तैयारी कर रहा हूँ।',
        },
        {
          id: 'cf_7',
          speaker: 'Rahul',
          speakerRole: 'friend1',
          englishText: "That's great. All the best!",
          hindiText: 'यह बहुत अच्छा है। शुभकामनाएँ!',
        },
        {
          id: 'cf_8',
          speaker: 'Aman',
          speakerRole: 'friend2',
          englishText: 'Thank you. See you later!',
          hindiText: 'धन्यवाद। बाद में मिलते हैं!',
        },
      ],
    },
    {
      id: 'conv_restaurant',
      title: 'Conversation 2: At a Restaurant',
      situation: 'Ordering dinner at a restaurant',
      imageUrl:
        'https://images.openai.com/static-rsc-4/PDb-r9fg5zwerzJnfwiDZosBJUqafpYzoqcmF6CQt17J2r1m8GBNhfoR-D3uY7cgMnBU2zJT81xKdg23GIOQoptvBnzGH3ha_vNZwBUH7_Z6Xi5f1joPZay83FnNEpmO2qvvPTdqBb1mmxD9Sue5mv2cyjkYy84P5DR3Yn5HuQk?purpose=inline',
      alt: 'Waiter serving food to customers in restaurant',
      turns: [
        {
          id: 'cr_1',
          speaker: 'Waiter',
          speakerRole: 'staff',
          englishText: 'Good evening! Welcome to our restaurant.',
          hindiText: 'शुभ संध्या! हमारे रेस्टोरेंट में आपका स्वागत है।',
        },
        {
          id: 'cr_2',
          speaker: 'Customer',
          speakerRole: 'guest',
          englishText: 'Good evening. Can I see the menu, please?',
          hindiText: 'शुभ संध्या। क्या मैं मेन्यू देख सकता हूँ?',
        },
        {
          id: 'cr_3',
          speaker: 'Waiter',
          speakerRole: 'staff',
          englishText: 'Certainly. Here is the menu.',
          hindiText: 'बिल्कुल। यह लीजिए मेन्यू।',
        },
        {
          id: 'cr_4',
          speaker: 'Customer',
          speakerRole: 'guest',
          englishText: 'What do you recommend?',
          hindiText: 'आप क्या खाने की सलाह देंगे?',
        },
        {
          id: 'cr_5',
          speaker: 'Waiter',
          speakerRole: 'staff',
          englishText: 'Our special paneer dish is very popular.',
          hindiText: 'हमारी खास पनीर की डिश बहुत लोकप्रिय है।',
        },
        {
          id: 'cr_6',
          speaker: 'Customer',
          speakerRole: 'guest',
          englishText: 'Okay. I would like one paneer dish and two chapatis.',
          hindiText: 'ठीक है। मुझे एक पनीर की डिश और दो रोटियाँ चाहिए।',
        },
        {
          id: 'cr_7',
          speaker: 'Waiter',
          speakerRole: 'staff',
          englishText: 'Would you like something to drink?',
          hindiText: 'क्या आप कुछ पीना चाहेंगे?',
        },
        {
          id: 'cr_8',
          speaker: 'Customer',
          speakerRole: 'guest',
          englishText: 'Yes, one glass of water, please.',
          hindiText: 'हाँ, एक गिलास पानी दीजिए।',
        },
        {
          id: 'cr_9',
          speaker: 'Waiter',
          speakerRole: 'staff',
          englishText: 'Sure. Your order will be ready soon.',
          hindiText: 'ज़रूर। आपका ऑर्डर जल्द तैयार हो जाएगा।',
        },
      ],
    },
    {
      id: 'conv_college',
      title: 'Conversation 3: At a College',
      situation: 'A new student meeting a classmate on the first day',
      imageUrl:
        'https://images.openai.com/static-rsc-4/O0gICa87rOgtPDEmTs3s633Ht-0td5BwwcEdNP_sDEW-lxGFxx0NTnD8XlKQgPwZXEpSNPU_YhdetVl6tlvKtJtzVDZ7PpXabReeO7jwB_sBApBgbetXLP862Fck5YBiFXItS7yoe9OHu0-3tKfk0vvWr8Fu4tBuigvxps14hK4?purpose=inline',
      alt: 'Students interacting at a university campus building',
      turns: [
        {
          id: 'cc_1',
          speaker: 'Student A',
          speakerRole: 'studentA',
          englishText: 'Hello! Are you a new student here?',
          hindiText: 'नमस्ते! क्या आप यहाँ नए विद्यार्थी हैं?',
        },
        {
          id: 'cc_2',
          speaker: 'Student B',
          speakerRole: 'studentB',
          englishText: 'Yes, today is my first day.',
          hindiText: 'हाँ, आज मेरा पहला दिन है।',
        },
        {
          id: 'cc_3',
          speaker: 'Student A',
          speakerRole: 'studentA',
          englishText: 'Which course are you studying?',
          hindiText: 'आप कौन-सा कोर्स कर रहे हैं?',
        },
        {
          id: 'cc_4',
          speaker: 'Student B',
          speakerRole: 'studentB',
          englishText: 'I am studying Computer Science.',
          hindiText: 'मैं कंप्यूटर साइंस की पढ़ाई कर रहा हूँ।',
        },
        {
          id: 'cc_5',
          speaker: 'Student A',
          speakerRole: 'studentA',
          englishText: "That's great. Which classroom is yours?",
          hindiText: 'बहुत अच्छा। आपका क्लासरूम कौन-सा है?',
        },
        {
          id: 'cc_6',
          speaker: 'Student B',
          speakerRole: 'studentB',
          englishText: "I don't know. Can you help me?",
          hindiText: 'मुझे नहीं पता। क्या आप मेरी मदद कर सकते हैं?',
        },
        {
          id: 'cc_7',
          speaker: 'Student A',
          speakerRole: 'studentA',
          englishText: 'Of course. I will show you.',
          hindiText: 'बिल्कुल। मैं आपको दिखा देता हूँ।',
        },
        {
          id: 'cc_8',
          speaker: 'Student B',
          speakerRole: 'studentB',
          englishText: 'Thank you for your help.',
          hindiText: 'आपकी मदद के लिए धन्यवाद।',
        },
      ],
    },
    {
      id: 'conv_directions',
      title: 'Conversation 4: Asking for Directions',
      situation: 'A tourist asking a local resident for directions to the railway station',
      imageUrl:
        'https://images.openai.com/static-rsc-4/5dQe4ShXsc84pR6C8JXfpcWW6cIaxcHUhagfo7xuk0jGVoeILhdvVg8VWMI5fr5w8nGQ5P-9CKnghz4SzVHDePU71waKeUeW8NrlyzXCsOEZPjsW2ssgf-xiwtm_OsC54iYZfDLfjcHtpbMNqW8q12BfZH2cGdowlQB6n0tZsZw?purpose=inline',
      alt: 'Pedestrians asking for directions in city square',
      turns: [
        {
          id: 'cd_1',
          speaker: 'Tourist',
          speakerRole: 'tourist',
          englishText: 'Excuse me, can you help me?',
          hindiText: 'माफ कीजिए, क्या आप मेरी मदद कर सकते हैं?',
        },
        {
          id: 'cd_2',
          speaker: 'Local Person',
          speakerRole: 'local',
          englishText: 'Yes, sure. What do you need?',
          hindiText: 'हाँ, ज़रूर। आपको क्या चाहिए?',
        },
        {
          id: 'cd_3',
          speaker: 'Tourist',
          speakerRole: 'tourist',
          englishText: 'Where is the nearest railway station?',
          hindiText: 'सबसे नजदीकी रेलवे स्टेशन कहाँ है?',
        },
        {
          id: 'cd_4',
          speaker: 'Local Person',
          speakerRole: 'local',
          englishText: 'Go straight and turn left.',
          hindiText: 'सीधे जाइए और बाएँ मुड़िए।',
        },
        {
          id: 'cd_5',
          speaker: 'Tourist',
          speakerRole: 'tourist',
          englishText: 'Is it far from here?',
          hindiText: 'क्या यह यहाँ से दूर है?',
        },
        {
          id: 'cd_6',
          speaker: 'Local Person',
          speakerRole: 'local',
          englishText: 'No, it is only five minutes away.',
          hindiText: 'नहीं, यह केवल पाँच मिनट की दूरी पर है।',
        },
        {
          id: 'cd_7',
          speaker: 'Tourist',
          speakerRole: 'tourist',
          englishText: 'Thank you so much.',
          hindiText: 'आपका बहुत-बहुत धन्यवाद।',
        },
        {
          id: 'cd_8',
          speaker: 'Local Person',
          speakerRole: 'local',
          englishText: "You're welcome. Have a safe journey!",
          hindiText: 'आपका स्वागत है। आपकी यात्रा सुरक्षित हो!',
        },
      ],
    },
    {
      id: 'conv_interview',
      title: 'Conversation 5: Job Interview',
      situation: 'Interviewer conducting an interview with a prospective candidate',
      imageUrl:
        'https://images.openai.com/static-rsc-4/F5k1d697YzN16_rO8UKgYXao8H7OZWBTNZFVsaUQA_Rh_Z07-pVZpy4o5fxRAkEpt_PtfKCfLVjSjLjfgP_OQDpfkobVqnANcR3QCyih-dcRgxyrsx679vP99t9IHELCY4Et45auOgGW_kjpoE_tMLsfMaHXYt1sz6ovgj29KV8?purpose=inline',
      alt: 'Professional job interview across corporate desk',
      turns: [
        {
          id: 'ci_1',
          speaker: 'Interviewer',
          speakerRole: 'interviewer',
          englishText: 'Good morning. Please introduce yourself.',
          hindiText: 'सुप्रभात। कृपया अपना परिचय दीजिए।',
        },
        {
          id: 'ci_2',
          speaker: 'Candidate',
          speakerRole: 'candidate',
          englishText: 'Good morning. My name is Rahul. I am a graduate.',
          hindiText: 'सुप्रभात। मेरा नाम राहुल है। मैंने स्नातक की पढ़ाई पूरी की है।',
        },
        {
          id: 'ci_3',
          speaker: 'Interviewer',
          speakerRole: 'interviewer',
          englishText: 'What are your strengths?',
          hindiText: 'आपकी खूबियाँ क्या हैं?',
        },
        {
          id: 'ci_4',
          speaker: 'Candidate',
          speakerRole: 'candidate',
          englishText: 'I am hardworking, flexible and a quick learner.',
          hindiText: 'मैं मेहनती, लचीला और जल्दी सीखने वाला हूँ।',
        },
        {
          id: 'ci_5',
          speaker: 'Interviewer',
          speakerRole: 'interviewer',
          englishText: 'Why do you want this job?',
          hindiText: 'आप यह नौकरी क्यों चाहते हैं?',
        },
        {
          id: 'ci_6',
          speaker: 'Candidate',
          speakerRole: 'candidate',
          englishText: 'I want to improve my skills and build my career.',
          hindiText: 'मैं अपने कौशल को बेहतर बनाना और अपना करियर बनाना चाहता हूँ।',
        },
        {
          id: 'ci_7',
          speaker: 'Interviewer',
          speakerRole: 'interviewer',
          englishText: 'Do you have any questions?',
          hindiText: 'क्या आपका कोई सवाल है?',
        },
        {
          id: 'ci_8',
          speaker: 'Candidate',
          speakerRole: 'candidate',
          englishText: 'Yes. I would like to know about the training process.',
          hindiText: 'हाँ। मैं प्रशिक्षण प्रक्रिया के बारे में जानना चाहूँगा।',
        },
      ],
    },
  ] as DialogueModule[],

  roleplayActivities: [
    {
      id: 'rp_doctor',
      title: 'Roleplay 1: Doctor and Patient (डॉक्टर और मरीज)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/Llue4vFe-Kv_vRFOEBah079xv89vtAGb5t7r7uVghkmtvwBcrF1GcpIdLo9x9_sXZGri_Cw9vncVzNN4BVkUOlmKaSaKtPAaJzLdoS3xy7mTn4pB8J-xiuM1TC6xJujmv2XDs_j0KH26CZadwBBwwIWTXHDxxR7uNNi4mNxL8Oo?purpose=inline',
      alt: 'Doctor consulting patient in medical clinic',
      roleA: 'Student A: Doctor (डॉक्टर)',
      roleB: 'Student B: Patient (मरीज)',
      situation: 'A patient has a fever and headache and visits a doctor.',
      speakingTimeLimitSec: 180, // 2-3 minutes
      usefulSentences: [
        { english: 'What is the problem?', hindi: 'क्या परेशानी है?' },
        { english: 'I have a headache.', hindi: 'मेरे सिर में दर्द है।' },
        { english: 'How long have you been feeling sick?', hindi: 'आप कितने समय से बीमार महसूस कर रहे हैं?' },
        { english: 'Take this medicine.', hindi: 'यह दवा लीजिए।' },
        { english: 'You should take some rest.', hindi: 'आपको थोड़ा आराम करना चाहिए।' },
      ],
    },
    {
      id: 'rp_retail',
      title: 'Roleplay 2: Shopkeeper and Customer (दुकानदार और ग्राहक)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/_jhQoYQcTWFMhy1UI3QigaR40fQM0hgFOcUqbKIU0bEwMpe4jtC3xujgv3XGCAqOqo9nayVzFC9sv0MrNu-tSVyA61WIoOHpCs8lllaTWVZAbOUB0-xKUxiIjfOR3L3RD-kNuf9lXspwJ-Hhl78a3ayG0rubgcc8SlC3kRj3tT0?purpose=inline',
      alt: 'Customer shopping for clothes with store staff',
      roleA: 'Student A: Shopkeeper (दुकानदार)',
      roleB: 'Student B: Customer (ग्राहक)',
      situation: 'A customer wants to buy a pair of jeans.',
      speakingTimeLimitSec: 180, // 2-3 minutes
      usefulSentences: [
        { english: 'What would you like to buy?', hindi: 'आप क्या खरीदना चाहेंगे?' },
        { english: 'I want a pair of jeans.', hindi: 'मुझे एक जींस चाहिए।' },
        { english: 'What is the price?', hindi: 'इसकी कीमत क्या है?' },
        { english: 'Can you give me a discount?', hindi: 'क्या आप मुझे छूट दे सकते हैं?' },
        { english: 'I will take it.', hindi: 'मैं इसे खरीदूँगा।' },
      ],
    },
    {
      id: 'rp_teacher',
      title: 'Roleplay 3: Teacher and Student (शिक्षक और विद्यार्थी)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/GMc1MoWWYMSZy8WcApiID9e7Mxc-r4ptuelkClzm8BNF4MPsDZyFQqNV-57CFEWWynNZDDJJflCIFkZX69LpSRnEr-l_YI10cBe0dnpp5UaYkvnQtrBlP6nMT03WHTR8VFGrnXo4yEx8t-y3BXD17KQz45kb7tZGzEEOoDlHFJM?purpose=inline',
      alt: 'Teacher talking with student in classroom',
      roleA: 'Student A: Teacher (शिक्षक)',
      roleB: 'Student B: Student (विद्यार्थी)',
      situation: 'A student has not completed the homework on time.',
      speakingTimeLimitSec: 120, // 2 minutes
      usefulSentences: [
        { english: "Why haven't you completed your homework?", hindi: 'तुमने अपना होमवर्क पूरा क्यों नहीं किया?' },
        { english: 'I was not feeling well.', hindi: 'मेरी तबीयत ठीक नहीं थी।' },
        { english: 'You should complete it on time.', hindi: 'तुम्हें इसे समय पर पूरा करना चाहिए।' },
        { english: 'I will complete it today.', hindi: 'मैं इसे आज पूरा कर दूँगा।' },
        { english: "Don't repeat this mistake.", hindi: 'यह गलती दोबारा मत करना।' },
      ],
    },
    {
      id: 'rp_hotel',
      title: 'Roleplay 4: Hotel Receptionist and Guest (होटल रिसेप्शनिस्ट और मेहमान)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/XIb8Zv4ytn6uJEGaO7CsFD5-4uiAySYzW2Sw-xGq5dchSOwFkUNY3mFKH2lv_eG9kQ4U5dIUiDcCXFrn4j0Z3arp3pt2w1aa_AzcDQQVuVoecI74wZ_OI7zaVcz6Ywjv1YwEgA58t9WLy8RktguZHtRG5SszvsbZs3JZbiyIXUA?purpose=inline',
      alt: 'Hotel front desk receptionist greeting guest',
      roleA: 'Student A: Receptionist (रिसेप्शनिस्ट)',
      roleB: 'Student B: Guest (मेहमान)',
      situation: 'A guest wants to book a room for two nights.',
      speakingTimeLimitSec: 180, // 2-3 minutes
      usefulSentences: [
        { english: 'Welcome to our hotel.', hindi: 'हमारे होटल में आपका स्वागत है।' },
        { english: 'I need a room for two nights.', hindi: 'मुझे दो रातों के लिए एक कमरा चाहिए।' },
        { english: 'Do you have a reservation?', hindi: 'क्या आपने आरक्षण कराया है?' },
        { english: 'What is the room charge?', hindi: 'कमरे का किराया कितना है?' },
        { english: 'Here is your room key.', hindi: 'यह लीजिए आपके कमरे की चाबी।' },
      ],
    },
    {
      id: 'rp_job',
      title: 'Roleplay 5: Job Interview (नौकरी का साक्षात्कार)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/ujsj43hplUvK90hcwffyb_F_HCtbvLSXaSb4AayYB3hwxBQoj-TrY3POxrSnzX5ivP_FdF5LMp1_r_baJenqaRVqm4ckJvdyHOflRpqWg3NAxpXqiG_HrJDH-AJU2R1ObnZ3HroZ9-SkVRvRJkf2rti3Y0M3IbxrCeaH82znv5Y?purpose=inline',
      alt: 'Professional job interview panel and applicant',
      roleA: 'Student A: Interviewer (साक्षात्कारकर्ता)',
      roleB: 'Student B: Candidate (उम्मीदवार)',
      situation: 'A candidate is attending an interview for an office assistant position.',
      speakingTimeLimitSec: 180, // 3 minutes
      usefulSentences: [
        { english: 'Tell me about yourself.', hindi: 'अपने बारे में बताइए।' },
        { english: 'What are your qualifications?', hindi: 'आपकी शैक्षणिक योग्यताएँ क्या हैं?' },
        { english: 'What are your strengths?', hindi: 'आपकी खूबियाँ क्या हैं?' },
        { english: 'I am a quick learner.', hindi: 'मैं जल्दी सीखता हूँ।' },
        { english: 'When can you join?', hindi: 'आप कब काम शुरू कर सकते हैं?' },
      ],
    },
    {
      id: 'rp_trip',
      title: 'Roleplay 6: Two Friends Planning a Trip (यात्रा की योजना)',
      imageUrl:
        'https://images.openai.com/static-rsc-4/JZcM0BYvLj5GY22wMrqOxy8c5ZXXMhCkea_vfSriz-m8VoIYrOvsjzoHr--RVGmPQLqHP3Kmjt2vve5BTAG8siSuML5wlmkrBJeUwTAST8pCOeZ-cPOZ6AGJg_8JdLGcOwwidLMKEcOsq1Ts9eu-oVPYERso9WxYpwN5yTZlmmc?purpose=inline',
      alt: 'Two friends sitting together planning travel itinerary',
      roleA: 'Student A: Friend 1',
      roleB: 'Student B: Friend 2',
      situation: 'Two friends are planning a weekend trip to Mussoorie.',
      speakingTimeLimitSec: 180, // 2-3 minutes
      usefulSentences: [
        { english: 'Where should we go this weekend?', hindi: 'हमें इस सप्ताहांत कहाँ जाना चाहिए?' },
        { english: "Let's go to Mussoorie.", hindi: 'चलो मसूरी चलते हैं।' },
        { english: 'How will we travel?', hindi: 'हम कैसे यात्रा करेंगे?' },
        { english: 'We can go by bus.', hindi: 'हम बस से जा सकते हैं।' },
        { english: 'What should we pack?', hindi: 'हमें क्या सामान पैक करना चाहिए?' },
      ],
    },
  ] as RoleplayActivity[],

  completionQuiz: {
    title: '6. Conversation Practice – Complete the Dialogue (संवाद पूरा करें)',
    subtitle: 'Fill in the missing words by choosing the correct option. 5 Questions • 5 Marks',
    totalQuestions: 5,
    questions: [
      {
        id: 1,
        promptSpeakerA: 'Hello! How are you?',
        promptSpeakerB: 'I am _____, thank you.',
        options: {
          A: 'fine',
          B: 'going',
          C: 'where',
          D: 'name',
        },
        correctAnswer: 'A',
        explanation: "'I am fine, thank you.' is the standard, natural response to 'How are you?'",
      },
      {
        id: 2,
        promptSpeakerA: 'What would you like to eat?',
        promptSpeakerB: 'I _____ like a sandwich.',
        options: {
          A: 'am',
          B: 'would',
          C: 'has',
          D: 'did',
        },
        correctAnswer: 'B',
        explanation: "'would like' is the polite modal phrase used to express a desire or request.",
      },
      {
        id: 3,
        promptSpeakerA: 'Where are you going?',
        promptSpeakerB: 'I am going _____ the market.',
        options: {
          A: 'at',
          B: 'on',
          C: 'to',
          D: 'by',
        },
        correctAnswer: 'C',
        explanation: "The preposition of direction used with movement verbs like 'going' is 'to' ('going to the market').",
      },
      {
        id: 4,
        promptSpeakerA: 'Can you help me?',
        promptSpeakerB: 'Yes, _____.',
        options: {
          A: 'yesterday',
          B: 'sure',
          C: 'never',
          D: 'goodbye',
        },
        correctAnswer: 'B',
        explanation: "'Yes, sure.' is the courteous and affirmative response when asked for help.",
      },
      {
        id: 5,
        promptSpeakerA: 'How much is this?',
        promptSpeakerB: 'It _____ ₹500.',
        options: {
          A: 'cost',
          B: 'costs',
          C: 'costing',
          D: 'is cost',
        },
        correctAnswer: 'B',
        explanation: "With the third-person singular subject 'It' in simple present tense, the verb takes 's': 'It costs ₹500.'",
      },
    ] as DialogueCompletionQuestion[],
  },
};

