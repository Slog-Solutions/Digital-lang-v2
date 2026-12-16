export interface ReadingQuestionOption {
  key: 'A' | 'B' | 'C' | 'D';
  english: string;
  hindi: string;
}

export interface ReadingQuestion {
  id: number;
  questionNumber: number;
  questionEnglish: string;
  questionHindi: string;
  options: ReadingQuestionOption[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanationEnglish: string;
  explanationHindi: string;
}

export interface ReadingExercise {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  category: string;
  wordCount: number;
  englishPassage: string;
  hindiTranslation: string;
  keyVocabulary: { word: string; meaningHindi: string; example: string }[];
  readingTips: string[];
  questions: ReadingQuestion[];
}

export interface ReadingComprehensionData {
  unitId: string;
  title: string;
  hindiTitle: string;
  level: string;
  subtitle: string;
  video: {
    title: string;
    description: string;
    filename: string;
    primarySrc: string;
    secondarySrc: string;
    fallbackSrc: string;
  };
  readingStrategies: {
    name: string;
    description: string;
  }[];
  exercises: ReadingExercise[];
}

export const READING_COMPREHENSION_B1_DATA: ReadingComprehensionData = {
  unitId: 'b1_u05_reading_comp',
  title: 'Reading Comprehension',
  hindiTitle: 'पठन बोध कौशल',
  level: 'Level B1 Intermediate',
  subtitle: 'Master analytical reading, skimming, scanning, context-clue decoding, and 50 bilingual comprehension questions across 10 real-world topics.',

  video: {
    title: 'Reading Comprehension Masterclass',
    description: 'Learn proven techniques for skimming main ideas, scanning for targeted keywords, inferring implied meanings, and achieving 100% accuracy in reading tests.',
    filename: 'Reading Comprehension final.mp4',
    primarySrc: '/videos/Reading Comprehension final.mp4',
    secondarySrc: '/videos/reading_comprehension_final.mp4',
    fallbackSrc: '/data/video/Reading Comprehension final.mp4',
  },

  readingStrategies: [
    {
      name: 'Skimming (सरसरी नज़र से पढ़ना)',
      description: 'Quickly read the first and last sentences of each paragraph to grasp the general topic and core message before diving into details.',
    },
    {
      name: 'Scanning (विशिष्ट जानकारी खोजना)',
      description: 'Move your eyes quickly across the text looking for specific keywords, numbers, names, or dates mentioned in the question.',
    },
    {
      name: 'Context Clues (संदर्भ से अर्थ समझना)',
      description: 'Guess the meaning of unfamiliar words by looking at surrounding words and sentences without reaching for a dictionary.',
    },
    {
      name: 'Elimination Method (गलत विकल्प हटाना)',
      description: 'Eliminate options that contradict the passage or introduce outside facts not mentioned in the text.',
    },
  ],

  exercises: [
    /* ─────────────────────────────────────────────────────────────
       EXERCISE 1: Time Management (समय प्रबंधन)
       ───────────────────────────────────────────────────────────── */
    {
      id: 1,
      slug: 'time-management',
      titleEnglish: 'Time Management',
      titleHindi: 'समय प्रबंधन',
      category: 'Productivity & Habits',
      wordCount: 104,
      englishPassage: `Time management is an important skill in everyday life. Students often have many responsibilities, such as attending classes, completing homework, preparing for examinations, and participating in activities. Without proper planning, they may feel stressed and unable to complete their work on time.

One effective way to manage time is to prepare a daily schedule. Students should identify their most important tasks and complete them first. Taking short breaks between study sessions can also improve concentration. However, wasting too much time on mobile phones and social media can reduce productivity.

Good time management does not mean working all day. It means using available time wisely and maintaining a balance between work, rest, and personal activities.`,
      hindiTranslation: `समय प्रबंधन दैनिक जीवन का एक महत्वपूर्ण कौशल है। विद्यार्थियों की कई जिम्मेदारियाँ होती हैं, जैसे कक्षाओं में जाना, गृहकार्य पूरा करना, परीक्षाओं की तैयारी करना और अन्य गतिविधियों में भाग लेना। उचित योजना के बिना वे तनाव महसूस कर सकते हैं और अपना काम समय पर पूरा नहीं कर पाते।

समय का प्रबंधन करने का एक प्रभावी तरीका दैनिक समय-सारणी बनाना है। विद्यार्थियों को अपने सबसे महत्वपूर्ण कार्यों की पहचान करनी चाहिए और उन्हें पहले पूरा करना चाहिए। पढ़ाई के बीच छोटे-छोटे ब्रेक लेने से एकाग्रता भी बेहतर होती है। हालाँकि, मोबाइल फोन और सोशल मीडिया पर बहुत अधिक समय बिताने से कार्यक्षमता कम हो सकती है।

अच्छे समय प्रबंधन का अर्थ पूरे दिन काम करना नहीं है। इसका अर्थ है उपलब्ध समय का सही उपयोग करना और काम, आराम तथा व्यक्तिगत गतिविधियों के बीच संतुलन बनाए रखना।`,
      keyVocabulary: [
        { word: 'Responsibilities', meaningHindi: 'जिम्मेदारियाँ', example: 'Students have many responsibilities at school.' },
        { word: 'Concentration', meaningHindi: 'एकाग्रता / ध्यान', example: 'Taking short breaks improves concentration.' },
        { word: 'Productivity', meaningHindi: 'कार्यक्षमता / उत्पादकता', example: 'Social media can reduce student productivity.' },
      ],
      readingTips: [
        'Notice the definition of good time management in the concluding paragraph.',
        'Focus on what reduces productivity versus what improves concentration.',
      ],
      questions: [
        {
          id: 101,
          questionNumber: 1,
          questionEnglish: 'What is the main idea of the passage?',
          questionHindi: 'इस अनुच्छेद का मुख्य विचार क्या है?',
          options: [
            { key: 'A', english: 'Importance of time management', hindi: 'समय प्रबंधन का महत्व' },
            { key: 'B', english: 'Importance of mobile phones', hindi: 'मोबाइल फोन का महत्व' },
            { key: 'C', english: 'Importance of sports', hindi: 'खेलों का महत्व' },
            { key: 'D', english: 'Importance of holidays', hindi: 'छुट्टियों का महत्व' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The passage explains how time management helps students balance responsibilities, reduce stress, and maintain productivity.',
          explanationHindi: 'अनुच्छेद बताता है कि समय प्रबंधन विद्यार्थियों को तनाव कम करने और जिम्मेदारियों को संतुलित करने में कैसे मदद करता है।',
        },
        {
          id: 102,
          questionNumber: 2,
          questionEnglish: 'What should students prepare to manage time?',
          questionHindi: 'समय प्रबंधन के लिए विद्यार्थियों को क्या बनाना चाहिए?',
          options: [
            { key: 'A', english: 'A daily schedule', hindi: 'दैनिक समय-सारणी' },
            { key: 'B', english: 'A shopping list', hindi: 'खरीदारी की सूची' },
            { key: 'C', english: 'A travel plan', hindi: 'यात्रा योजना' },
            { key: 'D', english: 'A phone list', hindi: 'फोन सूची' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The text directly states: "One effective way to manage time is to prepare a daily schedule."',
          explanationHindi: 'अनुच्छेद में स्पष्ट लिखा है कि समय प्रबंधन का एक प्रभावी तरीका दैनिक समय-सारणी बनाना है।',
        },
        {
          id: 103,
          questionNumber: 3,
          questionEnglish: 'What can improve concentration?',
          questionHindi: 'एकाग्रता किससे बेहतर हो सकती है?',
          options: [
            { key: 'A', english: 'Watching television', hindi: 'टीवी देखना' },
            { key: 'B', english: 'Taking short breaks', hindi: 'छोटे ब्रेक लेना' },
            { key: 'C', english: 'Using social media', hindi: 'सोशल मीडिया का उपयोग' },
            { key: 'D', english: 'Sleeping during class', hindi: 'कक्षा में सोना' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Paragraph 2 mentions: "Taking short breaks between study sessions can also improve concentration."',
          explanationHindi: 'दूसरे पैराग्राफ में कहा गया है कि पढ़ाई के बीच छोटे-छोटे ब्रेक लेने से एकाग्रता बेहतर होती है।',
        },
        {
          id: 104,
          questionNumber: 4,
          questionEnglish: 'What can reduce productivity?',
          questionHindi: 'कार्यक्षमता किससे कम हो सकती है?',
          options: [
            { key: 'A', english: 'Planning tasks', hindi: 'कार्यों की योजना बनाना' },
            { key: 'B', english: 'Completing homework', hindi: 'गृहकार्य पूरा करना' },
            { key: 'C', english: 'Excessive social media use', hindi: 'सोशल मीडिया का अत्यधिक उपयोग' },
            { key: 'D', english: 'Taking short breaks', hindi: 'छोटे ब्रेक लेना' },
          ],
          correctKey: 'C',
          explanationEnglish: 'The text highlights that wasting excessive time on mobile phones and social media lowers productivity.',
          explanationHindi: 'अनुच्छेद बताता है कि सोशल मीडिया और फोन पर अधिक समय बर्बाद करने से कार्यक्षमता घट जाती है।',
        },
        {
          id: 105,
          questionNumber: 5,
          questionEnglish: 'Good time management means:',
          questionHindi: 'अच्छे समय प्रबंधन का अर्थ है:',
          options: [
            { key: 'A', english: 'Working all day', hindi: 'पूरे दिन काम करना' },
            { key: 'B', english: 'Avoiding rest', hindi: 'आराम से बचना' },
            { key: 'C', english: 'Using time wisely', hindi: 'समय का समझदारी से उपयोग करना' },
            { key: 'D', english: 'Doing everything at once', hindi: 'सभी काम एक साथ करना' },
          ],
          correctKey: 'C',
          explanationEnglish: 'The final sentence states it means using available time wisely and keeping a balance between work, rest, and personal life.',
          explanationHindi: 'अंतिम वाक्य स्पष्ट करता है कि इसका अर्थ उपलब्ध समय का समझदारी से उपयोग करना और संतुलन बनाए रखना है।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 2: The Power of Small Habits (छोटी आदतों की शक्ति)
       ───────────────────────────────────────────────────────────── */
    {
      id: 2,
      slug: 'small-habits',
      titleEnglish: 'The Power of Small Habits',
      titleHindi: 'छोटी आदतों की शक्ति',
      category: 'Self Improvement',
      wordCount: 111,
      englishPassage: `Many people believe that success comes from making big changes in life. However, small habits can also create significant results over time. Reading ten pages every day, walking for twenty minutes, or learning five new English words daily may appear insignificant. But when these activities are repeated regularly, they gradually improve knowledge, health, and confidence.

The biggest challenge is not starting a habit but maintaining it. People often lose motivation when they do not see immediate results. Therefore, it is important to set realistic goals and remain consistent.

Small improvements may not be noticeable every day, but they can produce remarkable changes over months and years. Success is often the result of regular effort rather than sudden achievement.`,
      hindiTranslation: `कई लोग मानते हैं कि जीवन में सफलता बड़े बदलाव करने से मिलती है। हालाँकि, छोटी-छोटी आदतें भी समय के साथ बड़े परिणाम दे सकती हैं। प्रतिदिन दस पन्ने पढ़ना, बीस मिनट टहलना या रोज़ पाँच नए अंग्रेज़ी शब्द सीखना बहुत छोटा काम लग सकता है। लेकिन जब इन गतिविधियों को नियमित रूप से किया जाता है, तो वे धीरे-धीरे ज्ञान, स्वास्थ्य और आत्मविश्वास में सुधार करती हैं।

सबसे बड़ी चुनौती किसी आदत को शुरू करना नहीं, बल्कि उसे बनाए रखना है। जब लोगों को तुरंत परिणाम नहीं दिखाई देते, तो वे अक्सर अपना उत्साह खो देते हैं। इसलिए वास्तविक लक्ष्य निर्धारित करना और नियमित बने रहना महत्वपूर्ण है।

छोटे सुधार हर दिन दिखाई नहीं देते, लेकिन वे महीनों और वर्षों में उल्लेखनीय बदलाव ला सकते हैं। सफलता अक्सर अचानक मिलने वाली उपलब्धि के बजाय लगातार किए गए प्रयासों का परिणाम होती है।`,
      keyVocabulary: [
        { word: 'Significant', meaningHindi: 'महत्वपूर्ण / बड़े', example: 'Small habits produce significant results over time.' },
        { word: 'Maintaining', meaningHindi: 'बनाए रखना / जारी रखना', example: 'Maintaining a daily habit requires self-discipline.' },
        { word: 'Consistent', meaningHindi: 'नियमित / निरंतर', example: 'Remaining consistent is key to building fluency.' },
      ],
      readingTips: [
        'Notice the contrast between "starting a habit" and "maintaining it".',
        'Look at the examples of small habits provided in the first paragraph.',
      ],
      questions: [
        {
          id: 201,
          questionNumber: 1,
          questionEnglish: 'What is the main message of the passage?',
          questionHindi: 'अनुच्छेद का मुख्य संदेश क्या है?',
          options: [
            { key: 'A', english: 'Small habits can create big results.', hindi: 'छोटी आदतें बड़े परिणाम दे सकती हैं।' },
            { key: 'B', english: 'Only big changes matter.', hindi: 'केवल बड़े बदलाव महत्वपूर्ण हैं।' },
            { key: 'C', english: 'Success comes without effort.', hindi: 'बिना प्रयास के सफलता मिलती है।' },
            { key: 'D', english: 'Habits are unnecessary.', hindi: 'आदतें आवश्यक नहीं हैं।' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The passage shows that minor daily actions accumulate into major knowledge, health, and confidence gains.',
          explanationHindi: 'अनुच्छेद साबित करता है कि रोज़ की छोटी आदतें समय के साथ बहुत बड़े और सकारात्मक परिणाम लाती हैं।',
        },
        {
          id: 202,
          questionNumber: 2,
          questionEnglish: 'What is the biggest challenge in developing a habit?',
          questionHindi: 'आदत विकसित करने में सबसे बड़ी चुनौती क्या है?',
          options: [
            { key: 'A', english: 'Buying books', hindi: 'किताबें खरीदना' },
            { key: 'B', english: 'Maintaining it', hindi: 'उसे बनाए रखना' },
            { key: 'C', english: 'Finding friends', hindi: 'दोस्त ढूँढना' },
            { key: 'D', english: 'Spending money', hindi: 'पैसे खर्च करना' },
          ],
          correctKey: 'B',
          explanationEnglish: 'The author explicitly writes: "The biggest challenge is not starting a habit but maintaining it."',
          explanationHindi: 'लेखक ने साफ लिखा है कि सबसे बड़ी चुनौती आदत को शुरू करना नहीं, बल्कि उसे बनाए रखना है।',
        },
        {
          id: 203,
          questionNumber: 3,
          questionEnglish: 'Why do people sometimes lose motivation?',
          questionHindi: 'लोग कभी-कभी उत्साह क्यों खो देते हैं?',
          options: [
            { key: 'A', english: 'They see too many results.', hindi: 'उन्हें बहुत अधिक परिणाम दिखाई देते हैं।' },
            { key: 'B', english: 'They get immediate success.', hindi: 'उन्हें तुरंत सफलता मिलती है।' },
            { key: 'C', english: 'They do not see immediate results.', hindi: 'उन्हें तुरंत परिणाम नहीं दिखते।' },
            { key: 'D', english: 'They have too much free time.', hindi: 'उनके पास बहुत खाली समय होता है।' },
          ],
          correctKey: 'C',
          explanationEnglish: 'Paragraph 2 highlights that motivation drops when immediate changes are not visible.',
          explanationHindi: 'दूसरे पैराग्राफ में बताया गया है कि जब लोगों को तुरंत परिणाम नहीं दिखाई देते, तो वे उत्साह खो देते हैं।',
        },
        {
          id: 204,
          questionNumber: 4,
          questionEnglish: 'Which is an example of a small habit?',
          questionHindi: 'छोटी आदत का उदाहरण कौन-सा है?',
          options: [
            { key: 'A', english: 'Learning five new words daily', hindi: 'प्रतिदिन पाँच नए शब्द सीखना' },
            { key: 'B', english: 'Avoiding all activities', hindi: 'सभी गतिविधियों से बचना' },
            { key: 'C', english: 'Sleeping throughout the day', hindi: 'पूरे दिन सोना' },
            { key: 'D', english: 'Stopping reading', hindi: 'पढ़ना बंद करना' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Learning 5 new words, reading 10 pages, or walking 20 minutes are the cited examples of small habits.',
          explanationHindi: 'प्रतिदिन 5 नए शब्द सीखना, 10 पन्ने पढ़ना या 20 मिनट टहलना छोटी आदतों के उदाहरण हैं।',
        },
        {
          id: 205,
          questionNumber: 5,
          questionEnglish: 'According to the passage, success is often the result of:',
          questionHindi: 'अनुच्छेद के अनुसार सफलता अक्सर किसका परिणाम होती है?',
          options: [
            { key: 'A', english: 'Luck only', hindi: 'केवल भाग्य' },
            { key: 'B', english: 'Sudden achievement', hindi: 'अचानक उपलब्धि' },
            { key: 'C', english: 'Regular effort', hindi: 'नियमित प्रयास' },
            { key: 'D', english: 'Expensive resources', hindi: 'महंगे साधन' },
          ],
          correctKey: 'C',
          explanationEnglish: 'The concluding sentence underscores: "Success is often the result of regular effort rather than sudden achievement."',
          explanationHindi: 'अंतिम वाक्य बताता है कि सफलता अचानक उपलब्धि के बजाय नियमित और निरंतर प्रयासों का परिणाम होती है।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 3: A Small Business with a Big Dream (बड़े सपने वाला छोटा व्यवसाय)
       ───────────────────────────────────────────────────────────── */
    {
      id: 3,
      slug: 'small-business',
      titleEnglish: 'A Small Business with a Big Dream',
      titleHindi: 'बड़े सपने वाला छोटा व्यवसाय',
      category: 'Entrepreneurship & Career',
      wordCount: 122,
      englishPassage: `Ravi lived in a small town where employment opportunities were limited. After completing his graduation, he struggled to find a suitable job. Instead of waiting endlessly, he decided to start a small business selling handmade products.

Initially, Ravi faced several difficulties. He had limited money, very few customers, and little knowledge of marketing. To promote his products, he started using social media and shared photographs of his work. He also asked his customers for feedback and improved the quality of his products.

After several months, his business started growing. Customers from nearby cities began placing orders. Ravi understood that patience, creativity, and customer satisfaction were essential for business success.

Today, he encourages young people to explore entrepreneurship and create employment opportunities instead of depending entirely on traditional jobs.`,
      hindiTranslation: `रवि एक छोटे शहर में रहता था, जहाँ रोजगार के अवसर सीमित थे। स्नातक की पढ़ाई पूरी करने के बाद उसे एक उपयुक्त नौकरी ढूँढने में कठिनाई हुई। लगातार प्रतीक्षा करने के बजाय उसने हस्तनिर्मित उत्पाद बेचने का एक छोटा व्यवसाय शुरू करने का निर्णय लिया।

शुरुआत में रवि को कई कठिनाइयों का सामना करना पड़ा। उसके पास सीमित पैसे थे, ग्राहक बहुत कम थे और मार्केटिंग का ज्ञान भी कम था। अपने उत्पादों का प्रचार करने के लिए उसने सोशल मीडिया का उपयोग शुरू किया और अपने काम की तस्वीरें साझा कीं। उसने ग्राहकों से सुझाव भी माँगे और अपने उत्पादों की गुणवत्ता में सुधार किया।

कई महीनों बाद उसका व्यवसाय बढ़ने लगा। आसपास के शहरों से भी ग्राहक ऑर्डर देने लगे। रवि ने समझा कि व्यवसाय की सफलता के लिए धैर्य, रचनात्मकता और ग्राहकों की संतुष्टि आवश्यक हैं।

आज वह युवाओं को उद्यमिता अपनाने और केवल पारंपरिक नौकरियों पर निर्भर रहने के बजाय रोजगार के अवसर पैदा करने के लिए प्रोत्साहित करता है।`,
      keyVocabulary: [
        { word: 'Entrepreneurship', meaningHindi: 'उद्यमिता / स्वरोजगार', example: 'Ravi inspires youth to explore entrepreneurship.' },
        { word: 'Feedback', meaningHindi: 'प्रतिक्रिया / सुझाव', example: 'Customer feedback helped him improve product quality.' },
        { word: 'Opportunities', meaningHindi: 'अवसर', example: 'Employment opportunities were limited in his hometown.' },
      ],
      readingTips: [
        'Track the chronological progression: struggle -> initiative -> challenges -> solution -> outcome.',
        'Identify what promotional tool turned his business around.',
      ],
      questions: [
        {
          id: 301,
          questionNumber: 1,
          questionEnglish: 'Why did Ravi start his own business?',
          questionHindi: 'रवि ने अपना व्यवसाय क्यों शुरू किया?',
          options: [
            { key: 'A', english: 'He wanted to travel.', hindi: 'वह यात्रा करना चाहता था।' },
            { key: 'B', english: 'He struggled to find a suitable job.', hindi: 'उसे उपयुक्त नौकरी नहीं मिल रही थी।' },
            { key: 'C', english: 'He wanted to leave his town.', hindi: 'वह अपना शहर छोड़ना चाहता था।' },
            { key: 'D', english: 'He disliked handmade products.', hindi: 'उसे हस्तनिर्मित उत्पाद पसंद नहीं थे।' },
          ],
          correctKey: 'B',
          explanationEnglish: 'The passage notes: "After completing his graduation, he struggled to find a suitable job. Instead of waiting endlessly, he decided to start a small business..."',
          explanationHindi: 'अनुच्छेद में लिखा है कि स्नातक के बाद उपयुक्त नौकरी न मिलने पर उसने अपना व्यवसाय शुरू किया।',
        },
        {
          id: 302,
          questionNumber: 2,
          questionEnglish: 'What did Ravi sell?',
          questionHindi: 'रवि क्या बेचता था?',
          options: [
            { key: 'A', english: 'Electronic devices', hindi: 'इलेक्ट्रॉनिक उपकरण' },
            { key: 'B', english: 'Handmade products', hindi: 'हस्तनिर्मित उत्पाद' },
            { key: 'C', english: 'Vegetables', hindi: 'सब्जियाँ' },
            { key: 'D', english: 'Books', hindi: 'किताबें' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Ravi decided to sell handmade products created with craftsmanship.',
          explanationHindi: 'रवि ने हस्तनिर्मित उत्पाद (handmade products) बेचने का निर्णय लिया।',
        },
        {
          id: 303,
          questionNumber: 3,
          questionEnglish: 'How did he promote his products?',
          questionHindi: 'उसने अपने उत्पादों का प्रचार कैसे किया?',
          options: [
            { key: 'A', english: 'Through social media', hindi: 'सोशल मीडिया के माध्यम से' },
            { key: 'B', english: 'Through television only', hindi: 'केवल टेलीविजन के माध्यम से' },
            { key: 'C', english: 'By closing his shop', hindi: 'दुकान बंद करके' },
            { key: 'D', english: 'By avoiding customers', hindi: 'ग्राहकों से बचकर' },
          ],
          correctKey: 'A',
          explanationEnglish: 'He promoted his products by using social media platforms and posting photos of his creations.',
          explanationHindi: 'उसने सोशल मीडिया का उपयोग करके और अपने काम की तस्वीरें साझा करके प्रचार किया।',
        },
        {
          id: 304,
          questionNumber: 4,
          questionEnglish: 'What helped Ravi improve his products?',
          questionHindi: 'रवि को अपने उत्पादों में सुधार करने में किससे मदद मिली?',
          options: [
            { key: 'A', english: 'Customer feedback', hindi: 'ग्राहकों की प्रतिक्रिया' },
            { key: 'B', english: 'Travelling abroad', hindi: 'विदेश यात्रा' },
            { key: 'C', english: 'Ignoring complaints', hindi: 'शिकायतों को अनदेखा करना' },
            { key: 'D', english: 'Increasing prices only', hindi: 'केवल कीमतें बढ़ाना' },
          ],
          correctKey: 'A',
          explanationEnglish: '"He also asked his customers for feedback and improved the quality of his products."',
          explanationHindi: 'ग्राहकों से सुझाव और प्रतिक्रिया माँगकर उसने उत्पादों की गुणवत्ता में सुधार किया।',
        },
        {
          id: 305,
          questionNumber: 5,
          questionEnglish: 'What does Ravi encourage young people to do?',
          questionHindi: 'रवि युवाओं को क्या करने के लिए प्रोत्साहित करता है?',
          options: [
            { key: 'A', english: 'Avoid learning', hindi: 'सीखने से बचना' },
            { key: 'B', english: 'Depend only on traditional jobs', hindi: 'केवल पारंपरिक नौकरियों पर निर्भर रहना' },
            { key: 'C', english: 'Explore entrepreneurship', hindi: 'उद्यमिता अपनाना' },
            { key: 'D', english: 'Stop working', hindi: 'काम करना बंद करना' },
          ],
          correctKey: 'C',
          explanationEnglish: 'He motivates young people to explore entrepreneurship and generate employment opportunities.',
          explanationHindi: 'वह युवाओं को केवल पारंपरिक नौकरियों पर निर्भर रहने के बजाय उद्यमिता अपनाने की सलाह देता है।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 4: The Changing World of Transportation (परिवहन की बदलती दुनिया)
       ───────────────────────────────────────────────────────────── */
    {
      id: 4,
      slug: 'transportation',
      titleEnglish: 'The Changing World of Transportation',
      titleHindi: 'परिवहन की बदलती दुनिया',
      category: 'Technology & Society',
      wordCount: 114,
      englishPassage: `Transportation has changed significantly over the past century. In earlier times, people mostly travelled on foot, by bicycles, bullock carts, and trains. Long-distance journeys were often difficult and time-consuming. Today, cars, buses, aeroplanes, and high-speed trains have made travelling much faster and more comfortable.

Technology has also improved public transportation. Many cities now use digital ticketing systems, GPS tracking, and mobile applications to help passengers plan their journeys. Electric vehicles are becoming popular because they can reduce air pollution compared with traditional petrol and diesel vehicles.

However, transportation still creates challenges. Traffic congestion, road accidents, and pollution remain serious problems in many cities. Governments and citizens must work together to develop safer and more environmentally friendly transportation systems.`,
      hindiTranslation: `पिछली एक शताब्दी में परिवहन के क्षेत्र में बहुत बदलाव आया है। पहले लोग मुख्य रूप से पैदल, साइकिल, बैलगाड़ी और रेलगाड़ियों से यात्रा करते थे। लंबी दूरी की यात्राएँ अक्सर कठिन और समय लेने वाली होती थीं। आज कार, बस, हवाई जहाज और तेज गति वाली रेलगाड़ियों ने यात्रा को बहुत तेज़ और आरामदायक बना दिया है।

तकनीक ने सार्वजनिक परिवहन को भी बेहतर बनाया है। अब कई शहरों में डिजिटल टिकट प्रणाली, GPS ट्रैकिंग और मोबाइल एप्लिकेशन का उपयोग किया जाता है, जिससे यात्रियों को अपनी यात्रा की योजना बनाने में मदद मिलती है। इलेक्ट्रिक वाहन लोकप्रिय हो रहे हैं क्योंकि वे पारंपरिक पेट्रोल और डीज़ल वाहनों की तुलना में वायु प्रदूषण कम कर सकते हैं।

हालाँकि, परिवहन के क्षेत्र में अभी भी चुनौतियाँ हैं। ट्रैफिक जाम, सड़क दुर्घटनाएँ और प्रदूषण कई शहरों में गंभीर समस्याएँ बनी हुई हैं। सुरक्षित और पर्यावरण के अनुकूल परिवहन व्यवस्था विकसित करने के लिए सरकारों और नागरिकों को मिलकर काम करना चाहिए।`,
      keyVocabulary: [
        { word: 'Congestion', meaningHindi: 'जाम / भीड़-भाड़', example: 'Traffic congestion is a growing problem in major cities.' },
        { word: 'Environmentally friendly', meaningHindi: 'पर्यावरण के अनुकूल', example: 'Electric buses provide environmentally friendly transit.' },
        { word: 'Time-consuming', meaningHindi: 'समय लेने वाली', example: 'Long journeys in ancient times were very time-consuming.' },
      ],
      readingTips: [
        'Notice past transportation modes compared to modern high-tech advancements.',
        'Check the ongoing issues mentioned in the third paragraph.',
      ],
      questions: [
        {
          id: 401,
          questionNumber: 1,
          questionEnglish: 'How did people travel in earlier times?',
          questionHindi: 'पहले लोग किस प्रकार यात्रा करते थे?',
          options: [
            { key: 'A', english: 'Only by aeroplanes', hindi: 'केवल हवाई जहाज से' },
            { key: 'B', english: 'By bicycles and bullock carts', hindi: 'साइकिल और बैलगाड़ी से' },
            { key: 'C', english: 'By electric cars', hindi: 'इलेक्ट्रिक कारों से' },
            { key: 'D', english: 'By metro trains only', hindi: 'केवल मेट्रो रेल से' },
          ],
          correctKey: 'B',
          explanationEnglish: 'The passage mentions that earlier journeys relied heavily on foot, bicycles, bullock carts, and trains.',
          explanationHindi: 'अनुच्छेद में बताया गया है कि पुराने समय में लोग पैदल, साइकिल, बैलगाड़ी और रेलगाड़ियों से चलते थे।',
        },
        {
          id: 402,
          questionNumber: 2,
          questionEnglish: 'What helps passengers plan their journeys today?',
          questionHindi: 'आज यात्रियों को यात्रा की योजना बनाने में क्या मदद करता है?',
          options: [
            { key: 'A', english: 'GPS and mobile applications', hindi: 'GPS और मोबाइल एप्लिकेशन' },
            { key: 'B', english: 'Printed novels', hindi: 'छपे हुए उपन्यास' },
            { key: 'C', english: 'Television shows', hindi: 'टेलीविजन कार्यक्रम' },
            { key: 'D', english: 'School uniforms', hindi: 'स्कूल की वर्दी' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Modern digital ticketing, GPS tracking, and mobile apps empower travellers to plan accurately.',
          explanationHindi: 'GPS ट्रैकिंग और मोबाइल एप्लिकेशन यात्रियों को अपनी यात्रा योजना बनाने में मदद करते हैं।',
        },
        {
          id: 403,
          questionNumber: 3,
          questionEnglish: 'Why are electric vehicles becoming popular?',
          questionHindi: 'इलेक्ट्रिक वाहन लोकप्रिय क्यों हो रहे हैं?',
          options: [
            { key: 'A', english: 'They need no roads.', hindi: 'उन्हें सड़कों की आवश्यकता नहीं होती।' },
            { key: 'B', english: 'They can reduce air pollution.', hindi: 'वे वायु प्रदूषण कम कर सकते हैं।' },
            { key: 'C', english: 'They are always free.', hindi: 'वे हमेशा मुफ्त होते हैं।' },
            { key: 'D', english: 'They increase traffic.', hindi: 'वे ट्रैफिक बढ़ाते हैं।' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Electric vehicles cut harmful emissions compared to petrol and diesel engines.',
          explanationHindi: 'इलेक्ट्रिक वाहन पेट्रोल और डीजल वाहनों की तुलना में वायु प्रदूषण कम करने में सक्षम हैं।',
        },
        {
          id: 404,
          questionNumber: 4,
          questionEnglish: 'Which is a major transportation problem?',
          questionHindi: 'परिवहन की प्रमुख समस्या कौन-सी है?',
          options: [
            { key: 'A', english: 'Traffic congestion', hindi: 'ट्रैफिक जाम' },
            { key: 'B', english: 'Digital tickets', hindi: 'डिजिटल टिकट' },
            { key: 'C', english: 'GPS tracking', hindi: 'GPS ट्रैकिंग' },
            { key: 'D', english: 'Better roads', hindi: 'बेहतर सड़कें' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Traffic jams, accidents, and pollution are explicitly highlighted as serious ongoing problems.',
          explanationHindi: 'ट्रैफिक जाम (Traffic congestion), दुर्घटनाएँ और प्रदूषण शहरों की मुख्य समस्याएँ हैं।',
        },
        {
          id: 405,
          questionNumber: 5,
          questionEnglish: 'What is needed to improve transportation?',
          questionHindi: 'परिवहन को बेहतर बनाने के लिए क्या आवश्यक है?',
          options: [
            { key: 'A', english: 'Cooperation between governments and citizens', hindi: 'सरकार और नागरिकों के बीच सहयोग' },
            { key: 'B', english: 'More traffic jams', hindi: 'अधिक ट्रैफिक जाम' },
            { key: 'C', english: 'Less public awareness', hindi: 'कम जन-जागरूकता' },
            { key: 'D', english: 'Avoiding technology', hindi: 'तकनीक से बचना' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Governments and citizens must collaborate to build sustainable, eco-friendly systems.',
          explanationHindi: 'सरकारों और नागरिकों को मिलकर सुरक्षित और पर्यावरण के अनुकूल व्यवस्था बनानी चाहिए।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 5: The Value of Teamwork (टीमवर्क का महत्व)
       ───────────────────────────────────────────────────────────── */
    {
      id: 5,
      slug: 'teamwork',
      titleEnglish: 'The Value of Teamwork',
      titleHindi: 'टीमवर्क का महत्व',
      category: 'Workplace & Life Skills',
      wordCount: 115,
      englishPassage: `Teamwork plays an important role in achieving common goals. Whether in schools, offices, or sports, people often need to work together to complete difficult tasks. Every member of a team may have different skills, experiences, and ideas. When these strengths are combined, the team can perform better.

A successful team requires communication, trust, and cooperation. Members should listen to one another and respect different opinions. Sometimes disagreements occur, but they can be resolved through discussion and understanding.

In a team, responsibility should be shared fairly. One person should not be expected to complete all the work. When everyone contributes honestly, the team becomes stronger and more productive. Teamwork also teaches patience, leadership, and problem-solving skills.`,
      hindiTranslation: `सामूहिक लक्ष्यों को प्राप्त करने में टीमवर्क महत्वपूर्ण भूमिका निभाता है। चाहे स्कूल हो, कार्यालय हो या खेल का मैदान, कठिन कार्यों को पूरा करने के लिए लोगों को अक्सर मिलकर काम करना पड़ता है। टीम के प्रत्येक सदस्य के पास अलग-अलग कौशल, अनुभव और विचार हो सकते हैं। जब इन सभी खूबियों को एक साथ जोड़ा जाता है, तो टीम बेहतर प्रदर्शन कर सकती है।

एक सफल टीम के लिए संवाद, विश्वास और सहयोग आवश्यक हैं। सदस्यों को एक-दूसरे की बात सुननी चाहिए और अलग-अलग विचारों का सम्मान करना चाहिए। कभी-कभी असहमति हो सकती है, लेकिन बातचीत और समझदारी से उन्हें हल किया जा सकता है।

टीम में जिम्मेदारियाँ उचित रूप से बाँटी जानी चाहिए। एक व्यक्ति से सभी काम पूरा करने की उम्मीद नहीं करनी चाहिए। जब हर कोई ईमानदारी से योगदान देता है, तो टीम अधिक मजबूत और उत्पादक बनती है। टीमवर्क धैर्य, नेतृत्व और समस्या-समाधान के कौशल भी सिखाता है।`,
      keyVocabulary: [
        { word: 'Disagreements', meaningHindi: 'असहमति / मतभेद', example: 'Disagreements can be resolved through polite discussion.' },
        { word: 'Cooperation', meaningHindi: 'सहयोग', example: 'Cooperation among team members ensures great results.' },
        { word: 'Contributes', meaningHindi: 'योगदान देता है', example: 'Every member contributes their unique strength.' },
      ],
      readingTips: [
        'Notice the 3 pillars of a successful team: communication, trust, and cooperation.',
        'Pay attention to how conflicts should be handled in a team.',
      ],
      questions: [
        {
          id: 501,
          questionNumber: 1,
          questionEnglish: 'What is the main purpose of teamwork?',
          questionHindi: 'टीमवर्क का मुख्य उद्देश्य क्या है?',
          options: [
            { key: 'A', english: 'Achieving common goals', hindi: 'सामूहिक लक्ष्य प्राप्त करना' },
            { key: 'B', english: 'Creating arguments', hindi: 'बहस करना' },
            { key: 'C', english: 'Avoiding responsibility', hindi: 'जिम्मेदारी से बचना' },
            { key: 'D', english: 'Working alone', hindi: 'अकेले काम करना' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The first sentence specifies: "Teamwork plays an important role in achieving common goals."',
          explanationHindi: 'पहला वाक्य स्पष्ट करता है कि टीमवर्क का मुख्य उद्देश्य सामूहिक लक्ष्य प्राप्त करना है।',
        },
        {
          id: 502,
          questionNumber: 2,
          questionEnglish: 'What makes a team successful?',
          questionHindi: 'एक टीम को सफल क्या बनाता है?',
          options: [
            { key: 'A', english: 'Competition within the team', hindi: 'टीम के अंदर प्रतिस्पर्धा' },
            { key: 'B', english: 'Communication and trust', hindi: 'संवाद और विश्वास' },
            { key: 'C', english: 'Ignoring members', hindi: 'सदस्यों को अनदेखा करना' },
            { key: 'D', english: 'Giving all work to one person', hindi: 'सारा काम एक व्यक्ति को देना' },
          ],
          correctKey: 'B',
          explanationEnglish: 'A successful team relies on strong communication, trust, and mutual cooperation.',
          explanationHindi: 'एक सफल टीम के लिए सदस्यों के बीच संवाद, आपसी विश्वास और सहयोग अनिवार्य है।',
        },
        {
          id: 503,
          questionNumber: 3,
          questionEnglish: 'How should disagreements be resolved?',
          questionHindi: 'असहमति को कैसे हल करना चाहिए?',
          options: [
            { key: 'A', english: 'Through discussion', hindi: 'बातचीत के माध्यम से' },
            { key: 'B', english: 'Through fighting', hindi: 'लड़ाई के माध्यम से' },
            { key: 'C', english: 'By ignoring everyone', hindi: 'सभी को अनदेखा करके' },
            { key: 'D', english: 'By leaving the team', hindi: 'टीम छोड़कर' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The text notes: "...disagreements occur, but they can be resolved through discussion and understanding."',
          explanationHindi: 'अनुच्छेद बताता है कि मतभेदों को बातचीत और समझदारी से सुलझाया जा सकता है।',
        },
        {
          id: 504,
          questionNumber: 4,
          questionEnglish: 'What should happen to team responsibilities?',
          questionHindi: 'टीम की जिम्मेदारियों का क्या होना चाहिए?',
          options: [
            { key: 'A', english: 'One person should do everything.', hindi: 'एक व्यक्ति को सब कुछ करना चाहिए।' },
            { key: 'B', english: 'They should be shared fairly.', hindi: 'उन्हें उचित रूप से बाँटना चाहिए।' },
            { key: 'C', english: 'Nobody should work.', hindi: 'किसी को काम नहीं करना चाहिए।' },
            { key: 'D', english: 'They should be avoided.', hindi: 'उनसे बचना चाहिए।' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Responsibilities ought to be divided fairly so one person is not overwhelmed.',
          explanationHindi: 'जिम्मेदारियों को सभी सदस्यों में उचित और निष्पक्ष रूप से बाँटा जाना चाहिए।',
        },
        {
          id: 505,
          questionNumber: 5,
          questionEnglish: 'Which skill can teamwork develop?',
          questionHindi: 'टीमवर्क किस कौशल को विकसित कर सकता है?',
          options: [
            { key: 'A', english: 'Problem-solving', hindi: 'समस्या-समाधान' },
            { key: 'B', english: 'Laziness', hindi: 'आलस्य' },
            { key: 'C', english: 'Carelessness', hindi: 'लापरवाही' },
            { key: 'D', english: 'Dishonesty', hindi: 'बेईमानी' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Teamwork nurtures patience, leadership, and problem-solving skills.',
          explanationHindi: 'टीमवर्क से धैर्य, नेतृत्व और समस्या-समाधान (problem-solving) का कौशल विकसित होता है।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 6: Protecting Historical Buildings (ऐतिहासिक इमारतों की सुरक्षा)
       ───────────────────────────────────────────────────────────── */
    {
      id: 6,
      slug: 'historical-buildings',
      titleEnglish: 'Protecting Historical Buildings',
      titleHindi: 'ऐतिहासिक इमारतों की सुरक्षा',
      category: 'Culture & Heritage',
      wordCount: 111,
      englishPassage: `Historical buildings are valuable parts of a country's cultural heritage. They tell us about the lifestyle, architecture, traditions, and achievements of people who lived in earlier times. Forts, palaces, temples, mosques, and old monuments help future generations understand their history.

Unfortunately, many historical buildings are damaged because of pollution, poor maintenance, illegal construction, and careless visitors. Some people write their names on walls or throw garbage around monuments, which reduces their beauty and damages their structure.

Protecting historical buildings is a shared responsibility. Governments should provide proper maintenance and security, while visitors should follow rules and avoid damaging these places. Educational programmes can also help people understand why historical conservation is important.`,
      hindiTranslation: `ऐतिहासिक इमारतें किसी देश की सांस्कृतिक विरासत का महत्वपूर्ण हिस्सा होती हैं। वे हमें पुराने समय में रहने वाले लोगों की जीवनशैली, वास्तुकला, परंपराओं और उपलब्धियों के बारे में बताती हैं। किले, महल, मंदिर, मस्जिद और पुराने स्मारक आने वाली पीढ़ियों को अपना इतिहास समझने में मदद करते हैं।

दुर्भाग्य से, प्रदूषण, उचित देखभाल की कमी, अवैध निर्माण और लापरवाह पर्यटकों के कारण कई ऐतिहासिक इमारतें क्षतिग्रस्त हो रही हैं। कुछ लोग दीवारों पर अपने नाम लिखते हैं या स्मारकों के आसपास कचरा फेंकते हैं, जिससे उनकी सुंदरता कम होती है और उनकी संरचना को नुकसान पहुँचता है।

ऐतिहासिक इमारतों की सुरक्षा करना सभी की साझा जिम्मेदारी है। सरकारों को उचित रखरखाव और सुरक्षा की व्यवस्था करनी चाहिए, जबकि पर्यटकों को नियमों का पालन करना चाहिए और इन स्थानों को नुकसान पहुँचाने से बचना चाहिए। शैक्षिक कार्यक्रम भी लोगों को ऐतिहासिक संरक्षण का महत्व समझने में मदद कर सकते हैं।`,
      keyVocabulary: [
        { word: 'Cultural heritage', meaningHindi: 'सांस्कृतिक विरासत', example: 'Ancient monuments are part of our cultural heritage.' },
        { word: 'Conservation', meaningHindi: 'संरक्षण / हिफाज़त', example: 'Historical conservation preserves our architectural roots.' },
        { word: 'Architecture', meaningHindi: 'वास्तुकला / निर्माण शैली', example: 'The architecture of the palace is magnificent.' },
      ],
      readingTips: [
        'Notice what historical buildings represent in the opening lines.',
        'Identify both government duties and individual visitor responsibilities.',
      ],
      questions: [
        {
          id: 601,
          questionNumber: 1,
          questionEnglish: 'What do historical buildings represent?',
          questionHindi: 'ऐतिहासिक इमारतें किसका प्रतिनिधित्व करती हैं?',
          options: [
            { key: 'A', english: 'Cultural heritage', hindi: 'सांस्कृतिक विरासत' },
            { key: 'B', english: 'Modern technology', hindi: 'आधुनिक तकनीक' },
            { key: 'C', english: 'Future inventions', hindi: 'भविष्य के आविष्कार' },
            { key: 'D', english: 'Sports activities', hindi: 'खेल गतिविधियाँ' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The passage explains: "Historical buildings are valuable parts of a country\'s cultural heritage."',
          explanationHindi: 'अनुच्छेद बताता है कि ऐतिहासिक इमारतें देश की सांस्कृतिक विरासत का अनमोल हिस्सा हैं।',
        },
        {
          id: 602,
          questionNumber: 2,
          questionEnglish: 'Which is a reason for damage to historical buildings?',
          questionHindi: 'ऐतिहासिक इमारतों को नुकसान पहुँचने का एक कारण क्या है?',
          options: [
            { key: 'A', english: 'Proper maintenance', hindi: 'उचित रखरखाव' },
            { key: 'B', english: 'Pollution', hindi: 'प्रदूषण' },
            { key: 'C', english: 'Educational programmes', hindi: 'शैक्षिक कार्यक्रम' },
            { key: 'D', english: 'Responsible tourism', hindi: 'जिम्मेदार पर्यटन' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Pollution, poor maintenance, illegal construction, and carelessness harm historical structures.',
          explanationHindi: 'प्रदूषण, अवैध निर्माण और उचित देखरेख की कमी से ऐतिहासिक इमारतों को नुकसान पहुँचता है।',
        },
        {
          id: 603,
          questionNumber: 3,
          questionEnglish: 'What do some careless visitors do?',
          questionHindi: 'कुछ लापरवाह पर्यटक क्या करते हैं?',
          options: [
            { key: 'A', english: 'Follow all rules', hindi: 'सभी नियमों का पालन करते हैं।' },
            { key: 'B', english: 'Protect the walls', hindi: 'दीवारों की रक्षा करते हैं।' },
            { key: 'C', english: 'Write their names on walls', hindi: 'दीवारों पर अपने नाम लिखते हैं।' },
            { key: 'D', english: 'Clean the monuments', hindi: 'स्मारकों की सफाई करते हैं।' },
          ],
          correctKey: 'C',
          explanationEnglish: 'Some visitors deface monuments by writing names on walls or littering garbage.',
          explanationHindi: 'लापरवाह लोग दीवारों पर नाम लिखकर और कचरा फेंककर स्मारकों को गंदा करते हैं।',
        },
        {
          id: 604,
          questionNumber: 4,
          questionEnglish: 'Who is responsible for protecting historical buildings?',
          questionHindi: 'ऐतिहासिक इमारतों की सुरक्षा के लिए कौन जिम्मेदार है?',
          options: [
            { key: 'A', english: 'Only tourists', hindi: 'केवल पर्यटक' },
            { key: 'B', english: 'Only students', hindi: 'केवल विद्यार्थी' },
            { key: 'C', english: 'Everyone', hindi: 'सभी लोग' },
            { key: 'D', english: 'Only shopkeepers', hindi: 'केवल दुकानदार' },
          ],
          correctKey: 'C',
          explanationEnglish: 'It is a collective, shared responsibility involving governments, citizens, and tourists.',
          explanationHindi: 'ऐतिहासिक इमारतों की सुरक्षा करना सरकार और आम नागरिकों समेत सभी की साझा जिम्मेदारी है।',
        },
        {
          id: 605,
          questionNumber: 5,
          questionEnglish: 'How can educational programmes help?',
          questionHindi: 'शैक्षिक कार्यक्रम किस प्रकार मदद कर सकते हैं?',
          options: [
            { key: 'A', english: 'By increasing awareness', hindi: 'जागरूकता बढ़ाकर' },
            { key: 'B', english: 'By damaging monuments', hindi: 'स्मारकों को नुकसान पहुँचाकर' },
            { key: 'C', english: 'By encouraging pollution', hindi: 'प्रदूषण को बढ़ावा देकर' },
            { key: 'D', english: 'By stopping tourism', hindi: 'पर्यटन रोककर' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Educational initiatives build civic awareness about the value of historical conservation.',
          explanationHindi: 'शैक्षिक कार्यक्रमों से लोगों में ऐतिहासिक संरक्षण के प्रति जागरूकता बढ़ती है।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 7: Learning Through Travel (यात्रा के माध्यम से सीखना)
       ───────────────────────────────────────────────────────────── */
    {
      id: 7,
      slug: 'learning-through-travel',
      titleEnglish: 'Learning Through Travel',
      titleHindi: 'यात्रा के माध्यम से सीखना',
      category: 'Education & Exploration',
      wordCount: 111,
      englishPassage: `Travelling is not only a way to relax but also an excellent opportunity to learn. When people visit new places, they experience different cultures, languages, foods, and lifestyles. These experiences help them understand how people live in different parts of the world.

Travel can also develop important personal skills. People learn to plan journeys, manage money, communicate with strangers, and solve unexpected problems. For example, a traveller who misses a train may need to find another route or ask someone for assistance.

Students can benefit greatly from educational trips. Visiting museums, historical sites, science centres, and natural parks can make classroom learning more interesting and practical. Therefore, travel can provide knowledge that cannot always be gained from books alone.`,
      hindiTranslation: `यात्रा केवल आराम करने का एक तरीका नहीं है, बल्कि सीखने का एक बेहतरीन अवसर भी है। जब लोग नई जगहों पर जाते हैं, तो वे अलग-अलग संस्कृतियों, भाषाओं, भोजन और जीवनशैली का अनुभव करते हैं। ये अनुभव उन्हें समझने में मदद करते हैं कि दुनिया के अलग-अलग हिस्सों में लोग कैसे रहते हैं।

यात्रा महत्वपूर्ण व्यक्तिगत कौशल भी विकसित कर सकती है। लोग यात्रा की योजना बनाना, पैसे का प्रबंधन करना, अनजान लोगों से बातचीत करना और अचानक आने वाली समस्याओं को हल करना सीखते हैं। उदाहरण के लिए, यदि किसी यात्री की ट्रेन छूट जाती है, तो उसे दूसरा रास्ता ढूँढना पड़ सकता है या किसी से सहायता माँगनी पड़ सकती है।

विद्यार्थियों को शैक्षिक यात्राओं से बहुत लाभ हो सकता है। संग्रहालयों, ऐतिहासिक स्थलों, विज्ञान केंद्रों और प्राकृतिक उद्यानों का दौरा कक्षा में सीखने को अधिक रोचक और व्यावहारिक बना सकता है। इसलिए यात्रा ऐसा ज्ञान प्रदान कर सकती है जो हमेशा केवल किताबों से प्राप्त नहीं किया जा सकता।`,
      keyVocabulary: [
        { word: 'Unexpected', meaningHindi: 'अप्रत्याशित / अचानक आने वाली', example: 'Travelers learn to solve unexpected challenges.' },
        { word: 'Assistance', meaningHindi: 'सहायता / मदद', example: 'He asked station staff for assistance.' },
        { word: 'Practical', meaningHindi: 'व्यावहारिक', example: 'Field trips make theoretical learning practical.' },
      ],
      readingTips: [
        'Notice how travel bridges textbook theory with real-world practice.',
        'Observe the personal life skills listed in the second paragraph.',
      ],
      questions: [
        {
          id: 701,
          questionNumber: 1,
          questionEnglish: 'What is travel besides relaxation?',
          questionHindi: 'आराम के अलावा यात्रा क्या है?',
          options: [
            { key: 'A', english: 'A learning opportunity', hindi: 'सीखने का अवसर' },
            { key: 'B', english: 'A waste of time', hindi: 'समय की बर्बादी' },
            { key: 'C', english: 'A difficult examination', hindi: 'कठिन परीक्षा' },
            { key: 'D', english: 'A type of job', hindi: 'एक प्रकार की नौकरी' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The passage opens by stating travelling is an excellent opportunity to learn and grow.',
          explanationHindi: 'अनुच्छेद की पहली पंक्ति में बताया गया है कि यात्रा सीखने का एक बेहतरीन अवसर है।',
        },
        {
          id: 702,
          questionNumber: 2,
          questionEnglish: 'What can people experience while travelling?',
          questionHindi: 'यात्रा के दौरान लोग क्या अनुभव कर सकते हैं?',
          options: [
            { key: 'A', english: 'Different cultures and languages', hindi: 'अलग-अलग संस्कृतियाँ और भाषाएँ' },
            { key: 'B', english: 'Only their own lifestyle', hindi: 'केवल अपनी जीवनशैली' },
            { key: 'C', english: 'Only classroom activities', hindi: 'केवल कक्षा की गतिविधियाँ' },
            { key: 'D', english: 'Nothing new', hindi: 'कुछ भी नया नहीं' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Travel broadens horizons through diverse cultural traditions, languages, and culinary foods.',
          explanationHindi: 'यात्री अलग-अलग संस्कृतियों, भाषाओं, खानपान और जीवनशैलियों का प्रत्यक्ष अनुभव करते हैं।',
        },
        {
          id: 703,
          questionNumber: 3,
          questionEnglish: 'Which skill can travel develop?',
          questionHindi: 'यात्रा किस कौशल को विकसित कर सकती है?',
          options: [
            { key: 'A', english: 'Money management', hindi: 'धन प्रबंधन' },
            { key: 'B', english: 'Avoiding communication', hindi: 'बातचीत से बचना' },
            { key: 'C', english: 'Ignoring problems', hindi: 'समस्याओं को अनदेखा करना' },
            { key: 'D', english: 'Forgetting plans', hindi: 'योजनाएँ भूलना' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Travellers learn route planning, money budgeting, speaking with strangers, and problem solving.',
          explanationHindi: 'यात्रा से धन प्रबंधन, योजना बनाना और समस्याओं को हल करने का कौशल विकसित होता है।',
        },
        {
          id: 704,
          questionNumber: 4,
          questionEnglish: 'Where can students go for educational trips?',
          questionHindi: 'विद्यार्थी शैक्षिक यात्रा के लिए कहाँ जा सकते हैं?',
          options: [
            { key: 'A', english: 'Museums', hindi: 'संग्रहालय' },
            { key: 'B', english: 'Science centres', hindi: 'विज्ञान केंद्र' },
            { key: 'C', english: 'Historical sites', hindi: 'ऐतिहासिक स्थल' },
            { key: 'D', english: 'All of the above', hindi: 'उपरोक्त सभी' },
          ],
          correctKey: 'D',
          explanationEnglish: 'The passage explicitly mentions museums, historical sites, science centres, and natural parks.',
          explanationHindi: 'अनुच्छेद में संग्रहालय, ऐतिहासिक स्थल और विज्ञान केंद्र—सभी का उल्लेख है।',
        },
        {
          id: 705,
          questionNumber: 5,
          questionEnglish: 'What is the central idea of the passage?',
          questionHindi: 'अनुच्छेद का मुख्य विचार क्या है?',
          options: [
            { key: 'A', english: 'Travel provides learning and practical experiences.', hindi: 'यात्रा सीखने और व्यावहारिक अनुभव प्रदान करती है।' },
            { key: 'B', english: 'Travel is only for entertainment.', hindi: 'यात्रा केवल मनोरंजन के लिए है।' },
            { key: 'C', english: 'Books are useless.', hindi: 'किताबें बेकार हैं।' },
            { key: 'D', english: 'Students should never travel.', hindi: 'विद्यार्थियों को कभी यात्रा नहीं करनी चाहिए।' },
          ],
          correctKey: 'A',
          explanationEnglish: 'The overarching theme is that travel imparts experiential knowledge that books alone cannot offer.',
          explanationHindi: 'मुख्य संदेश यह है कि यात्रा व्यावहारिक अनुभव और ऐसा ज्ञान देती है जो केवल किताबों से नहीं मिल सकता।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 8: The Rise of Digital Payments (डिजिटल भुगतान का बढ़ता चलन)
       ───────────────────────────────────────────────────────────── */
    {
      id: 8,
      slug: 'digital-payments',
      titleEnglish: 'The Rise of Digital Payments',
      titleHindi: 'डिजिटल भुगतान का बढ़ता चलन',
      category: 'Finance & Technology',
      wordCount: 112,
      englishPassage: `Digital payments have become increasingly common in recent years. People can now pay for groceries, electricity bills, transportation, and online shopping using mobile phones. Services such as UPI, mobile wallets, and internet banking have made transactions faster and more convenient.

One major advantage of digital payments is that people do not always need to carry cash. They can also check their transaction history and receive payment confirmations. Small businesses benefit because digital payments make it easier to accept money from customers.

However, digital payments also involve certain risks. Users may receive fake messages, suspicious links, or fraudulent calls asking for banking information. Therefore, people should never share their PIN, OTP, or password with anyone. Safe digital payment practices are essential for protecting money and personal information.`,
      hindiTranslation: `हाल के वर्षों में डिजिटल भुगतान तेजी से सामान्य हो गया है। अब लोग मोबाइल फोन का उपयोग करके किराने का सामान, बिजली के बिल, परिवहन और ऑनलाइन खरीदारी का भुगतान कर सकते हैं। UPI, मोबाइल वॉलेट और इंटरनेट बैंकिंग जैसी सेवाओं ने लेन-देन को तेज़ और सुविधाजनक बना दिया है।

डिजिटल भुगतान का एक बड़ा लाभ यह है कि लोगों को हमेशा नकद पैसे रखने की आवश्यकता नहीं होती। वे अपने लेन-देन का इतिहास भी देख सकते हैं और भुगतान की पुष्टि प्राप्त कर सकते हैं। छोटे व्यवसायों को भी लाभ होता है क्योंकि डिजिटल भुगतान से ग्राहकों से पैसे लेना आसान हो जाता है।

हालाँकि, डिजिटल भुगतान में कुछ जोखिम भी शामिल हैं। उपयोगकर्ताओं को नकली संदेश, संदिग्ध लिंक या बैंकिंग जानकारी माँगने वाली धोखाधड़ी वाली कॉल मिल सकती हैं। इसलिए लोगों को अपना PIN, OTP या पासवर्ड किसी के साथ साझा नहीं करना चाहिए। पैसे और व्यक्तिगत जानकारी की सुरक्षा के लिए सुरक्षित डिजिटल भुगतान की आदतें आवश्यक हैं।`,
      keyVocabulary: [
        { word: 'Fraudulent', meaningHindi: 'धोखाधड़ी वाली / फर्जी', example: 'Never reply to fraudulent calls asking for banking OTPs.' },
        { word: 'Transaction', meaningHindi: 'लेन-देन', example: 'Digital banking keeps an exact record of each transaction.' },
        { word: 'Convenient', meaningHindi: 'सुविधाजनक', example: 'Mobile wallets make bill payments very convenient.' },
      ],
      readingTips: [
        'Contrast the benefits (no cash, instant history) with the security risks (phishing, OTP scams).',
        'Memorize the safety advice: never share PIN, OTP, or passwords.',
      ],
      questions: [
        {
          id: 801,
          questionNumber: 1,
          questionEnglish: 'What has made digital transactions easier?',
          questionHindi: 'डिजिटल लेन-देन को किसने आसान बनाया है?',
          options: [
            { key: 'A', english: 'UPI and mobile wallets', hindi: 'UPI और मोबाइल वॉलेट' },
            { key: 'B', english: 'Paper letters', hindi: 'कागज़ी पत्र' },
            { key: 'C', english: 'Cash-only systems', hindi: 'केवल नकद प्रणाली' },
            { key: 'D', english: 'Printed newspapers', hindi: 'छपे हुए समाचार पत्र' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Services like UPI, mobile wallets, and internet banking have accelerated payment convenience.',
          explanationHindi: 'UPI, मोबाइल वॉलेट और इंटरनेट बैंकिंग ने लेन-देन को बहुत आसान और तेज़ बना दिया है।',
        },
        {
          id: 802,
          questionNumber: 2,
          questionEnglish: 'What is one advantage of digital payments?',
          questionHindi: 'डिजिटल भुगतान का एक लाभ क्या है?',
          options: [
            { key: 'A', english: 'Carrying more cash', hindi: 'अधिक नकद रखना' },
            { key: 'B', english: 'Checking transaction history', hindi: 'लेन-देन का इतिहास देखना' },
            { key: 'C', english: 'Sharing passwords', hindi: 'पासवर्ड साझा करना' },
            { key: 'D', english: 'Avoiding all technology', hindi: 'सभी तकनीक से बचना' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Users can conveniently review detailed records and receipts of their past payments.',
          explanationHindi: 'डिजिटल भुगतान का एक बड़ा लाभ यह है कि उपयोगकर्ता अपने लेन-देन का इतिहास आसानी से देख सकते हैं।',
        },
        {
          id: 803,
          questionNumber: 3,
          questionEnglish: 'What risk is mentioned in the passage?',
          questionHindi: 'अनुच्छेद में किस जोखिम का उल्लेख किया गया है?',
          options: [
            { key: 'A', english: 'Free services', hindi: 'मुफ्त सेवाएँ' },
            { key: 'B', english: 'Fraudulent calls', hindi: 'धोखाधड़ी वाली कॉल' },
            { key: 'C', english: 'Faster transactions', hindi: 'तेज़ लेन-देन' },
            { key: 'D', english: 'Payment confirmations', hindi: 'भुगतान की पुष्टि' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Phishing scams, fake links, and fraudulent caller traps pose genuine digital payment hazards.',
          explanationHindi: 'अनुच्छेद में बताया गया है कि फर्जी संदेश, संदिग्ध लिंक और धोखाधड़ी वाली कॉल गंभीर जोखिम हैं।',
        },
        {
          id: 804,
          questionNumber: 4,
          questionEnglish: 'What should users never share?',
          questionHindi: 'उपयोगकर्ताओं को क्या साझा नहीं करना चाहिए?',
          options: [
            { key: 'A', english: 'Shopping lists', hindi: 'खरीदारी की सूची' },
            { key: 'B', english: 'Public advertisements', hindi: 'सार्वजनिक विज्ञापन' },
            { key: 'C', english: 'PIN and OTP', hindi: 'PIN और OTP' },
            { key: 'D', english: 'Product names', hindi: 'उत्पादों के नाम' },
          ],
          correctKey: 'C',
          explanationEnglish: 'Sensitive banking credentials such as OTPs, PINs, and passwords must remain confidential.',
          explanationHindi: 'उपयोगकर्ताओं को अपनी वित्तीय सुरक्षा के लिए PIN, OTP या पासवर्ड किसी के साथ साझा नहीं करना चाहिए।',
        },
        {
          id: 805,
          questionNumber: 5,
          questionEnglish: 'Why do small businesses benefit?',
          questionHindi: 'छोटे व्यवसायों को लाभ क्यों होता है?',
          options: [
            { key: 'A', english: 'They can accept payments more easily.', hindi: 'वे आसानी से भुगतान प्राप्त कर सकते हैं।' },
            { key: 'B', english: 'They do not need customers.', hindi: 'उन्हें ग्राहकों की आवश्यकता नहीं होती।' },
            { key: 'C', english: 'They can stop selling products.', hindi: 'वे उत्पाद बेचना बंद कर सकते हैं।' },
            { key: 'D', english: 'They can avoid all expenses.', hindi: 'वे सभी खर्चों से बच सकते हैं।' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Digital payment solutions streamline how vendors collect payments without change shortages.',
          explanationHindi: 'डिजिटल माध्यम से छोटे व्यापारी ग्राहकों से आसानी से और तुरंत भुगतान प्राप्त कर सकते हैं।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 9: The Importance of Public Libraries (सार्वजनिक पुस्तकालयों का महत्व)
       ───────────────────────────────────────────────────────────── */
    {
      id: 9,
      slug: 'public-libraries',
      titleEnglish: 'The Importance of Public Libraries',
      titleHindi: 'सार्वजनिक पुस्तकालयों का महत्व',
      category: 'Education & Community',
      wordCount: 111,
      englishPassage: `Public libraries play an important role in providing education and knowledge to society. They offer books, newspapers, magazines, and sometimes computers with internet access. People from different age groups can visit libraries to read, study, and improve their knowledge.

Libraries are especially useful for students who cannot afford to buy many books. They provide a quiet environment where students can concentrate on their studies. Some libraries also organise reading competitions, educational workshops, and storytelling sessions for children.

In the digital age, libraries are changing their services. Many now provide digital books, online journals, and electronic learning resources. Although technology has changed how people access information, libraries continue to remain valuable places for learning and community development.`,
      hindiTranslation: `सार्वजनिक पुस्तकालय समाज को शिक्षा और ज्ञान प्रदान करने में महत्वपूर्ण भूमिका निभाते हैं। वे किताबें, समाचार पत्र, पत्रिकाएँ और कभी-कभी इंटरनेट सुविधा वाले कंप्यूटर उपलब्ध कराते हैं। अलग-अलग आयु वर्ग के लोग पढ़ने, अध्ययन करने और अपना ज्ञान बढ़ाने के लिए पुस्तकालय जा सकते हैं।

पुस्तकालय उन विद्यार्थियों के लिए विशेष रूप से उपयोगी हैं जो बहुत सारी किताबें खरीदने में सक्षम नहीं होते। वे एक शांत वातावरण प्रदान करते हैं जहाँ विद्यार्थी अपनी पढ़ाई पर ध्यान केंद्रित कर सकते हैं। कुछ पुस्तकालय बच्चों के लिए पढ़ने की प्रतियोगिताएँ, शैक्षिक कार्यशालाएँ और कहानी सुनाने के कार्यक्रम भी आयोजित करते हैं।

डिजिटल युग में पुस्तकालय अपनी सेवाओं को बदल रहे हैं। अब कई पुस्तकालय डिजिटल किताबें, ऑनलाइन जर्नल और इलेक्ट्रॉनिक शिक्षण सामग्री भी उपलब्ध कराते हैं। हालाँकि तकनीक ने जानकारी प्राप्त करने के तरीके को बदल दिया है, फिर भी पुस्तकालय सीखने और सामुदायिक विकास के लिए महत्वपूर्ण स्थान बने हुए हैं।`,
      keyVocabulary: [
        { word: 'Concentrate', meaningHindi: 'ध्यान केंद्रित करना', example: 'The quiet hall helps learners concentrate.' },
        { word: 'Community development', meaningHindi: 'सामुदायिक विकास', example: 'Libraries serve as hubs for community development.' },
        { word: 'Afford', meaningHindi: 'खर्च वहन करना', example: 'Libraries support those who cannot afford costly books.' },
      ],
      readingTips: [
        'Notice how libraries cater to diverse age brackets and financial backgrounds.',
        'Note the modernization of library resources in the digital age.',
      ],
      questions: [
        {
          id: 901,
          questionNumber: 1,
          questionEnglish: 'What is the main role of public libraries?',
          questionHindi: 'सार्वजनिक पुस्तकालयों की मुख्य भूमिका क्या है?',
          options: [
            { key: 'A', english: 'Providing education and knowledge', hindi: 'शिक्षा और ज्ञान प्रदान करना' },
            { key: 'B', english: 'Selling clothes', hindi: 'कपड़े बेचना' },
            { key: 'C', english: 'Organising sports events only', hindi: 'केवल खेल कार्यक्रम आयोजित करना' },
            { key: 'D', english: 'Providing accommodation', hindi: 'रहने की जगह देना' },
          ],
          correctKey: 'A',
          explanationEnglish: '"Public libraries play an important role in providing education and knowledge to society."',
          explanationHindi: 'पुस्तकालयों का मुख्य कार्य समाज को शिक्षा और ज्ञान के साधन उपलब्ध कराना है।',
        },
        {
          id: 902,
          questionNumber: 2,
          questionEnglish: 'Why are libraries useful for students?',
          questionHindi: 'पुस्तकालय विद्यार्थियों के लिए उपयोगी क्यों हैं?',
          options: [
            { key: 'A', english: 'They provide a quiet study environment.', hindi: 'वे शांत अध्ययन वातावरण प्रदान करते हैं।' },
            { key: 'B', english: 'They provide free holidays.', hindi: 'वे मुफ्त छुट्टियाँ देते हैं।' },
            { key: 'C', english: 'They stop students from reading.', hindi: 'वे विद्यार्थियों को पढ़ने से रोकते हैं।' },
            { key: 'D', english: 'They replace schools.', hindi: 'वे स्कूलों की जगह लेते हैं।' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Libraries offer a silent, focused atmosphere conducive to intense concentration and study.',
          explanationHindi: 'पुस्तकालय विद्यार्थियों को पढ़ाई पर ध्यान केंद्रित करने के लिए शांत वातावरण प्रदान करते हैं।',
        },
        {
          id: 903,
          questionNumber: 3,
          questionEnglish: 'Which activity may libraries organise for children?',
          questionHindi: 'पुस्तकालय बच्चों के लिए कौन-सी गतिविधि आयोजित कर सकते हैं?',
          options: [
            { key: 'A', english: 'Storytelling sessions', hindi: 'कहानी सुनाने के कार्यक्रम' },
            { key: 'B', english: 'Driving lessons', hindi: 'ड्राइविंग की कक्षाएँ' },
            { key: 'C', english: 'Banking services', hindi: 'बैंकिंग सेवाएँ' },
            { key: 'D', english: 'Medical operations', hindi: 'चिकित्सा ऑपरेशन' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Children participate in storytelling hours, reading challenges, and creative workshops.',
          explanationHindi: 'पुस्तकालय बच्चों के लिए कहानी सुनाने के सत्र और पढ़ने की प्रतियोगिताएँ आयोजित करते हैं।',
        },
        {
          id: 904,
          questionNumber: 4,
          questionEnglish: 'How are libraries changing in the digital age?',
          questionHindi: 'डिजिटल युग में पुस्तकालय किस प्रकार बदल रहे हैं?',
          options: [
            { key: 'A', english: 'By removing all books', hindi: 'सभी किताबें हटाकर' },
            { key: 'B', english: 'By providing digital resources', hindi: 'डिजिटल संसाधन उपलब्ध कराकर' },
            { key: 'C', english: 'By closing permanently', hindi: 'हमेशा के लिए बंद होकर' },
            { key: 'D', english: 'By avoiding computers', hindi: 'कंप्यूटर से बचकर' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Modern libraries supply e-books, online research databases, and digital learning portals.',
          explanationHindi: 'आज के पुस्तकालय ई-बुक्स, डिजिटल पत्रिकाओं और ऑनलाइन शिक्षण संसाधनों से लैस हो रहे हैं।',
        },
        {
          id: 905,
          questionNumber: 5,
          questionEnglish: 'What is the central idea of the passage?',
          questionHindi: 'अनुच्छेद का मुख्य विचार क्या है?',
          options: [
            { key: 'A', english: 'Libraries remain important for learning.', hindi: 'पुस्तकालय सीखने के लिए महत्वपूर्ण बने हुए हैं।' },
            { key: 'B', english: 'Libraries are no longer useful.', hindi: 'पुस्तकालय अब उपयोगी नहीं हैं।' },
            { key: 'C', english: 'Only digital books matter.', hindi: 'केवल डिजिटल किताबें महत्वपूर्ण हैं।' },
            { key: 'D', english: 'Students should stop reading.', hindi: 'विद्यार्थियों को पढ़ना बंद कर देना चाहिए।' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Despite digital evolution, libraries endure as irreplaceable pillars of community knowledge.',
          explanationHindi: 'तकनीकी बदलाव के बावजूद पुस्तकालय सीखने और समाज के विकास के लिए अत्यंत मूल्यवान हैं।',
        },
      ],
    },

    /* ─────────────────────────────────────────────────────────────
       EXERCISE 10: Challenges of Working from Home (घर से काम करने की चुनौतियाँ)
       ───────────────────────────────────────────────────────────── */
    {
      id: 10,
      slug: 'working-from-home',
      titleEnglish: 'Challenges of Working from Home',
      titleHindi: 'घर से काम करने की चुनौतियाँ',
      category: 'Workplace & Balance',
      wordCount: 119,
      englishPassage: `Working from home has become common in many industries. It allows employees to save travelling time and work in a comfortable environment. People can often organise their schedules more flexibly and spend additional time with their families.

However, remote work also creates challenges. Some employees find it difficult to separate their professional and personal lives. Household responsibilities, noise, and distractions can affect concentration. In addition, people may feel isolated because they have fewer face-to-face interactions with colleagues.

To work effectively from home, employees should create a dedicated workspace and follow a regular schedule. Taking breaks, communicating with team members, and setting clear boundaries can improve productivity. A healthy balance between professional responsibilities and personal life is essential for long-term success.`,
      hindiTranslation: `कई उद्योगों में घर से काम करना सामान्य हो गया है। इससे कर्मचारियों को यात्रा में लगने वाला समय बचाने और आरामदायक वातावरण में काम करने का अवसर मिलता है। लोग अक्सर अपने समय का अधिक लचीले ढंग से प्रबंधन कर सकते हैं और अपने परिवार के साथ अतिरिक्त समय बिता सकते हैं।

हालाँकि, घर से काम करने में कुछ चुनौतियाँ भी होती हैं। कुछ कर्मचारियों को अपने पेशेवर और व्यक्तिगत जीवन को अलग रखना कठिन लगता है। घर की जिम्मेदारियाँ, शोर और अन्य बाधाएँ एकाग्रता को प्रभावित कर सकती हैं। इसके अलावा, सहकर्मियों से आमने-सामने बातचीत कम होने के कारण कुछ लोग अकेलापन महसूस कर सकते हैं।

घर से प्रभावी ढंग से काम करने के लिए कर्मचारियों को काम करने की एक निश्चित जगह बनानी चाहिए और नियमित समय-सारणी का पालन करना चाहिए। ब्रेक लेना, टीम के सदस्यों से बातचीत करना और स्पष्ट सीमाएँ तय करना कार्यक्षमता बढ़ा सकता है। लंबे समय तक सफल रहने के लिए पेशेवर जिम्मेदारियों और व्यक्तिगत जीवन के बीच संतुलन आवश्यक है।`,
      keyVocabulary: [
        { word: 'Distractions', meaningHindi: 'बाधाएँ / ध्यान भटकाने वाली चीज़ें', example: 'Household distractions can reduce work output.' },
        { word: 'Dedicated workspace', meaningHindi: 'काम करने की निश्चित जगह', example: 'A dedicated workspace promotes deep concentration.' },
        { word: 'Isolated', meaningHindi: 'अकेला / अलग-थलग', example: 'Remote workers sometimes feel isolated without teammates.' },
      ],
      readingTips: [
        'Notice both sides: flexibility/family time vs domestic distractions/isolation.',
        'Highlight the author\'s recommended solution: dedicated desk, clear schedule, and healthy balance.',
      ],
      questions: [
        {
          id: 1001,
          questionNumber: 1,
          questionEnglish: 'What is one advantage of working from home?',
          questionHindi: 'घर से काम करने का एक लाभ क्या है?',
          options: [
            { key: 'A', english: 'Saving travelling time', hindi: 'यात्रा का समय बचाना' },
            { key: 'B', english: 'More traffic', hindi: 'अधिक ट्रैफिक' },
            { key: 'C', english: 'Less family time', hindi: 'परिवार के साथ कम समय' },
            { key: 'D', english: 'No flexibility', hindi: 'कोई लचीलापन नहीं' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Employees eliminate long daily commutes and enjoy flexible personal scheduling.',
          explanationHindi: 'घर से काम करने से दैनिक यात्रा में लगने वाला समय बचता है और सुविधा मिलती है।',
        },
        {
          id: 1002,
          questionNumber: 2,
          questionEnglish: 'What can affect concentration while working from home?',
          questionHindi: 'घर से काम करते समय एकाग्रता को क्या प्रभावित कर सकता है?',
          options: [
            { key: 'A', english: 'Household noise and distractions', hindi: 'घर का शोर और बाधाएँ' },
            { key: 'B', english: 'Clear schedules', hindi: 'स्पष्ट समय-सारणी' },
            { key: 'C', english: 'A dedicated workspace', hindi: 'काम करने की निश्चित जगह' },
            { key: 'D', english: 'Proper communication', hindi: 'उचित बातचीत' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Domestic chores, background household noise, and interruptions hinder deep work.',
          explanationHindi: 'घर की जिम्मेदारियाँ, शोर और ध्यान भटकाने वाली चीजें एकाग्रता को प्रभावित करती हैं।',
        },
        {
          id: 1003,
          questionNumber: 3,
          questionEnglish: 'Why may some remote workers feel isolated?',
          questionHindi: 'कुछ दूरस्थ कर्मचारी अकेलापन क्यों महसूस कर सकते हैं?',
          options: [
            { key: 'A', english: 'They travel too much.', hindi: 'वे बहुत अधिक यात्रा करते हैं।' },
            { key: 'B', english: 'They have fewer face-to-face interactions.', hindi: 'उनकी आमने-सामने बातचीत कम होती है।' },
            { key: 'C', english: 'They work in large offices.', hindi: 'वे बड़े कार्यालयों में काम करते हैं।' },
            { key: 'D', english: 'They meet too many colleagues.', hindi: 'वे बहुत से सहकर्मियों से मिलते हैं।' },
          ],
          correctKey: 'B',
          explanationEnglish: 'Diminished spontaneous physical social interaction with peers can induce isolation.',
          explanationHindi: 'सहकर्मियों से आमने-सामने प्रत्यक्ष मुलाकात न होने से अकेलापन महसूस हो सकता है।',
        },
        {
          id: 1004,
          questionNumber: 4,
          questionEnglish: 'What should employees create at home?',
          questionHindi: 'कर्मचारियों को घर पर क्या बनाना चाहिए?',
          options: [
            { key: 'A', english: 'A dedicated workspace', hindi: 'काम करने की एक निश्चित जगह' },
            { key: 'B', english: 'A shopping centre', hindi: 'खरीदारी केंद्र' },
            { key: 'C', english: 'A noisy environment', hindi: 'शोर वाला वातावरण' },
            { key: 'D', english: 'A television studio', hindi: 'टेलीविजन स्टूडियो' },
          ],
          correctKey: 'A',
          explanationEnglish: 'Designating a specific, quiet workstation preserves focus and marks clear boundaries.',
          explanationHindi: 'कर्मचारियों को काम करने के लिए घर में एक निश्चित और शांत जगह (dedicated workspace) बनानी चाहिए।',
        },
        {
          id: 1005,
          questionNumber: 5,
          questionEnglish: 'What is essential for long-term success?',
          questionHindi: 'लंबे समय तक सफलता के लिए क्या आवश्यक है?',
          options: [
            { key: 'A', english: 'Avoiding breaks', hindi: 'ब्रेक लेने से बचना' },
            { key: 'B', english: 'Working without schedules', hindi: 'समय-सारणी के बिना काम करना' },
            { key: 'C', english: 'Balancing professional and personal life', hindi: 'पेशेवर और व्यक्तिगत जीवन में संतुलन' },
            { key: 'D', english: 'Avoiding communication', hindi: 'बातचीत से बचना' },
          ],
          correctKey: 'C',
          explanationEnglish: 'Harmonizing professional duties with personal recharge prevents burnout and ensures enduring success.',
          explanationHindi: 'लंबे समय तक सफल और स्वस्थ रहने के लिए पेशेवर काम और व्यक्तिगत जीवन के बीच संतुलन अनिवार्य है।',
        },
      ],
    },
  ],
};
