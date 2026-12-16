// Formal Writing B2 Data (Level B2 Upper Intermediate)

export interface FormalVsInformalPair {
  id: number;
  formal: string;
  informal: string;
}

export interface ContractionPair {
  informal: string;
  formal: string;
}

export interface SlangPair {
  informal: string;
  formal: string;
}

export interface FormalWritingTypeSample {
  id: string;
  typeNumber: string;
  titleEnglish: string;
  titleHindi: string;
  purposeEnglish: string;
  purposeHindi: string;
  structure?: string[];
  sampleTitle: string;
  sampleEnglish: string;
  sampleHindi: string;
  keyTakeaways: string[];
}

export interface FormalPhraseItem {
  id: number;
  phrase: string;
  hindi: string;
  context: string;
}

export interface WritingPracticeTask {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  taskPromptEnglish: string;
  taskPromptHindi: string;
  suggestedWordCount: string;
  placeholderText: string;
  modelAnswer: string;
  modelAnswerHindi: string;
  checklist: string[];
}

export const FORMAL_WRITING_B2_DATA = {
  level: 'CEFR B2 · Upper Intermediate',
  unitId: 'b2_u05_formal_writing',
  title: 'Formal Writing',
  hindiTitle: 'औपचारिक लेखन',
  subheading: 'Master executive & official correspondence: professional emails, institutional applications, complaint letters, analytical reports, and formal public notices.',

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Formal Writing & Professional Correspondence Masterclass',
    hindiTitle: 'औपचारिक लेखन एवं व्यावसायिक पत्राचार मास्टरक्लास',
    description: 'Master structure, tone, formal greetings, sign-offs, clarity of intent, and polite assertion across professional emails, applications, complaints, and official reports.',
    primarySrc: '/videos/Formal Writing final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    durationText: '16:40 min',
    tag: 'Executive Correspondence',
  },

  // ── SECTION 1: WHAT IS FORMAL WRITING? ──
  explanation: {
    english: 'Formal writing is a style of writing used in professional, educational, and official situations. It follows proper grammar, polite language, and a clear structure. It avoids slang, informal words, and unnecessary short forms.',
    hindi: 'Formal Writing एक ऐसी लेखन शैली है जिसका उपयोग व्यावसायिक, शैक्षणिक और सरकारी या आधिकारिक कार्यों में किया जाता है। इसमें सही Grammar, विनम्र भाषा और स्पष्ट संरचना का उपयोग किया जाता है। इसमें Slang, अनौपचारिक शब्दों और अनावश्यक छोटे शब्दों का प्रयोग नहीं किया जाता।',
    examples: [
      { id: 1, english: 'Writing an application', hindi: 'आवेदन लिखना।' },
      { id: 2, english: 'Writing an official email', hindi: 'आधिकारिक ईमेल लिखना।' },
      { id: 3, english: 'Writing a complaint letter', hindi: 'शिकायत पत्र लिखना।' },
      { id: 4, english: 'Writing a report', hindi: 'रिपोर्ट लिखना।' },
      { id: 5, english: 'Writing a notice', hindi: 'सूचना लिखना।' },
      { id: 6, english: 'Writing a business letter', hindi: 'व्यावसायिक पत्र लिखना।' },
      { id: 7, english: 'Writing a request letter', hindi: 'अनुरोध पत्र लिखना।' },
    ],
  },

  // ── SECTION 2: FORMAL VS INFORMAL WRITING ──
  formalVsInformal: [
    { id: 1, formal: 'Dear Sir/Madam', informal: 'Hi' },
    { id: 2, formal: 'I am writing to request...', informal: 'I want to ask...' },
    { id: 3, formal: 'I would appreciate your help.', informal: 'Please help me.' },
    { id: 4, formal: 'I cannot attend the meeting.', informal: "I can't come to the meeting." },
    { id: 5, formal: 'Kindly provide the details.', informal: 'Send me the details.' },
    { id: 6, formal: 'Thank you for your consideration.', informal: 'Thanks a lot.' },
    { id: 7, formal: 'I apologise for the inconvenience.', informal: 'Sorry for the trouble.' },
  ] as FormalVsInformalPair[],

  rememberNotes: [
    {
      term: 'Formal Writing',
      definition: 'Professional and polite language. (व्यावसायिक और विनम्र भाषा।)',
    },
    {
      term: 'Informal Writing',
      definition: 'Friendly and casual language. (दोस्ताना और सामान्य बातचीत वाली भाषा।)',
    },
  ],

  // ── SECTION 3: IMPORTANT RULES OF FORMAL WRITING ──
  rules: {
    rule1: {
      titleEnglish: 'Rule 1: Use Polite Language',
      titleHindi: 'विनम्र भाषा का प्रयोग करें',
      incorrect: 'Give me the information.',
      correct: 'Kindly provide me with the information.',
      hindiCorrect: 'कृपया मुझे जानकारी प्रदान करें।',
    },
    rule2: {
      titleEnglish: 'Rule 2: Avoid Short Forms',
      titleHindi: 'छोटे शब्दों (Contractions) से बचें',
      contractions: [
        { informal: "Don't", formal: 'Do not' },
        { informal: "Can't", formal: 'Cannot' },
        { informal: "Won't", formal: 'Will not' },
        { informal: "I'm", formal: 'I am' },
        { informal: "We're", formal: 'We are' },
        { informal: "It's", formal: 'It is' },
        { informal: "Didn't", formal: 'Did not' },
      ] as ContractionPair[],
    },
    rule3: {
      titleEnglish: 'Rule 3: Avoid Slang',
      titleHindi: 'अनौपचारिक शब्दों से बचें',
      slangList: [
        { informal: 'Guys', formal: 'Students / Everyone' },
        { informal: 'Cool', formal: 'Excellent' },
        { informal: 'Wanna', formal: 'Want to' },
        { informal: 'Gonna', formal: 'Going to' },
        { informal: 'ASAP', formal: 'As soon as possible' },
        { informal: 'A lot of stuff', formal: 'Several things' },
      ] as SlangPair[],
    },
    rule4: {
      titleEnglish: 'Rule 4: Use Correct Grammar',
      titleHindi: 'सही व्याकरण का प्रयोग करें',
      incorrect: 'He do not attend the class.',
      correct: 'He does not attend the class.',
      hindiCorrect: 'वह कक्षा में उपस्थित नहीं होता है।',
    },
    rule5: {
      titleEnglish: 'Rule 5: Be Clear and Direct',
      titleHindi: 'स्पष्ट और सीधी भाषा का प्रयोग करें',
      guidance: 'Avoid writing unnecessarily long and convoluted sentences. (अनावश्यक रूप से बहुत लंबे वाक्य न लिखें।)',
      incorrect:
        'I am writing this letter because I just wanted to tell you that I have some problems regarding the class which I am not able to understand properly.',
      correct: 'I am writing to request clarification regarding the class.',
      hindiCorrect: 'मैं कक्षा के संबंध में स्पष्टीकरण का अनुरोध करने के लिए लिख रहा हूँ।',
    },
  },

  // ── SECTION 4: 5 COMMON TYPES OF FORMAL WRITING ──
  writingTypes: [
    {
      id: 'email',
      typeNumber: 'A',
      titleEnglish: 'Formal Email',
      titleHindi: 'औपचारिक ईमेल',
      purposeEnglish: 'Used for official communication with teachers, managers, companies, and institutions.',
      purposeHindi: 'शिक्षकों, प्रबंधकों, कंपनियों और संस्थानों के साथ आधिकारिक बातचीत के लिए इसका उपयोग किया जाता है।',
      structure: [
        '1. To – Receiver\'s email address (प्राप्तकर्ता का ईमेल पता)',
        '2. Subject – Email topic (ईमेल का विषय)',
        '3. Greeting – Formal salutation (अभिवादन)',
        '4. Introduction – Purpose of writing (परिचय)',
        '5. Main Body – Key message & details (मुख्य संदेश)',
        '6. Closing – Courteous sign-off (समापन)',
        '7. Name & Designation – Sender\'s identity (नाम एवं पद)',
      ],
      sampleTitle: 'Example: Request for Leave (छुट्टी का अनुरोध)',
      sampleEnglish:
        'Dear Sir/Madam,\n\nI am writing to request one day of leave on 10 November 2026 due to personal reasons.\n\nI kindly request you to grant me leave for the mentioned date. I will ensure that any pending work is completed after my return.\n\nThank you for your understanding.\n\nYours sincerely,\nRahul',
      sampleHindi:
        'आदरणीय महोदय/महोदया,\n\nमैं व्यक्तिगत कारणों से 10 नवंबर 2026 को एक दिन की छुट्टी का अनुरोध करने के लिए यह ईमेल लिख रहा हूँ।\n\nकृपया मुझे बताई गई तारीख के लिए छुट्टी प्रदान करें। वापस आने के बाद मैं अपना बचा हुआ कार्य पूरा कर दूँगा।\n\nआपकी समझ के लिए धन्यवाद।\n\nसादर,\nराहुल',
      keyTakeaways: ['Always provide a specific subject line', 'State the date and reason clearly', 'Assure coverage of missed duties'],
    },
    {
      id: 'application',
      typeNumber: 'B',
      titleEnglish: 'Formal Application',
      titleHindi: 'औपचारिक आवेदन',
      purposeEnglish: 'Used to request permission, leave, certificates, or other official support from authorities.',
      purposeHindi: 'अनुमति, छुट्टी, प्रमाण पत्र या अन्य आधिकारिक सहायता माँगने के लिए आवेदन लिखा जाता है।',
      sampleTitle: 'Example: Application for a Character Certificate (चरित्र प्रमाण पत्र हेतु आवेदन)',
      sampleEnglish:
        'To,\nThe Principal,\nABC College,\nDehradun.\n\nSubject: Application for Issuing a Character Certificate\n\nRespected Sir/Madam,\n\nI am a student of your college. I have successfully completed my course and require a character certificate for official purposes.\n\nTherefore, I kindly request you to issue my character certificate at the earliest.\n\nI shall be grateful for your support.\n\nYours obediently,\nRahul\nDate: 06 November 2026',
      sampleHindi:
        'सेवा में,\nप्रधानाचार्य,\nABC कॉलेज,\nदेहरादून।\n\nविषय: चरित्र प्रमाण पत्र जारी करने हेतु आवेदन।\n\nआदरणीय महोदय/महोदया,\n\nमैं आपके कॉलेज का विद्यार्थी हूँ। मैंने अपना पाठ्यक्रम सफलतापूर्वक पूरा कर लिया है और मुझे आधिकारिक कार्यों के लिए चरित्र प्रमाण पत्र की आवश्यकता है।\n\nअतः आपसे विनम्र अनुरोध है कि कृपया मेरा चरित्र प्रमाण पत्र जल्द से जल्द जारी करें।\n\nआपकी सहायता के लिए मैं आपका आभारी रहूँगा।\n\nआपका आज्ञाकारी,\nराहुल\nदिनांक: 06 नवंबर 2026',
      keyTakeaways: ['Include designated recipient and institutional address', 'Specify course details and purpose', 'Formal respectful closing ("Yours obediently / faithfully")'],
    },
    {
      id: 'complaint',
      typeNumber: 'C',
      titleEnglish: 'Complaint Letter',
      titleHindi: 'शिकायत पत्र',
      purposeEnglish: 'Used to report a problem, defect, or poor service and request a corrective solution.',
      purposeHindi: 'किसी समस्या की जानकारी देने और उसका समाधान माँगने के लिए शिकायत पत्र लिखा जाता है।',
      sampleTitle: 'Example: Complaint About Poor Internet Service (खराब इंटरनेट सेवा के संबंध में शिकायत)',
      sampleEnglish:
        'To,\nThe Customer Service Manager,\nABC Internet Services.\n\nSubject: Complaint Regarding Poor Internet Connectivity\n\nDear Sir/Madam,\n\nI am writing to complain about the poor internet connectivity in my area. The connection has been unstable for the last five days, causing difficulties in completing my work.\n\nI request you to investigate the issue and resolve it as soon as possible.\n\nI look forward to your prompt response.\n\nYours faithfully,\nRahul',
      sampleHindi:
        'सेवा में,\nग्राहक सेवा प्रबंधक,\nABC इंटरनेट सर्विसेज।\n\nविषय: खराब इंटरनेट कनेक्टिविटी के संबंध में शिकायत।\n\nआदरणीय महोदय/महोदया,\n\nमैं अपने क्षेत्र में खराब इंटरनेट कनेक्टिविटी की शिकायत करने के लिए यह पत्र लिख रहा हूँ। पिछले पाँच दिनों से इंटरनेट कनेक्शन ठीक से काम नहीं कर रहा है, जिससे मेरा काम पूरा करने में कठिनाई हो रही है।\n\nमेरा अनुरोध है कि कृपया इस समस्या की जाँच करें और जल्द से जल्द इसका समाधान करें।\n\nमुझे आपके शीघ्र उत्तर की प्रतीक्षा रहेगी।\n\nसादर,\nराहुल',
      keyTakeaways: ['Specify duration of the defect (last five days)', 'Politely demand an investigation and resolution', 'Maintain polite yet firm tone without hostile insults'],
    },
    {
      id: 'report',
      typeNumber: 'D',
      titleEnglish: 'Report Writing',
      titleHindi: 'रिपोर्ट लेखन',
      purposeEnglish: 'Used to present structured factual information about an event, activity, incident, or situation in an organised way.',
      purposeHindi: 'किसी कार्यक्रम, गतिविधि, घटना या परिस्थिति की जानकारी व्यवस्थित रूप से प्रस्तुत करने के लिए रिपोर्ट लिखी जाती है।',
      sampleTitle: 'Example: Report on a College Seminar (कॉलेज में आयोजित सेमिनार की रिपोर्ट)',
      sampleEnglish:
        'Report on a Seminar on Artificial Intelligence\nDate: 06 November 2026\n\nA seminar on Artificial Intelligence was organised at ABC College on 5 November 2026. The main objective was to introduce students to the basic concepts and applications of AI.\n\nThe seminar began with a welcome speech by the faculty coordinator. The speaker explained the role of AI in education, healthcare, business, and technology. Students also participated in an interactive discussion.\n\nThe seminar was informative and helped students understand the importance of Artificial Intelligence in modern life.\n\nReported by: Rahul\nDepartment: Information Technology',
      sampleHindi:
        'ABC कॉलेज में 5 नवंबर 2026 को आर्टिफिशियल इंटेलिजेंस पर एक सेमिनार आयोजित किया गया। इसका मुख्य उद्देश्य विद्यार्थियों को AI की मूल अवधारणाओं और उपयोगों से परिचित कराना था।\n\nसेमिनार की शुरुआत फैकल्टी कोऑर्डिनेटर के स्वागत भाषण से हुई। वक्ता ने शिक्षा, स्वास्थ्य, व्यवसाय और तकनीक में AI की भूमिका समझाई। विद्यार्थियों ने एक संवादात्मक चर्चा में भी भाग लिया।\n\nयह सेमिनार जानकारीपूर्ण रहा और इससे विद्यार्थियों को आधुनिक जीवन में आर्टिफिशियल इंटेलिजेंस का महत्व समझने में मदद मिली।\n\nरिपोर्टकर्ता: राहुल\nविभाग: सूचना प्रौद्योगिकी',
      keyTakeaways: ['Headline title and date stamp at the top', 'Objective stated in opening paragraph', 'Sequential breakdown of events and closing outcome'],
    },
    {
      id: 'notice',
      typeNumber: 'E',
      titleEnglish: 'Notice Writing',
      titleHindi: 'सूचना लेखन',
      purposeEnglish: 'Used to inform a target group about an upcoming event, meeting, competition, or urgent announcement.',
      purposeHindi: 'किसी कार्यक्रम, बैठक, प्रतियोगिता या महत्वपूर्ण घोषणा के बारे में लोगों को सूचित करने के लिए नोटिस लिखा जाता है।',
      sampleTitle: 'Example: Notice for a Debate Competition (वाद-विवाद प्रतियोगिता हेतु सूचना)',
      sampleEnglish:
        'ABC COLLEGE, DEHRADUN\n\nNOTICE\n\nDate: 06 November 2026\n\nSubject: Inter-College Debate Competition\n\nAll students are hereby informed that an inter-college debate competition will be organised on 15 November 2026 in the college auditorium at 11:00 AM.\n\nInterested students are requested to register their names with the English Department by 12 November 2026.\n\nFor further details, contact the English Department.\n\nRahul\nStudent Coordinator',
      sampleHindi:
        'ABC कॉलेज, देहरादून\n\nसूचना\n\nदिनांक: 06 नवंबर 2026\n\nविषय: अंतर-महाविद्यालय वाद-विवाद प्रतियोगिता।\n\nसभी विद्यार्थियों को सूचित किया जाता है कि 15 नवंबर 2026 को सुबह 11 बजे कॉलेज ऑडिटोरियम में एक अंतर-महाविद्यालय वाद-विवाद प्रतियोगिता आयोजित की जाएगी।\n\nइच्छुक विद्यार्थियों से अनुरोध है कि वे 12 नवंबर 2026 तक अंग्रेजी विभाग में अपने नाम दर्ज करवाएँ।\n\nअधिक जानकारी के लिए अंग्रेजी विभाग से संपर्क करें।\n\nराहुल\nविद्यार्थी समन्वयक',
      keyTakeaways: ['Organization name and NOTICE in caps', 'Specific date, time, and venue highlighted', 'Deadline for registration and point of contact'],
    },
  ] as FormalWritingTypeSample[],

  // ── SECTION 5: USEFUL FORMAL ENGLISH PHRASES ──
  phrases: [
    { id: 1, phrase: 'I would like to request...', hindi: 'मैं अनुरोध करना चाहूँगा...', context: 'Making a polite request' },
    { id: 2, phrase: 'I am writing to inform you...', hindi: 'मैं आपको सूचित करने के लिए लिख रहा हूँ...', context: 'Official notification' },
    { id: 3, phrase: 'I kindly request you to...', hindi: 'मैं आपसे विनम्र अनुरोध करता हूँ कि...', context: 'Formal plea or favor' },
    { id: 4, phrase: 'With due respect...', hindi: 'पूरे सम्मान के साथ...', context: 'Opening address to superiors' },
    { id: 5, phrase: 'I would appreciate your assistance.', hindi: 'मैं आपकी सहायता की सराहना करूँगा।', context: 'Requesting help politely' },
    { id: 6, phrase: 'Please find the attached document.', hindi: 'कृपया संलग्न दस्तावेज़ देखें।', context: 'Email attachment reference' },
    { id: 7, phrase: 'Thank you for your consideration.', hindi: 'आपके विचार करने के लिए धन्यवाद।', context: 'Application closing gratitude' },
    { id: 8, phrase: 'I look forward to your response.', hindi: 'मुझे आपके उत्तर की प्रतीक्षा रहेगी।', context: 'Expecting a reply' },
    { id: 9, phrase: 'I apologise for the inconvenience.', hindi: 'असुविधा के लिए मैं क्षमा चाहता हूँ।', context: 'Professional apology' },
    { id: 10, phrase: 'Yours sincerely', hindi: 'आपका विश्वासी / सादर', context: 'Standard formal sign-off' },
  ] as FormalPhraseItem[],

  // ── SECTION 6: 5 FORMAL WRITING PRACTICE TASKS ──
  practiceTasks: [
    {
      id: 1,
      slug: 'task1_email_extension',
      titleEnglish: 'Task 1: Formal Email',
      titleHindi: 'कार्य 1: औपचारिक ईमेल',
      taskPromptEnglish: 'Write an email to your teacher requesting an extension for submitting an assignment.',
      taskPromptHindi: 'अपने शिक्षक को असाइनमेंट जमा करने की तारीख बढ़ाने का अनुरोध करते हुए ईमेल लिखें।',
      suggestedWordCount: '60–100 words',
      placeholderText: 'Subject: Request for Extension - [Assignment Name]\n\nDear Professor [Name],\n\nI am writing to respectfully request an extension on...',
      modelAnswer:
        'Subject: Request for Assignment Submission Extension - Economics\n\nDear Professor Sharma,\n\nI hope this email finds you well. I am writing to respectfully request a short extension of two days for the submission of the Economics assignment, originally scheduled for 10 November 2026.\n\nDue to unexpected illness over the weekend, I was unable to complete the data analysis section on time. I have already drafted the theoretical framework and require forty-eight additional hours to ensure the work meets academic standards.\n\nI would be extremely grateful if you could grant me an extension until 12 November 2026.\n\nThank you for your kind consideration.\n\nYours sincerely,\nRahul Verma\nRoll No: 24, B.A. Economics',
      modelAnswerHindi:
        'विषय: असाइनमेंट सबमिशन तारीख बढ़ाने हेतु अनुरोध - अर्थशास्त्र\n\nआदरणीय प्रोफेसर शर्मा,\n\nआशा है आप सकुशल होंगे। मैं 10 नवंबर 2026 को देय अर्थशास्त्र असाइनमेंट के लिए दो दिन की समय सीमा बढ़ाने का विनम्र अनुरोध करने हेतु यह ईमेल लिख रहा हूँ। सप्ताहांत में अस्वस्थता के कारण डेटा विश्लेषण का काम समय पर पूरा नहीं हो सका। कृपया मुझे 12 नवंबर तक का समय देने की कृपा करें। आपके विचार हेतु धन्यवाद।\n\nसादर,\nराहुल वर्मा',
      checklist: ['Clear subject line with course name', 'Polite greeting', 'Explicit reason for delay', 'Exact proposed new deadline', 'Professional closing with Roll No.'],
    },
    {
      id: 2,
      slug: 'task2_application_competition',
      titleEnglish: 'Task 2: Formal Application',
      titleHindi: 'कार्य 2: औपचारिक आवेदन',
      taskPromptEnglish: 'Write an application to your principal requesting permission to organise an English-speaking competition.',
      taskPromptHindi: 'अपने प्रधानाचार्य को अंग्रेजी बोलने की प्रतियोगिता आयोजित करने की अनुमति माँगते हुए आवेदन लिखें।',
      suggestedWordCount: '80–120 words',
      placeholderText: 'To,\nThe Principal,\n[College Name]\n\nSubject: Permission to Organise English-Speaking Competition\n\nRespected Sir/Madam,\n\n...',
      modelAnswer:
        'To,\nThe Principal,\nABC College,\nDehradun.\n\nSubject: Permission to Organise Inter-Departmental English-Speaking Competition\n\nRespected Sir,\n\nWith due respect, I wish to state that the Literary Society of our college wishes to organise an Inter-Departmental English-Speaking Competition on 20 November 2026 in the Seminar Hall.\n\nThe objective of this event is to encourage students to overcome public speaking anxiety and enhance their oral communication skills. Faculty members from the English Department have graciously consented to adjudicate the contest.\n\nTherefore, I kindly request you to grant permission for organising this competition and sanction the use of the Seminar Hall from 10:00 AM to 1:00 PM.\n\nWe shall be deeply grateful for your encouragement.\n\nYours obediently,\nRahul Verma\nPresident, Literary Society\nDate: 06 November 2026',
      modelAnswerHindi:
        'सेवा में,\nप्रधानाचार्य,\nABC कॉलेज, देहरादून।\n\nविषय: अंतर-विभागीय अंग्रेजी बोलने की प्रतियोगिता आयोजित करने की अनुमति हेतु।\n\nआदरणीय महोदय,\n\nसविनय निवेदन है कि हमारी कॉलेज की लिटरेरी सोसाइटी 20 नवंबर 2026 को सेमिनार हॉल में अंग्रेजी भाषण प्रतियोगिता आयोजित करना चाहती है। इसका उद्देश्य विद्यार्थियों के सार्वजनिक बोलने के झिझक को दूर करना है। अतः आपसे अनुरोध है कि प्रतियोगिता आयोजित करने एवं हॉल उपयोग की अनुमति प्रदान करें।\n\nआपका आज्ञाकारी,\nराहुल वर्मा',
      checklist: ['Formal layout with recipient address', 'Clear event purpose and objective', 'Specific date, time, and venue request', 'Yours obediently sign-off'],
    },
    {
      id: 3,
      slug: 'task3_complaint_cleanliness',
      titleEnglish: 'Task 3: Complaint Letter',
      titleHindi: 'कार्य 3: शिकायत पत्र',
      taskPromptEnglish: 'Write a complaint letter to the municipal authority about poor cleanliness in your locality.',
      taskPromptHindi: 'अपने क्षेत्र में खराब सफाई व्यवस्था के बारे में नगर निगम को शिकायत पत्र लिखें।',
      suggestedWordCount: '80–120 words',
      placeholderText: 'To,\nThe Municipal Commissioner,\n[City Name]\n\nSubject: Complaint Regarding Poor Cleanliness in [Locality]\n\nDear Sir/Madam,\n\n...',
      modelAnswer:
        'To,\nThe Municipal Commissioner,\nMunicipal Corporation of Dehradun,\nDehradun.\n\nSubject: Complaint Regarding Inadequate Sanitation and Waste Clearance in Sector 4\n\nDear Sir/Madam,\n\nI am writing to draw your urgent attention to the deteriorating cleanliness conditions in Sector 4, Rajpur Road. For the past two weeks, garbage has not been collected regularly from the designated bins, leading to severe overflow onto the main street.\n\nThis accumulating waste has produced a foul odor and created a hazardous breeding ground for mosquitoes, posing serious health risks to local residents and school children. Despite multiple verbal requests to the local sanitation inspector, no action has been taken.\n\nI kindly request you to deploy a sanitation team to clear the area immediately and ensure regular daily waste collection.\n\nI look forward to your prompt intervention.\n\nYours faithfully,\nRahul Verma\nResident, Sector 4\nDate: 06 November 2026',
      modelAnswerHindi:
        'सेवा में,\nनगर आयुक्त,\nनगर निगम देहरादून।\n\nविषय: सेक्टर 4 में खराब सफाई व्यवस्था एवं कचरे के संबंध में शिकायत।\n\nआदरणीय महोदय,\n\nमैं सेक्टर 4 में पिछले दो सप्ताह से कचरा न उठने और फैलती गंदगी की ओर आपका ध्यान आकर्षित करना चाहता हूँ। इससे बदबू और मच्छरों का प्रकोप बढ़ गया है। अतः आपसे अनुरोध है कि तुरंत सफाई टीम भेजकर दैनिक कचरा उठाव सुनिश्चित करें।\n\nभवदीय,\nराहुल वर्मा',
      checklist: ['Addressed to Municipal Commissioner', 'Precise locality mentioned', 'Specific health hazards noted', 'Action requested politely and firmly'],
    },
    {
      id: 4,
      slug: 'task4_report_annual_function',
      titleEnglish: 'Task 4: Report Writing',
      titleHindi: 'कार्य 4: रिपोर्ट लेखन',
      taskPromptEnglish: 'Write a report about a college annual function.',
      taskPromptHindi: 'कॉलेज के वार्षिक समारोह के बारे में एक रिपोर्ट लिखें।',
      suggestedWordCount: '100–140 words',
      placeholderText: 'Report on College Annual Function 2026\nDate: [Date]\n\nABC College celebrated its Annual Day Function on...',
      modelAnswer:
        'Report on Annual Cultural Function 2026\nDate: 06 November 2026\n\nABC College celebrated its 25th Annual Cultural Day on 4 November 2026 with immense enthusiasm in the main auditorium. The theme of this year\'s celebration was "Harmony in Diversity."\n\nThe ceremony commenced at 10:00 AM with the ceremonial lighting of the lamp by the Chief Guest, Dr. S. K. Joshi, Vice Chancellor of the State University. The Principal delivered the welcome address, presenting the college\'s academic and sports achievements over the past year.\n\nThe formal address was followed by vibrant cultural performances, including classical dances, a patriotic musical medley, and an insightful one-act theatrical play on digital awareness. The Chief Guest conferred trophies and merit certificates upon academic toppers.\n\nThe celebration concluded with the National Anthem and vote of thanks by the Student Union Secretary.\n\nReported by: Rahul Verma\nCultural Secretary, ABC College',
      modelAnswerHindi:
        'वार्षिक सांस्कृतिक समारोह 2026 की रिपोर्ट\nदिनांक: 06 नवंबर 2026\n\nABC कॉलेज ने 4 नवंबर 2026 को मुख्य सभागार में अपना 25वां वार्षिक दिवस समारोह मनाया। कार्यक्रम की शुरुआत मुख्य अतिथि द्वारा दीप प्रज्ज्वलन से हुई। इसके बाद शास्त्रीय नृत्य, संगीत और नाटक की प्रस्तुतियाँ हुईं। मेधावी विद्यार्थियों को पुरस्कार दिए गए और राष्ट्रगान के साथ समारोह संपन्न हुआ।\n\nरिपोर्टकर्ता: राहुल वर्मा\nसांस्कृतिक सचिव',
      checklist: ['Heading and date at top', 'Chief guest and theme mentioned', 'Sequential timeline of events', 'Reporter name and designation at end'],
    },
    {
      id: 5,
      slug: 'task5_notice_blood_donation',
      titleEnglish: 'Task 5: Notice Writing',
      titleHindi: 'कार्य 5: सूचना लेखन',
      taskPromptEnglish: 'Write a notice informing students about an upcoming blood donation camp.',
      taskPromptHindi: 'विद्यार्थियों को आने वाले रक्तदान शिविर के बारे में सूचित करते हुए एक नोटिस लिखें।',
      suggestedWordCount: '50–80 words',
      placeholderText: 'ABC COLLEGE, DEHRADUN\n\nNOTICE\n\nDate: [Date]\nSubject: Blood Donation Camp\n\nAll students are hereby informed that...',
      modelAnswer:
        'ABC COLLEGE, DEHRADUN\n\nNOTICE\n\nDate: 06 November 2026\n\nSubject: Annual Voluntary Blood Donation Camp\n\nAll students and faculty members are hereby informed that the Red Cross Youth Wing of our college is organising a Voluntary Blood Donation Camp in collaboration with the District Red Cross Society.\n\nDetails of the camp are as follows:\n• Date: 14 November 2026\n• Time: 9:30 AM to 3:30 PM\n• Venue: College Gymnasium Hall\n\nDonors must be at least 18 years of age and in good general health. Refreshments and donor recognition certificates will be provided to all volunteers. Interested students can register at the Student Help Desk by 12 November 2026.\n\nDonate blood and save lives!\n\nRahul Verma\nStudent Coordinator, Red Cross Youth Wing',
      modelAnswerHindi:
        'ABC कॉलेज, देहरादून\n\nसूचना\n\nदिनांक: 06 नवंबर 2026\n\nविषय: स्वैच्छिक रक्तदान शिविर\n\nसभी विद्यार्थियों और शिक्षकों को सूचित किया जाता है कि 14 नवंबर 2026 को कॉलेज जिमनेजियम हॉल में सुबह 9:30 से 3:30 बजे तक रक्तदान शिविर का आयोजन किया जा रहा है। 18 वर्ष से अधिक आयु के स्वस्थ विद्यार्थी 12 नवंबर तक अपना पंजीकरण करा सकते हैं। सभी रक्तदाताओं को प्रमाण पत्र व अल्पाहार दिया जाएगा।\n\nराहुल वर्मा\nविद्यार्थी समन्वयक',
      checklist: ['Institution name and NOTICE heading in capital', 'Date, time, venue bulleted clearly', 'Eligibility criteria (18+ age)', 'Inspiring slogan and signatory at end'],
    },
  ] as WritingPracticeTask[],
};

