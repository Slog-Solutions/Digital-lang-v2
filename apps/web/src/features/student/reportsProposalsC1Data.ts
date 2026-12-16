// ── C1 ADVANCED: REPORTS AND PROPOSAL WRITING CURRICULUM DATA ──

export interface VideoMasterclass {
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface ReportStructureItem {
  id: number;
  section: string;
  explanation: string;
  hindiMeaning: string;
  keyPhrases: string[];
}

export interface ModelReport {
  id: string;
  title: string;
  hindiTitle: string;
  category: string;
  introduction: {
    english: string;
    hindi: string;
  };
  details: {
    english: string;
    hindi: string;
  };
  conclusion: {
    english: string;
    hindi: string;
  };
  submittedBy?: {
    english: string;
    hindi: string;
  };
}

export interface ProposalTypeItem {
  id: number;
  type: string;
  explanation: string;
  hindiMeaning: string;
  exampleTopic: string;
}

export interface ProposalStructureItem {
  id: number;
  section: string;
  explanation: string;
  hindiMeaning: string;
  essentialContent: string;
}

export interface ModelProposal {
  id: string;
  title: string;
  hindiTitle: string;
  submittedTo?: {
    english: string;
    hindi: string;
  };
  introduction: {
    english: string;
    hindi: string;
  };
  problemStatement?: {
    english: string;
    hindi: string;
  };
  objectives?: {
    english: string[];
    hindi: string[];
  };
  proposedActivities?: {
    english: string;
    hindi: string;
  };
  proposedSolution?: {
    english: string;
    hindi: string;
  };
  resourcesRequired?: {
    english: string[];
    hindi: string[];
  };
  expectedOutcomes?: {
    english: string;
    hindi: string;
  };
  expectedBenefits?: {
    english: string[];
    hindi: string[];
  };
  conclusion: {
    english: string;
    hindi: string;
  };
  submittedBy?: {
    english: string;
    hindi: string;
  };
}

export interface ComparisonPoint {
  id: number;
  criterion: string;
  reportWriting: {
    english: string;
    hindi: string;
  };
  proposalWriting: {
    english: string;
    hindi: string;
  };
}

export interface VocabularyItem {
  id: number;
  word: string;
  hindiMeaning: string;
  partOfSpeech: string;
  exampleSentence: string;
  hindiSentence: string;
}

export interface WritingTask {
  id: string;
  taskNumber: number;
  type: 'report' | 'proposal';
  title: string;
  hindiTitle: string;
  promptEnglish: string;
  promptHindi: string;
  mandatoryPoints: {
    english: string;
    hindi: string;
  }[];
  modelHint: string;
}

export interface AssessmentRubricCriterion {
  id: string;
  name: string;
  hindiName: string;
  maxMarks: number;
  descriptors: {
    excellent: string;
    adequate: string;
    needsImprovement: string;
  };
}

export const REPORTS_PROPOSALS_C1_DATA = {
  header: {
    title: 'Reports and Proposal Writing',
    hindiTitle: 'रिपोर्ट एवं प्रस्ताव लेखन',
    level: 'Level C1 · Advanced Professional Writing',
    overviewEnglish:
      'Reports and Proposals are vital pillars of executive, academic, and organizational writing. In this comprehensive module, students learn to document past events, operational investigations, and field findings (Reports), and construct persuasive, well-budgeted project blueprints for future approvals (Proposals).',
    overviewHindi:
      'Reports और Proposals व्यावसायिक और औपचारिक लेखन के अत्यंत महत्वपूर्ण अंग हैं। इस मॉड्यूल में विद्यार्थी किसी घटना, समस्या या गतिविधि की औपचारिक रिपोर्ट लिखना तथा किसी नए विचार, संसाधन या परियोजना की स्वीकृति हेतु सुव्यवस्थित प्रस्ताव (Proposal) तैयार करना सीखेंगे।',
  },

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Report and Proposal Masterclass (रिपोर्ट एवं प्रस्ताव लेखन मास्टरक्लास)',
    hindiTitle: 'रिपोर्ट एवं प्रस्ताव लेखन मास्टरक्लास',
    description:
      'Master the structural blueprint of professional executive reports and corporate proposals: problem framing, objective sequencing, chronological data reporting, feasibility justification, and persuasive recommendations.',
    primarySrc: '/videos/Reports and Proposals final.mp4',
    secondarySrc: '/videos/reports_and_proposals_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationText: '18:45 min',
    tag: 'Executive Formal Writing Masterclass',
  },

  // ── PART 1: REPORT WRITING ──
  part1Report: {
    definition: {
      english:
        'A report is a formal written document that provides factual, objective information about an event, activity, situation, problem, or investigation. It explains what happened, when it happened, where it happened, who was involved, and what the results or findings were.',
      hindi:
        'रिपोर्ट एक औपचारिक लिखित दस्तावेज है जिसमें किसी घटना, गतिविधि, स्थिति, समस्या या जाँच से संबंधित तथ्यात्मक जानकारी दी जाती है। इसमें स्पष्ट रूप से बताया जाता है कि क्या हुआ, कब हुआ, कहाँ हुआ, कौन शामिल था और उसके क्या परिणाम या निष्कर्ष निकले।',
      coreQuestions: [
        { q: 'What happened?', hi: 'क्या हुआ?' },
        { q: 'When did it happen?', hi: 'कब हुआ?' },
        { q: 'Where did it take place?', hi: 'कहाँ हुआ?' },
        { q: 'Who was involved / attended?', hi: 'कौन शामिल था?' },
        { q: 'What were the results or findings?', hi: 'क्या परिणाम या निष्कर्ष निकले?' },
      ],
      examples: [
        {
          id: 1,
          english: 'College Annual Function Report',
          hindi: 'कॉलेज के वार्षिक समारोह की रिपोर्ट',
          context: 'Cultural & Academic Events',
        },
        {
          id: 2,
          english: 'Industrial Visit Report',
          hindi: 'औद्योगिक भ्रमण की रिपोर्ट',
          context: 'Technical & Field Work',
        },
        {
          id: 3,
          english: 'Sports Event Report',
          hindi: 'खेल प्रतियोगिता की रिपोर्ट',
          context: 'Campus Athletics & Tournaments',
        },
        {
          id: 4,
          english: 'Workshop Report',
          hindi: 'कार्यशाला की रिपोर्ट',
          context: 'Professional Skill Development',
        },
        {
          id: 5,
          english: 'Accident / Incident Report',
          hindi: 'दुर्घटना या आपात स्थिति की रिपोर्ट',
          context: 'Workplace Safety & Investigation',
        },
        {
          id: 6,
          english: 'Project Progress Report',
          hindi: 'परियोजना की प्रगति रिपोर्ट',
          context: 'Corporate Milestones & Deadlines',
        },
      ],
    },

    purposes: [
      {
        id: 1,
        english: 'To provide factual and structured information.',
        hindi: 'तथ्यात्मक और सुव्यवस्थित जानकारी प्रदान करना।',
      },
      {
        id: 2,
        english: 'To maintain an official record of important events and proceedings.',
        hindi: 'महत्वपूर्ण घटनाओं और कार्यवाहियों का आधिकारिक रिकॉर्ड रखना।',
      },
      {
        id: 3,
        english: 'To explain problems, operational breakdowns, and their underlying causes.',
        hindi: 'समस्याओं, परिचालन संबंधी विफलताओं और उनके मूल कारणों को समझाना।',
      },
      {
        id: 4,
        english: 'To present objective findings, surveys, and empirical results.',
        hindi: 'निष्पक्ष निष्कर्ष, सर्वेक्षण और प्रायोगिक परिणाम प्रस्तुत करना।',
      },
      {
        id: 5,
        english: 'To assist senior leadership and committees in critical decision-making.',
        hindi: 'वरिष्ठ प्रबंधन और समितियों को महत्वपूर्ण निर्णय लेने में सहायता करना।',
      },
      {
        id: 6,
        english: 'To suggest constructive improvements and corrective recommendations.',
        hindi: 'सुधार के लिए सकारात्मक सुझाव और सुधारात्मक सिफारिशें देना।',
      },
    ],

    structure: [
      {
        id: 1,
        section: 'Title (शीर्षक)',
        explanation: 'Clear, concise name of the report indicating subject and venue.',
        hindiMeaning: 'रिपोर्ट का स्पष्ट व संक्षिप्त नाम जो विषय और स्थान को दर्शाता है।',
        keyPhrases: ['Report on [Event Name] held at [Venue]', 'Investigation Report into...'],
      },
      {
        id: 2,
        section: 'Introduction (परिचय)',
        explanation: 'Brief introduction defining what the report covers, date, and participants.',
        hindiMeaning: 'विषय का संक्षिप्त परिचय जिसमें तारीख, स्थान और प्रतिभागियों का विवरण हो।',
        keyPhrases: ['This report examines...', 'The event took place on...', 'Organised by...'],
      },
      {
        id: 3,
        section: 'Objective (उद्देश्य)',
        explanation: 'Primary purpose or motive behind organising the activity or study.',
        hindiMeaning: 'गतिविधि या अध्ययन को आयोजित करने के पीछे का मुख्य उद्देश्य।',
        keyPhrases: ['The primary objective was to...', 'Aimed at enhancing...'],
      },
      {
        id: 4,
        section: 'Date and Venue (तारीख और स्थान)',
        explanation: 'Precise timeline, duration, and physical or virtual location.',
        hindiMeaning: 'सटीक तारीख, समय-अवधि और भौतिक अथवा वर्चुअल स्थान।',
        keyPhrases: ['Held on 15 October 2026 at the College Auditorium.'],
      },
      {
        id: 5,
        section: 'Details (घटना का पूरा विवरण)',
        explanation: 'Chronological account of sessions, speakers, activities, and interactions.',
        hindiMeaning: 'सत्रों, वक्ताओं, गतिविधियों और संवादों का कालक्रमानुसार पूरा विवरण।',
        keyPhrases: ['The session commenced with...', 'Followed by...', 'Key highlights included...'],
      },
      {
        id: 6,
        section: 'Findings (मुख्य अवलोकन / निष्कर्ष)',
        explanation: 'Key observations, data points gathered, feedback scores, and takeaways.',
        hindiMeaning: 'महत्वपूर्ण अवलोकन, एकत्रित आंकड़े, फीडबैक और मुख्य सीखें।',
        keyPhrases: ['Observations revealed that...', 'Feedback indicated 92% satisfaction.'],
      },
      {
        id: 7,
        section: 'Conclusion (अंतिम निष्कर्ष)',
        explanation: 'Summarising overall success, impact, and collective outcome.',
        hindiMeaning: 'समग्र सफलता, प्रभाव और सामूहिक परिणाम का संक्षिप्त सार।',
        keyPhrases: ['In summary, the initiative was highly successful and met its stated goals.'],
      },
      {
        id: 8,
        section: 'Suggestions / Recommendations (सुधार के सुझाव)',
        explanation: 'Constructive recommendations for future iterations or follow-ups.',
        hindiMeaning: 'भविष्य के कार्यक्रमों या आगे की कार्यवाही हेतु रचनात्मक सुझाव।',
        keyPhrases: ['It is recommended that...', 'For future workshops, extending the duration...'],
      },
      {
        id: 9,
        section: 'Submitted By (प्रस्तुतकर्ता)',
        explanation: 'Name, designation, student/staff ID, and submission timestamp.',
        hindiMeaning: 'रिपोर्ट लेखक का नाम, पद, अनुक्रमांक और प्रस्तुत करने की तारीख।',
        keyPhrases: ['Submitted by: Rahul Sharma, Student Secretary, Mechanical Dept.'],
      },
    ] as ReportStructureItem[],

    rules: [
      {
        id: 1,
        rule: 'Use formal and objective language.',
        hindi: 'औपचारिक और निष्पक्ष भाषा का प्रयोग करें (Avoid casual slang or overly emotional words).',
      },
      {
        id: 2,
        rule: 'Write a clear, prominent title.',
        hindi: 'स्पष्ट और प्रभावशाली शीर्षक लिखें जो पूरे विषय को तुरंत समझा दे।',
      },
      {
        id: 3,
        rule: 'Use simple, professional, and grammatically precise sentences.',
        hindi: 'सरल, व्यावसायिक और व्याकरण की दृष्टि से सटीक वाक्यों का प्रयोग करें।',
      },
      {
        id: 4,
        rule: 'Include verified facts, correct dates, and accurate figures.',
        hindi: 'सत्यापित तथ्य, सही तारीखें और सटीक आंकड़े ही शामिल करें।',
      },
      {
        id: 5,
        rule: 'Avoid biased personal opinions unless in the recommendations section.',
        hindi: 'तथ्यों के बीच अपने निजी पूर्वाग्रह शामिल न करें; सुझाव केवल अंतिम भाग में दें।',
      },
      {
        id: 6,
        rule: 'Organise information systematically in structured paragraphs and headings.',
        hindi: 'जानकारी को स्पष्ट शीर्षकों और पैराग्राफों में तार्किक रूप से व्यवस्थित करें।',
      },
      {
        id: 7,
        rule: 'Write a logical and decisive conclusion.',
        hindi: 'एक स्पष्ट और तार्किक निष्कर्ष लिखें जो घटना के वास्तविक प्रभाव को समेटे।',
      },
      {
        id: 8,
        rule: 'Proofread thoroughly for spelling, punctuation, and tense consistency.',
        hindi: 'भूतकाल (Past Tense) की एकरूपता, वर्तनी और विराम चिह्नों की सावधानी से जाँच करें।',
      },
    ],

    modelReports: [
      {
        id: 'report_ex1',
        title: 'Report on Annual Function of ABC College',
        hindiTitle: 'ABC कॉलेज के वार्षिक समारोह की रिपोर्ट',
        category: 'Cultural Event',
        introduction: {
          english:
            'ABC College organised its annual function on 15 October 2026 in the college auditorium. The event was attended by students, teachers, parents, and special guests.',
          hindi:
            'ABC कॉलेज ने 15 अक्टूबर 2026 को कॉलेज ऑडिटोरियम में अपना वार्षिक समारोह आयोजित किया। इस कार्यक्रम में विद्यार्थी, शिक्षक, अभिभावक और विशेष अतिथि शामिल हुए।',
        },
        details: {
          english:
            "The programme started with the lighting of the lamp and a welcome speech by the principal. Students participated in singing, dancing, drama, and cultural activities. The chief guest appreciated the students' performances and encouraged them to participate in extracurricular activities.",
          hindi:
            'कार्यक्रम की शुरुआत दीप प्रज्वलन और प्रधानाचार्य के स्वागत भाषण से हुई। विद्यार्थियों ने गायन, नृत्य, नाटक और सांस्कृतिक गतिविधियों में भाग लिया। मुख्य अतिथि ने विद्यार्थियों के प्रदर्शन की सराहना की और उन्हें पाठ्येतर गतिविधियों में भाग लेने के लिए प्रोत्साहित किया।',
        },
        conclusion: {
          english:
            'The annual function was successful and enjoyable. It provided students with an opportunity to showcase their talents and develop confidence.',
          hindi:
            'वार्षिक समारोह सफल और आनंददायक रहा। इसने विद्यार्थियों को अपनी प्रतिभा दिखाने और आत्मविश्वास विकसित करने का अवसर प्रदान किया।',
        },
        submittedBy: {
          english: 'Submitted By: Rahul Sharma (Student Representative)',
          hindi: 'रिपोर्ट प्रस्तुतकर्ता: राहुल शर्मा (छात्र प्रतिनिधि)',
        },
      },
      {
        id: 'report_ex2',
        title: 'Report on Cleanliness Drive in College',
        hindiTitle: 'कॉलेज में स्वच्छता अभियान पर रिपोर्ट',
        category: 'Social Awareness Drive',
        introduction: {
          english:
            'A cleanliness drive was organised by the students of XYZ College on 2 October 2026. The main purpose was to create awareness about cleanliness and environmental protection.',
          hindi:
            'XYZ कॉलेज के विद्यार्थियों द्वारा 2 अक्टूबर 2026 को स्वच्छता अभियान आयोजित किया गया। इसका मुख्य उद्देश्य स्वच्छता और पर्यावरण संरक्षण के प्रति जागरूकता पैदा करना था।',
        },
        details: {
          english:
            'Around 100 students and 10 teachers participated in the programme. Students cleaned classrooms, playgrounds, corridors, and nearby areas. They also collected plastic waste and explained the importance of using dustbins.',
          hindi:
            'इस कार्यक्रम में लगभग 100 विद्यार्थियों और 10 शिक्षकों ने भाग लिया। विद्यार्थियों ने कक्षाओं, खेल के मैदानों, गलियारों और आसपास के क्षेत्रों की सफाई की। उन्होंने प्लास्टिक कचरा भी इकट्ठा किया और कूड़ेदान के उपयोग का महत्व समझाया।',
        },
        conclusion: {
          english:
            'The cleanliness drive was successful. It encouraged students to maintain cleanliness and take responsibility for protecting the environment.',
          hindi:
            'स्वच्छता अभियान सफल रहा। इसने विद्यार्थियों को स्वच्छता बनाए रखने और पर्यावरण की रक्षा की जिम्मेदारी लेने के लिए प्रेरित किया।',
        },
        submittedBy: {
          english: 'Submitted By: Rahul Sharma (Eco Club Coordinator)',
          hindi: 'रिपोर्ट प्रस्तुतकर्ता: राहुल शर्मा (इको क्लब समन्वयक)',
        },
      },
      {
        id: 'report_ex3',
        title: 'Report on Industrial Visit to ABC Manufacturing Company',
        hindiTitle: 'ABC मैन्युफैक्चरिंग कंपनी के औद्योगिक भ्रमण पर रिपोर्ट',
        category: 'Technical Field Visit',
        introduction: {
          english:
            'The Department of Mechanical Engineering organised an industrial visit to ABC Manufacturing Company on 20 September 2026. The purpose was to provide students with practical knowledge of industrial operations.',
          hindi:
            'मैकेनिकल इंजीनियरिंग विभाग ने 20 सितंबर 2026 को ABC Manufacturing Company का औद्योगिक भ्रमण आयोजित किया। इसका उद्देश्य विद्यार्थियों को औद्योगिक कार्यप्रणाली का व्यावहारिक ज्ञान प्रदान करना था।',
        },
        details: {
          english:
            'During the visit, students observed different manufacturing processes, machinery, quality control systems, and safety procedures. The company staff explained how raw materials are converted into finished products.',
          hindi:
            'भ्रमण के दौरान विद्यार्थियों ने विभिन्न निर्माण प्रक्रियाओं, मशीनों, गुणवत्ता नियंत्रण प्रणालियों और सुरक्षा प्रक्रियाओं को देखा। कंपनी के कर्मचारियों ने समझाया कि कच्चे माल को तैयार उत्पादों में कैसे बदला जाता है।',
        },
        conclusion: {
          english:
            'The visit was informative and useful. Students gained practical knowledge and understood the importance of industrial safety and teamwork.',
          hindi:
            'यह भ्रमण जानकारीपूर्ण और उपयोगी रहा। विद्यार्थियों ने व्यावहारिक ज्ञान प्राप्त किया और औद्योगिक सुरक्षा तथा टीमवर्क का महत्व समझा।',
        },
        submittedBy: {
          english: 'Submitted By: Rahul Sharma (Mechanical Engineering Dept.)',
          hindi: 'रिपोर्ट प्रस्तुतकर्ता: राहुल शर्मा (मैकेनिकल इंजीनियरिंग विभाग)',
        },
      },
    ] as ModelReport[],
  },

  // ── PART 2: PROPOSAL WRITING ──
  part2Proposal: {
    definition: {
      english:
        'A proposal is a formal written document that presents an idea, plan, or suggestion to solve a problem or achieve a particular goal. It explains what you want to do, why it is important, how you will do it, what resources are required, and what benefits it will provide.',
      hindi:
        'Proposal एक औपचारिक लिखित दस्तावेज होता है जिसमें किसी समस्या का समाधान करने या किसी विशेष लक्ष्य को प्राप्त करने के लिए कोई विचार, योजना या सुझाव प्रस्तुत किया जाता है। इसमें स्पष्ट किया जाता है कि आप क्या करना चाहते हैं, यह क्यों जरूरी है, इसे कैसे पूरा किया जाएगा, किन संसाधनों की आवश्यकता होगी और इससे क्या लाभ होंगे।',
      simpleExample: {
        scenarioEnglish:
          'Suppose you want to organise an English Speaking Workshop in your college. You will write a proposal to the principal addressing key pillars:',
        scenarioHindi:
          'मान लीजिए कि आप अपने कॉलेज में एक English Speaking Workshop आयोजित करना चाहते हैं। आप प्रधानाचार्य को प्रस्ताव लिखते समय इन पाँच बिंदुओं को स्पष्ट करेंगे:',
        pillars: [
          {
            point: 'Why the workshop is needed',
            hindi: 'कार्यशाला की आवश्यकता क्यों है?',
            explanation: 'Many students lack conversational fluency before job interviews.',
          },
          {
            point: 'What activities will be included',
            hindi: 'कौन-सी गतिविधियाँ शामिल होंगी?',
            explanation: 'Role plays, group discussions, and mock interviews.',
          },
          {
            point: 'How many students will participate',
            hindi: 'कितने विद्यार्थी भाग लेंगे?',
            explanation: 'A targeted cohort of 60 final-year students.',
          },
          {
            point: 'What resources are required',
            hindi: 'किन संसाधनों की आवश्यकता होगी?',
            explanation: 'Auditorium, audio mics, LCD projector, and workshop workbooks.',
          },
          {
            point: 'What benefits students will receive',
            hindi: 'विद्यार्थियों को क्या लाभ मिलेगा?',
            explanation: 'Higher campus placement rate and boosted professional confidence.',
          },
        ],
      },
    },

    purposes: [
      { id: 1, english: 'To present a new idea or project.', hindi: 'नया विचार या परियोजना प्रस्तुत करना।' },
      { id: 2, english: 'To solve an existing institutional or workplace problem.', hindi: 'मौजूदा समस्या का समाधान करना।' },
      { id: 3, english: 'To request official permission or sanction from authorities.', hindi: 'अनुमति या आधिकारिक स्वीकृति प्राप्त करना।' },
      { id: 4, english: 'To articulate a structured implementation roadmap.', hindi: 'परियोजना की स्पष्ट कार्यान्वयन योजना समझाना।' },
      { id: 5, english: 'To justify requests for funds, budget, or equipment.', hindi: 'धन या आवश्यक संसाधनों का अनुरोध व औचित्य सिद्ध करना।' },
      { id: 6, english: 'To forecast measurable outcomes and organizational return.', hindi: 'संभावित लाभ और परिणाम स्पष्ट रूप से दर्शाना।' },
    ],

    types: [
      {
        id: 1,
        type: 'Project Proposal',
        explanation: 'Suggesting a new technical or infrastructure project.',
        hindiMeaning: 'नई परियोजना का प्रस्ताव',
        exampleTopic: 'Proposal for Campus Automation Software',
      },
      {
        id: 2,
        type: 'Business Proposal',
        explanation: 'Suggesting a business partnership or client solution.',
        hindiMeaning: 'व्यावसायिक प्रस्ताव',
        exampleTopic: 'B2B Client Logistics Collaboration',
      },
      {
        id: 3,
        type: 'Research Proposal',
        explanation: 'Planning a scientific investigation or academic study.',
        hindiMeaning: 'शोध प्रस्ताव',
        exampleTopic: 'Study into Solar Energy Storage Efficiency',
      },
      {
        id: 4,
        type: 'Event Proposal',
        explanation: 'Planning an exhibition, tournament, or seminar.',
        hindiMeaning: 'कार्यक्रम आयोजित करने का प्रस्ताव',
        exampleTopic: 'Annual Tech Fest & Hackathon 2026',
      },
      {
        id: 5,
        type: 'Training Proposal',
        explanation: 'Suggesting a professional skill upskilling programme.',
        hindiMeaning: 'प्रशिक्षण कार्यक्रम का प्रस्ताव',
        exampleTopic: 'Executive Business English Training',
      },
      {
        id: 6,
        type: 'Budget Proposal',
        explanation: 'Requesting financial allocation for departmental upgrades.',
        hindiMeaning: 'बजट संबंधी प्रस्ताव',
        exampleTopic: 'Library Digital Catalogue Expansion Grant',
      },
      {
        id: 7,
        type: 'Technical Proposal',
        explanation: 'Recommending engineering or IT architecture overhauls.',
        hindiMeaning: 'तकनीकी समाधान का प्रस्ताव',
        exampleTopic: 'Cloud Data Security & Firewall Upgrade',
      },
    ] as ProposalTypeItem[],

    structure: [
      {
        id: 1,
        section: 'Title (प्रस्ताव का शीर्षक)',
        explanation: 'Concise, purpose-driven title identifying the proposal.',
        hindiMeaning: 'प्रस्ताव का शीर्षक जो उद्देश्य को स्पष्ट करे।',
        essentialContent: 'Clear project name, e.g. "Proposal for Organising English Speaking Workshop"',
      },
      {
        id: 2,
        section: 'Introduction (विचार का परिचय)',
        explanation: 'Background context and intent behind submitting the proposal.',
        hindiMeaning: 'प्रस्ताव प्रस्तुत करने की पृष्ठभूमि और मुख्य विचार का परिचय।',
        essentialContent: 'I would like to propose... aimed at addressing...',
      },
      {
        id: 3,
        section: 'Problem Statement (समस्या का विवरण)',
        explanation: 'Clear articulation of the current pain point or deficiency.',
        hindiMeaning: 'वर्तमान समस्या या कमी का स्पष्ट और तथ्यात्मक विवरण।',
        essentialContent: 'Why the current situation is inadequate without this initiative.',
      },
      {
        id: 4,
        section: 'Objectives (उद्देश्य)',
        explanation: 'Specific, measurable targets to be achieved upon implementation.',
        hindiMeaning: 'विशिष्ट और प्राप्त करने योग्य लक्ष्यों की सूची।',
        essentialContent: 'Bullet points: To enhance fluency, To prepare students for interviews.',
      },
      {
        id: 5,
        section: 'Proposed Solution (प्रस्तावित समाधान)',
        explanation: 'What direct intervention or project is being recommended.',
        hindiMeaning: 'अनुशंसित प्रत्यक्ष समाधान या परियोजना का स्पष्ट विवरण।',
        essentialContent: 'Comprehensive outline of the planned workshop or installation.',
      },
      {
        id: 6,
        section: 'Methodology / Action Plan (कार्यान्वयन की प्रक्रिया)',
        explanation: 'Step-by-step phases, timeline, and operational execution steps.',
        hindiMeaning: 'चरणबद्ध समय-सारणी और व्यावहारिक क्रियान्वयन के कदम।',
        essentialContent: 'Phase 1: Setup, Phase 2: Execution, Phase 3: Evaluation.',
      },
      {
        id: 7,
        section: 'Resources Required (आवश्यक संसाधन)',
        explanation: 'Space, technology, trainers, equipment, and administrative backing.',
        hindiMeaning: 'स्थान, उपकरण, विशेषज्ञ, सामग्री और प्रशासनिक सहायता की सूची।',
        essentialContent: 'Projector, audio equipment, trainer stipend, study modules.',
      },
      {
        id: 8,
        section: 'Budget / Financials (अनुमानित खर्च)',
        explanation: 'Itemised monetary breakdown and funding justification.',
        hindiMeaning: 'मदवार अनुमानित खर्च और वित्तीय आवंटन का औचित्य।',
        essentialContent: 'Estimated table of expenditure and contingency margin.',
      },
      {
        id: 9,
        section: 'Expected Outcomes (अपेक्षित परिणाम)',
        explanation: 'Tangible deliverables, benefits to stakeholders, and value created.',
        hindiMeaning: 'विद्यार्थियों या संगठन को मिलने वाले प्रत्यक्ष लाभ और सुधार।',
        essentialContent: 'Higher employability, enhanced institutional reputation.',
      },
      {
        id: 10,
        section: 'Conclusion (अंतिम निवेदन / अनुशंसा)',
        explanation: 'Polite concluding request urging administrative approval and sanction.',
        hindiMeaning: 'प्रशासन से प्रस्ताव स्वीकार करने और संसाधन उपलब्ध कराने का विनम्र निवेदन।',
        essentialContent: 'I request the administration to approve this proposal and sanction...',
      },
    ] as ProposalStructureItem[],

    rules: [
      { id: 1, rule: 'Clearly explain your idea with sharp clarity.', hindi: 'अपने विचार को बिना किसी भ्रम के स्पष्ट रूप से समझाएँ।' },
      { id: 2, rule: 'Clearly diagnose and frame the underlying problem.', hindi: 'समस्या की सटीक पहचान करें और प्रमाण प्रस्तुत करें।' },
      { id: 3, rule: 'Set realistic, achievable, and measurable objectives.', hindi: 'वास्तविक और प्राप्त किए जा सकने वाले लक्ष्य निर्धारित करें।' },
      { id: 4, rule: 'Detail your proposed solution thoroughly.', hindi: 'अपने प्रस्तावित समाधान को बिंदुवार और तार्किक तरीके से समझाएँ।' },
      { id: 5, rule: 'Include a robust, phase-wise implementation plan.', hindi: 'उचित और व्यावहारिक कार्यान्वयन योजना अवश्य शामिल करें।' },
      { id: 6, rule: 'Provide an honest, transparent budget estimate.', hindi: 'संसाधनों और खर्च का पारदर्शी व तर्कसंगत अनुमान दें।' },
      { id: 7, rule: 'Highlight compelling, strategic benefits for stakeholders.', hindi: 'संस्थान और लाभार्थियों के लिए ठोस व दीर्घकालिक लाभ बताएं।' },
      { id: 8, rule: 'Maintain persuasive, respectful, and formal executive tone.', hindi: 'औपचारिक, विनम्र और विश्वास दिलाने वाली व्यावसायिक भाषा का प्रयोग करें।' },
    ],

    modelProposals: [
      {
        id: 'prop_ex1',
        title: 'Proposal for Organising an English Speaking Workshop',
        hindiTitle: 'अंग्रेजी बोलने की कार्यशाला आयोजित करने का प्रस्ताव',
        submittedTo: {
          english: 'Submitted To: The Principal, ABC College',
          hindi: 'प्रस्तुत: प्रधानाचार्य, ABC कॉलेज',
        },
        introduction: {
          english:
            'I would like to propose organising an English Speaking Workshop for college students. The purpose of this workshop is to improve students’ speaking abilities, confidence, and communication skills.',
          hindi:
            'मैं कॉलेज के विद्यार्थियों के लिए एक अंग्रेजी बोलने की कार्यशाला आयोजित करने का प्रस्ताव प्रस्तुत करना चाहता हूँ। इस कार्यशाला का उद्देश्य विद्यार्थियों की बोलने की क्षमता, आत्मविश्वास और संचार कौशल में सुधार करना है।',
        },
        objectives: {
          english: [
            'To improve English speaking skills.',
            'To develop confidence.',
            'To improve pronunciation.',
            'To prepare students for interviews.',
          ],
          hindi: [
            'अंग्रेजी बोलने के कौशल में सुधार करना।',
            'आत्मविश्वास विकसित करना।',
            'उच्चारण में सुधार करना।',
            'विद्यार्थियों को इंटरव्यू के लिए तैयार करना।',
          ],
        },
        proposedActivities: {
          english:
            'The workshop will include group discussions, role-plays, presentations, vocabulary exercises, and interview practice.',
          hindi:
            'इस कार्यशाला में समूह चर्चा, भूमिका अभिनय, प्रेजेंटेशन, शब्दावली अभ्यास और इंटरव्यू की तैयारी जैसी गतिविधियाँ शामिल होंगी।',
        },
        resourcesRequired: {
          english: ['Classroom', 'Projector', 'Microphone', 'Learning materials', 'Trainer'],
          hindi: ['कक्षा', 'प्रोजेक्टर', 'माइक्रोफोन', 'अध्ययन सामग्री', 'प्रशिक्षक'],
        },
        expectedOutcomes: {
          english:
            'Students will become more confident, improve their speaking skills, and communicate more effectively in professional situations.',
          hindi:
            'विद्यार्थियों में आत्मविश्वास बढ़ेगा, बोलने के कौशल में सुधार होगा और वे व्यावसायिक परिस्थितियों में अधिक प्रभावी ढंग से बातचीत कर पाएँगे।',
        },
        conclusion: {
          english:
            'I request the college administration to approve this proposal and provide the necessary resources to organise the workshop successfully.',
          hindi:
            'मैं कॉलेज प्रशासन से अनुरोध करता हूँ कि इस प्रस्ताव को स्वीकृति प्रदान करें और कार्यशाला को सफलतापूर्वक आयोजित करने के लिए आवश्यक संसाधन उपलब्ध कराएँ।',
        },
        submittedBy: {
          english: 'Submitted By: Rahul Sharma (English Literary Society Secretary)',
          hindi: 'प्रस्तुतकर्ता: राहुल शर्मा (अंग्रेजी साहित्य समिति सचिव)',
        },
      },
      {
        id: 'prop_ex2',
        title: 'Proposal for Installing Smart Classrooms in College',
        hindiTitle: 'कॉलेज में स्मार्ट क्लासरूम स्थापित करने का प्रस्ताव',
        introduction: {
          english:
            'I would like to propose the installation of smart classrooms in our college to improve the quality of education through modern technology.',
          hindi:
            'मैं आधुनिक तकनीक के माध्यम से शिक्षा की गुणवत्ता में सुधार करने के लिए हमारे कॉलेज में स्मार्ट क्लासरूम स्थापित करने का प्रस्ताव प्रस्तुत करना चाहता हूँ।',
        },
        problemStatement: {
          english:
            'Traditional classrooms mainly depend on textbooks and blackboards. Students sometimes find it difficult to understand complex topics without visual explanations.',
          hindi:
            'पारंपरिक कक्षाएँ मुख्य रूप से पुस्तकों और ब्लैकबोर्ड पर निर्भर करती हैं। कभी-कभी विद्यार्थियों को दृश्य उदाहरणों के बिना कठिन विषय समझने में परेशानी होती है।',
        },
        proposedSolution: {
          english:
            'Smart classrooms with projectors, digital screens, computers, and internet facilities should be installed.',
          hindi:
            'प्रोजेक्टर, डिजिटल स्क्रीन, कंप्यूटर और इंटरनेट सुविधाओं से युक्त स्मार्ट क्लासरूम स्थापित किए जाने चाहिए।',
        },
        expectedBenefits: {
          english: [
            'Better understanding of subjects.',
            'Interactive learning.',
            'Access to digital content.',
            'Improved student participation.',
          ],
          hindi: [
            'विषयों को बेहतर ढंग से समझना।',
            'इंटरैक्टिव शिक्षा।',
            'डिजिटल सामग्री तक पहुँच।',
            'विद्यार्थियों की भागीदारी में सुधार।',
          ],
        },
        conclusion: {
          english:
            'Smart classrooms will make teaching more effective and create better learning opportunities for students. Therefore, I request the administration to consider this proposal.',
          hindi:
            'स्मार्ट क्लासरूम शिक्षण को अधिक प्रभावी बनाएँगे और विद्यार्थियों के लिए बेहतर सीखने के अवसर पैदा करेंगे। इसलिए मैं प्रशासन से इस प्रस्ताव पर विचार करने का अनुरोध करता हूँ।',
        },
        submittedBy: {
          english: 'Submitted By: Academic Development Committee',
          hindi: 'प्रस्तुतकर्ता: शैक्षणिक विकास समिति',
        },
      },
      {
        id: 'prop_ex3',
        title: 'Proposal for Organising a Career Guidance Programme',
        hindiTitle: 'करियर मार्गदर्शन कार्यक्रम आयोजित करने का प्रस्ताव',
        introduction: {
          english:
            'Many students are confused about their career options after completing their education. I propose organising a career guidance programme to help students understand different career opportunities.',
          hindi:
            'कई विद्यार्थी अपनी शिक्षा पूरी करने के बाद करियर के विकल्पों को लेकर भ्रमित रहते हैं। मैं विद्यार्थियों को करियर के विभिन्न अवसरों को समझाने के लिए एक करियर मार्गदर्शन कार्यक्रम आयोजित करने का प्रस्ताव प्रस्तुत करता हूँ।',
        },
        objectives: {
          english: [
            'To provide career information.',
            'To explain job opportunities.',
            'To provide interview guidance.',
            'To improve career planning.',
          ],
          hindi: [
            'करियर से संबंधित जानकारी देना।',
            'रोजगार के अवसरों को समझाना।',
            'इंटरव्यू संबंधी मार्गदर्शन देना।',
            'करियर योजना बनाने में सुधार करना।',
          ],
        },
        proposedActivities: {
          english:
            'The programme will include expert sessions, career counselling, resume-writing workshops, and mock interviews.',
          hindi:
            'इस कार्यक्रम में विशेषज्ञों के सत्र, करियर काउंसलिंग, रिज्यूमे लेखन कार्यशाला और मॉक इंटरव्यू शामिल होंगे।',
        },
        expectedOutcomes: {
          english:
            'Students will understand different career paths and become better prepared for employment opportunities.',
          hindi:
            'विद्यार्थी करियर के विभिन्न रास्तों को समझेंगे और रोजगार के अवसरों के लिए बेहतर तरीके से तैयार होंगे।',
        },
        conclusion: {
          english:
            'I request the college administration to organise this programme for the benefit of students.',
          hindi:
            'मैं कॉलेज प्रशासन से विद्यार्थियों के लाभ के लिए इस कार्यक्रम को आयोजित करने का अनुरोध करता हूँ।',
        },
        submittedBy: {
          english: 'Submitted By: Student Career Cell',
          hindi: 'प्रस्तुतकर्ता: छात्र करियर प्रकोष्ठ',
        },
      },
    ] as ModelProposal[],
  },

  // ── PART 3: DIFFERENCE BETWEEN REPORT AND PROPOSAL ──
  part3Differences: {
    title: 'Difference Between Report and Proposal (रिपोर्ट और प्रस्ताव में अंतर)',
    mnemonic: {
      reportMnemonic: 'Report = What happened? (क्या हुआ?)',
      proposalMnemonic: 'Proposal = What should we do? (हमें क्या करना चाहिए?)',
    },
    comparisons: [
      {
        id: 1,
        criterion: 'Nature & Orientation (मूल स्वरूप)',
        reportWriting: {
          english: 'Describes an event or situation that already took place.',
          hindi: 'किसी घटना या स्थिति का वर्णन करता है जो पहले घटित हो चुकी है।',
        },
        proposalWriting: {
          english: 'Suggests a new idea, project, or forward-looking plan.',
          hindi: 'नया विचार, परियोजना या भविष्योन्मुखी योजना प्रस्तुत करता है।',
        },
      },
      {
        id: 2,
        criterion: 'Primary Question (मुख्य प्रश्न)',
        reportWriting: {
          english: 'Usually explains what happened, when, and who attended.',
          hindi: 'बताता है कि क्या हुआ, कब हुआ और कौन शामिल था।',
        },
        proposalWriting: {
          english: 'Explains what should be done, how, and why.',
          hindi: 'बताता है कि क्या किया जाना चाहिए, कैसे और क्यों।',
        },
      },
      {
        id: 3,
        criterion: 'Content Core (मुख्य सामग्री)',
        reportWriting: {
          english: 'Includes observations, factual details, findings, and conclusions.',
          hindi: 'अवलोकन, तथ्यात्मक विवरण, निष्कर्ष और परिणाम शामिल करता है।',
        },
        proposalWriting: {
          english: 'Includes problem statement, objectives, budget, and expected outcomes.',
          hindi: 'समस्या का विवरण, उद्देश्य, आवश्यक बजट और अपेक्षित परिणाम शामिल करता है।',
        },
      },
      {
        id: 4,
        criterion: 'Timeline of Writing (लिखने का समय)',
        reportWriting: {
          english: 'Often written after an activity, event, or investigation finishes.',
          hindi: 'अक्सर गतिविधि या घटना के समाप्त होने के बाद लिखी जाती है।',
        },
        proposalWriting: {
          english: 'Usually written before an activity begins to seek sanction or funds.',
          hindi: 'आमतौर पर गतिविधि शुरू होने से पहले स्वीकृति या बजट प्राप्त करने के लिए लिखा जाता है।',
        },
      },
      {
        id: 5,
        criterion: 'Dominant Tense (प्रमुख काल)',
        reportWriting: {
          english: 'Predominantly Past Tense (e.g. was organised, conducted, attended).',
          hindi: 'मुख्यतः भूतकाल (Past Tense) का प्रयोग होता है।',
        },
        proposalWriting: {
          english: 'Future Tense and Modal verbs (e.g. will organise, should provide, would enable).',
          hindi: 'भविष्यत् काल (Future) और Modals (will, should, would) का प्रयोग होता है।',
        },
      },
      {
        id: 6,
        criterion: 'Action Requested (अपेक्षित कार्यवाही)',
        reportWriting: {
          english: 'Requires acknowledgement, archive storage, or corrective follow-up.',
          hindi: 'रिकॉर्ड रखने, समीक्षा करने या सुधारात्मक कदम उठाने की अपेक्षा होती है।',
        },
        proposalWriting: {
          english: 'Requires immediate executive approval, resource allocation, and budget clearance.',
          hindi: 'तत्काल आधिकारिक स्वीकृति, संसाधन आवंटन और बजट पास करने की आवश्यकता होती है।',
        },
      },
    ] as ComparisonPoint[],
  },

  // ── PART 4: IMPORTANT VOCABULARY ──
  part4Vocabulary: [
    {
      id: 1,
      word: 'Organised',
      hindiMeaning: 'आयोजित किया',
      partOfSpeech: 'Verb / Adjective',
      exampleSentence: 'The engineering college organised an annual technical symposium.',
      hindiSentence: 'इंजीनियरिंग कॉलेज ने एक वार्षिक तकनीकी संगोष्ठी का आयोजन किया।',
    },
    {
      id: 2,
      word: 'Conducted',
      hindiMeaning: 'संचालित किया',
      partOfSpeech: 'Verb',
      exampleSentence: 'The placement cell conducted five rounds of mock interviews.',
      hindiSentence: 'प्लेसमेंट सेल ने मॉक इंटरव्यू के पांच दौर संचालित किए।',
    },
    {
      id: 3,
      word: 'Participants',
      hindiMeaning: 'प्रतिभागी',
      partOfSpeech: 'Noun',
      exampleSentence: 'Over two hundred participants registered for the robotics exhibition.',
      hindiSentence: 'रोबोटिक्स प्रदर्शनी के लिए दो सौ से अधिक प्रतिभागियों ने पंजीकरण कराया।',
    },
    {
      id: 4,
      word: 'Objective',
      hindiMeaning: 'उद्देश्य',
      partOfSpeech: 'Noun',
      exampleSentence: 'The primary objective of the proposal is to bridge the digital divide.',
      hindiSentence: 'प्रस्ताव का मुख्य उद्देश्य डिजिटल असमानता को समाप्त करना है।',
    },
    {
      id: 5,
      word: 'Implementation',
      hindiMeaning: 'कार्यान्वयन',
      partOfSpeech: 'Noun',
      exampleSentence: 'The implementation roadmap spans twelve weeks across three phases.',
      hindiSentence: 'कार्यान्वयन की रूपरेखा तीन चरणों में बारह सप्ताह तक विस्तृत है।',
    },
    {
      id: 6,
      word: 'Recommendation',
      hindiMeaning: 'सुझाव / सिफारिश',
      partOfSpeech: 'Noun',
      exampleSentence: 'The committee submitted a recommendation to upgrade the server infrastructure.',
      hindiSentence: 'समिति ने सर्वर ढांचे को अपग्रेड करने की सिफारिश प्रस्तुत की।',
    },
    {
      id: 7,
      word: 'Findings',
      hindiMeaning: 'निष्कर्ष / प्राप्त जानकारी',
      partOfSpeech: 'Noun (Plural)',
      exampleSentence: 'The inspection report highlighted key findings regarding electrical safety.',
      hindiSentence: 'निरीक्षण रिपोर्ट ने विद्युत सुरक्षा से जुड़े महत्वपूर्ण निष्कर्षों को रेखांकित किया।',
    },
    {
      id: 8,
      word: 'Outcome',
      hindiMeaning: 'परिणाम',
      partOfSpeech: 'Noun',
      exampleSentence: 'The tangible outcome of the drive was a 40% reduction in plastic waste.',
      hindiSentence: 'अभियान का प्रत्यक्ष परिणाम प्लास्टिक कचरे में 40% की कमी थी।',
    },
    {
      id: 9,
      word: 'Resources',
      hindiMeaning: 'संसाधन',
      partOfSpeech: 'Noun (Plural)',
      exampleSentence: 'Adequate physical and human resources are indispensable for project success.',
      hindiSentence: 'परियोजना की सफलता के लिए पर्याप्त भौतिक और मानव संसाधन अपरिहार्य हैं।',
    },
    {
      id: 10,
      word: 'Expenditure',
      hindiMeaning: 'खर्च / व्यय',
      partOfSpeech: 'Noun',
      exampleSentence: 'Total expenditure on audio-visual equipment remained within approved limits.',
      hindiSentence: 'ऑडियो-विजुअल उपकरणों पर कुल खर्च स्वीकृत सीमाओं के भीतर रहा।',
    },
    {
      id: 11,
      word: 'Estimated Cost',
      hindiMeaning: 'अनुमानित लागत',
      partOfSpeech: 'Noun Phrase',
      exampleSentence: 'The estimated cost of the smart classroom hardware is INR 3,50,000.',
      hindiSentence: 'स्मार्ट क्लासरूम हार्डवेयर की अनुमानित लागत 3,50,000 रुपये है।',
    },
    {
      id: 12,
      word: 'Approval',
      hindiMeaning: 'स्वीकृति',
      partOfSpeech: 'Noun',
      exampleSentence: 'The proposal is awaiting executive approval from the governing council.',
      hindiSentence: 'प्रस्ताव गवर्निंग काउंसिल से कार्यकारी स्वीकृति की प्रतीक्षा में है।',
    },
    {
      id: 13,
      word: 'Evaluation',
      hindiMeaning: 'मूल्यांकन',
      partOfSpeech: 'Noun',
      exampleSentence: 'Continuous evaluation ensures that the workshop maintains rigorous academic standards.',
      hindiSentence: 'निरंतर मूल्यांकन यह सुनिश्चित करता है कि कार्यशाला उच्च शैक्षणिक मानकों को बनाए रखे।',
    },
    {
      id: 14,
      word: 'Improvement',
      hindiMeaning: 'सुधार',
      partOfSpeech: 'Noun',
      exampleSentence: 'Substantial improvement in student articulation was observed within four weeks.',
      hindiSentence: 'चार सप्ताह के भीतर छात्रों की अभिव्यक्ति में महत्वपूर्ण सुधार देखा गया।',
    },
    {
      id: 15,
      word: 'Achievement',
      hindiMeaning: 'उपलब्धि',
      partOfSpeech: 'Noun',
      exampleSentence: 'Securing the state sports trophy was a historic achievement for the academy.',
      hindiSentence: 'राज्य खेल ट्रॉफी जीतना अकादमी के लिए एक ऐतिहासिक उपलब्धि थी।',
    },
    {
      id: 16,
      word: 'Beneficial',
      hindiMeaning: 'लाभदायक',
      partOfSpeech: 'Adjective',
      exampleSentence: 'Interactive simulations proved highly beneficial for mechanical engineering interns.',
      hindiSentence: 'मैकेनिकल इंजीनियरिंग प्रशिक्षुओं के लिए इंटरैक्टिव सिमुलेशन अत्यंत लाभदायक साबित हुए।',
    },
    {
      id: 17,
      word: 'Efficient',
      hindiMeaning: 'कुशल',
      partOfSpeech: 'Adjective',
      exampleSentence: 'An efficient laboratory setup minimises downtime and accelerates experimentation.',
      hindiSentence: 'एक कुशल प्रयोगशाला सेटअप डाउनटाइम को कम करता है और प्रयोगों को गति देता है।',
    },
    {
      id: 18,
      word: 'Feasible',
      hindiMeaning: 'व्यावहारिक / संभव',
      partOfSpeech: 'Adjective',
      exampleSentence: 'The technical feasibility study confirmed that the proposed solar grid is viable.',
      hindiSentence: 'तकनीकी व्यवहार्यता अध्ययन ने पुष्टि की कि प्रस्तावित सोलर ग्रिड संभव है।',
    },
    {
      id: 19,
      word: 'Sustainable',
      hindiMeaning: 'टिकाऊ',
      partOfSpeech: 'Adjective',
      exampleSentence: 'The green campus initiative advocates for sustainable recycling systems.',
      hindiSentence: 'हरित परिसर पहल टिकाऊ पुनर्चक्रण प्रणालियों की वकालत करती है।',
    },
    {
      id: 20,
      word: 'Administration',
      hindiMeaning: 'प्रशासन',
      partOfSpeech: 'Noun',
      exampleSentence: 'The college administration promptly sanctioned the emergency medical fund.',
      hindiSentence: 'कॉलेज प्रशासन ने आपातकालीन चिकित्सा कोष को तुरंत मंजूरी दे दी।',
    },
  ] as VocabularyItem[],

  // ── PART 5: WRITING TASKS ──
  part5WritingTasks: {
    reportTasks: [
      {
        id: 'rep_task_1',
        taskNumber: 1,
        type: 'report',
        title: 'Report on a College Sports Day',
        hindiTitle: 'कॉलेज खेल दिवस पर रिपोर्ट',
        promptEnglish: 'Write a comprehensive formal report about an annual sports day organised in your college.',
        promptHindi: 'अपने कॉलेज में आयोजित वार्षिक खेल दिवस के बारे में एक औपचारिक रिपोर्ट लिखें।',
        mandatoryPoints: [
          { english: 'Date and venue', hindi: 'तारीख और स्थान' },
          { english: 'Participating students and teams', hindi: 'भाग लेने वाले विद्यार्थी और टीमें' },
          { english: 'Track and field sports activities', hindi: 'खेल और एथलेटिक्स गतिविधियाँ' },
          { english: 'Winners, medals, and achievements', hindi: 'विजेता, पदक और उपलब्धियाँ' },
          { english: 'Formal conclusion and remarks', hindi: 'औपचारिक निष्कर्ष और समीक्षा' },
        ],
        modelHint:
          'Begin with title: "Report on Annual Sports Day 2026". Mention commencement by the sports officer, chief guest inauguration, relay events, football finals, and closing prize ceremony.',
      },
      {
        id: 'rep_task_2',
        taskNumber: 2,
        type: 'report',
        title: 'Report on a Technical Workshop on AI',
        hindiTitle: 'आर्टिफिशियल इंटेलिजेंस तकनीकी कार्यशाला पर रिपोर्ट',
        promptEnglish:
          'Write a report about a hands-on technical workshop organised in your college on Artificial Intelligence.',
        promptHindi:
          'अपने कॉलेज में आयोजित आर्टिफिशियल इंटेलिजेंस की व्यावहारिक तकनीकी कार्यशाला पर रिपोर्ट लिखें।',
        mandatoryPoints: [
          { english: 'Purpose and objectives of the workshop', hindi: 'कार्यशाला का उद्देश्य' },
          { english: 'Guest speaker profile and affiliation', hindi: 'मुख्य वक्ता का परिचय' },
          { english: 'Key AI topics and tools discussed', hindi: 'चर्चा किए गए AI विषय और टूल्स' },
          { english: 'Student participation and hands-on coding', hindi: 'विद्यार्थियों की भागीदारी व कोडिंग' },
          { english: 'Learning outcomes and future follow-up', hindi: 'सीखने के परिणाम व आगे की योजना' },
        ],
        modelHint:
          'Structure chronologically: Keynote by AI specialist, demo of neural networks, student coding session in computer lab, Q&A, and certification.',
      },
      {
        id: 'rep_task_3',
        taskNumber: 3,
        type: 'report',
        title: 'Report on an Educational Trip',
        hindiTitle: 'शैक्षणिक भ्रमण की रिपोर्ट',
        promptEnglish: 'Write a report about an educational trip organised by your college to a historical or scientific destination.',
        promptHindi: 'अपने कॉलेज द्वारा आयोजित शैक्षणिक भ्रमण के बारे में एक विस्तृत रिपोर्ट लिखें।',
        mandatoryPoints: [
          { english: 'Destination and departure details', hindi: 'गंतव्य स्थान और प्रस्थान विवरण' },
          { english: 'Date of visit and accompanying faculty', hindi: 'भ्रमण की तारीख और शिक्षक' },
          { english: 'Guided activities and site observations', hindi: 'मार्गदर्शित गतिविधियाँ और स्थल निरीक्षण' },
          { english: 'Practical learning experiences', hindi: 'व्यावहारिक अनुभव' },
          { english: 'Conclusion and educational value', hindi: 'निष्कर्ष और शैक्षणिक उपयोगिता' },
        ],
        modelHint:
          'Highlight observations made during the visit, interactions with site engineers or curators, and collective safety adherence.',
      },
      {
        id: 'rep_task_4',
        taskNumber: 4,
        type: 'report',
        title: 'Report on a Blood Donation Camp',
        hindiTitle: 'रक्तदान शिविर पर रिपोर्ट',
        promptEnglish: 'Write a report about a voluntary blood donation camp organised in your institution in collaboration with a hospital.',
        promptHindi: 'अपने संस्थान में एक प्रतिष्ठित अस्पताल के सहयोग से आयोजित स्वैच्छिक रक्तदान शिविर पर रिपोर्ट लिखें।',
        mandatoryPoints: [
          { english: 'Purpose and humanitarian drive', hindi: 'उद्देश्य और मानवीय भावना' },
          { english: 'Organisers and medical partners', hindi: 'आयोजक और चिकित्सा दल' },
          { english: 'Number of donors and units collected', hindi: 'प्रतिभागियों और एकत्रित यूनिट्स की संख्या' },
          { english: 'Safety precautions and screening', hindi: 'सुरक्षा जाँच और स्वास्थ्य परीक्षण' },
          { english: 'Results, felicitation, and conclusion', hindi: 'परिणाम, सम्मान और निष्कर्ष' },
        ],
        modelHint:
          'Specify exact figures: 120 units collected, Red Cross participation, refreshment distribution, and certificates issued.',
      },
      {
        id: 'rep_task_5',
        taskNumber: 5,
        type: 'report',
        title: 'Report on a Cyber Security Awareness Programme',
        hindiTitle: 'साइबर सुरक्षा जागरूकता कार्यक्रम पर रिपोर्ट',
        promptEnglish: 'Write a report about a cyber security awareness programme conducted in your college auditorium.',
        promptHindi: 'अपने कॉलेज ऑडिटोरियम में आयोजित साइबर सुरक्षा जागरूकता कार्यक्रम पर रिपोर्ट लिखें।',
        mandatoryPoints: [
          { english: 'Programme introduction and necessity', hindi: 'कार्यक्रम का परिचय व आवश्यकता' },
          { english: 'Cyber security threats covered (phishing, malware)', hindi: 'चर्चा किए गए खतरे (फिशिंग, मैलवेयर)' },
          { english: 'Expert guidance and live demonstrations', hindi: 'विशेषज्ञ मार्गदर्शन और लाइव डेमो' },
          { english: 'Student questions and discussions', hindi: 'विद्यार्थियों के प्रश्न और चर्चा' },
          { english: 'Conclusion and cybersecurity pledges taken', hindi: 'निष्कर्ष और डिजिटल सुरक्षा संकल्प' },
        ],
        modelHint:
          'Emphasise real-world password hygiene, dual-factor authentication demonstrations, and student feedback summaries.',
      },
    ] as WritingTask[],

    proposalTasks: [
      {
        id: 'prop_task_1',
        taskNumber: 1,
        type: 'proposal',
        title: 'Proposal for Starting a Language Lab',
        hindiTitle: 'अंग्रेजी भाषा प्रयोगशाला स्थापित करने का प्रस्ताव',
        promptEnglish:
          'Write a formal proposal addressed to your college principal requesting the establishment of a state-of-the-art English Language Lab.',
        promptHindi:
          'अपने कॉलेज के प्रधानाचार्य को अत्याधुनिक अंग्रेजी भाषा प्रयोगशाला स्थापित करने का अनुरोध करते हुए प्रस्ताव लिखें।',
        mandatoryPoints: [
          { english: 'Introduction and institutional justification', hindi: 'परिचय और संस्थागत औचित्य' },
          { english: 'Clear objectives (fluency, phonetics, placement)', hindi: 'स्पष्ट उद्देश्य (प्रवाह, स्वर-विज्ञान, प्लेसमेंट)' },
          { english: 'Required equipment (computers, headsets, interactive software)', hindi: 'आवश्यक उपकरण (कंप्यूटर, हेडसेट, सॉफ्टवेयर)' },
          { english: 'Proposed weekly activities and timetable', hindi: 'प्रस्तावित साप्ताहिक गतिविधियाँ और समय-सारणी' },
          { english: 'Expected benefits and return on investment', hindi: 'अपेक्षित लाभ और संस्थागत लाभ' },
        ],
        modelHint:
          'Address directly: "To: The Principal". Quantify requirements: 30 computer terminals, noise-canceling headsets, and CEFR-aligned software.',
      },
      {
        id: 'prop_task_2',
        taskNumber: 2,
        type: 'proposal',
        title: 'Proposal for Starting a Coding Club',
        hindiTitle: 'कोडिंग क्लब शुरू करने का प्रस्ताव',
        promptEnglish: 'Write a proposal to the Head of Computer Science Department to establish a student-led Coding Club.',
        promptHindi: 'कंप्यूटर साइंस विभागाध्यक्ष को छात्र-संचालित कोडिंग क्लब स्थापित करने का प्रस्ताव लिखें।',
        mandatoryPoints: [
          { english: 'Purpose and mission statement', hindi: 'उद्देश्य और क्लब का मिशन' },
          { english: 'Target programming languages (Python, C++, Web)', hindi: 'लक्षित प्रोग्रामिंग भाषाएँ' },
          { english: 'Weekly activities, peer hackathons, and challenges', hindi: 'साप्ताहिक गतिविधियाँ व हैकथॉन' },
          { english: 'Required resources (lab access, mentor support)', hindi: 'आवश्यक संसाधन (लैब एक्सेस, मेंटर)' },
          { english: 'Expected outcomes and competitive rankings', hindi: 'अपेक्षित परिणाम और कोडिंग रैंकिंग' },
        ],
        modelHint:
          'Explain how weekend hackathons and algorithmic contests will improve student placement in software product companies.',
      },
      {
        id: 'prop_task_3',
        taskNumber: 3,
        type: 'proposal',
        title: 'Proposal for Organising a Job Fair',
        hindiTitle: 'रोजगार मेला आयोजित करने का प्रस्ताव',
        promptEnglish: 'Write a proposal to the college management requesting permission and budget to organise a Mega Job Fair on campus.',
        promptHindi: 'कॉलेज प्रबंधन को परिसर में मेगा जॉब फेयर आयोजित करने की अनुमति और बजट हेतु प्रस्ताव लिखें।',
        mandatoryPoints: [
          { english: 'Objectives and target final-year graduates', hindi: 'उद्देश्य और लक्षित अंतिम वर्ष के स्नातक' },
          { english: 'Invited participating companies and industry domains', hindi: 'आमंत्रित कंपनियाँ और उद्योग क्षेत्र' },
          { english: 'Required logistical arrangements (stalls, interview rooms)', hindi: 'आवश्यक व्यवस्थाएँ (स्टॉल, साक्षात्कार कक्ष)' },
          { english: 'Estimated expenditure and sponsorship strategy', hindi: 'अनुमानित बजट और प्रायोजन रणनीति' },
          { english: 'Expected placement percentage and college goodwill', hindi: 'अपेक्षित प्लेसमेंट प्रतिशत और प्रतिष्ठा' },
        ],
        modelHint:
          'Highlight corporate outreach, 25 hiring partners, interview room allocations, hospitality budget, and measurable hire rate.',
      },
      {
        id: 'prop_task_4',
        taskNumber: 4,
        type: 'proposal',
        title: 'Proposal for Installing a Modern Computer Laboratory',
        hindiTitle: 'आधुनिक कंप्यूटर प्रयोगशाला स्थापित करने का प्रस्ताव',
        promptEnglish: 'Write a proposal requesting the installation of a new high-performance computing laboratory.',
        promptHindi: 'एक नई उच्च क्षमता वाली कंप्यूटर प्रयोगशाला स्थापित करने का अनुरोध करते हुए प्रस्ताव लिखें।',
        mandatoryPoints: [
          { english: 'Current lab bottlenecks and hardware obsolescence', hindi: 'वर्तमान प्रयोगशाला की कमियाँ और पुरानी तकनीक' },
          { english: 'Proposed cutting-edge workstation specifications', hindi: 'प्रस्तावित आधुनिक वर्कस्टेशन विनिर्देश' },
          { english: 'Hardware and networking requirements', hindi: 'हार्डवेयर और हाई-स्पीड नेटवर्किंग' },
          { english: 'Estimated capital budget and vendor procurement', hindi: 'अनुमानित पूंजीगत बजट व खरीद प्रक्रिया' },
          { english: 'Academic benefits for research and deep learning', hindi: 'शोध व डीप लर्निंग हेतु शैक्षणिक लाभ' },
        ],
        modelHint:
          'Detail the deficiency: Existing systems take 40 minutes for compiler builds; new systems will support AI frameworks.',
      },
      {
        id: 'prop_task_5',
        taskNumber: 5,
        type: 'proposal',
        title: 'Proposal for an Environmental Awareness Campaign',
        hindiTitle: 'पर्यावरण जागरूकता अभियान आयोजित करने का प्रस्ताव',
        promptEnglish: 'Write a proposal for launching a campus-wide Environmental Sustainability Campaign.',
        promptHindi: 'कॉलेज परिसर में व्यापक पर्यावरण जागरूकता और स्थिरता अभियान आयोजित करने का प्रस्ताव लिखें।',
        mandatoryPoints: [
          { english: 'Campaign goals (zero single-use plastic, tree plantation)', hindi: 'अभियान के लक्ष्य (प्लास्टिक-मुक्त, वृक्षारोपण)' },
          { english: 'Proposed activities and street plays', hindi: 'प्रस्तावित गतिविधियाँ और नुक्कड़ नाटक' },
          { english: 'Resources required (saplings, recycling bins, banners)', hindi: 'आवश्यक संसाधन (पौधे, कूड़ेदान, बैनर)' },
          { english: 'Execution phases over green environment week', hindi: 'हरित पर्यावरण सप्ताह में चरणबद्ध कार्यान्वयन' },
          { english: 'Expected ecological impact and campus cleanliness', hindi: 'अपेक्षित पारिस्थितिक प्रभाव और परिसर स्वच्छता' },
        ],
        modelHint:
          'Outline 5 green deliverables: 100 new saplings, segregation bins at every floor, student pledges, and solar awareness sessions.',
      },
    ] as WritingTask[],
  },

  // ── PART 6: WRITING ASSESSMENT RUBRIC ──
  part6AssessmentRubric: {
    totalMarks: 20,
    criteria: [
      {
        id: 'format',
        name: 'Proper Format (सही प्रारूप)',
        hindiName: 'सही प्रारूप एवं संरचना',
        maxMarks: 4,
        descriptors: {
          excellent:
            'Strictly conforms to executive conventions (clear Title, Date/Venue, Headings, Subheadings, Sign-off).',
          adequate: 'Standard layout maintained; minor structural omissions or uneven heading hierarchy.',
          needsImprovement: 'Lacks standard formal format, missing essential headers or sign-off.',
        },
      },
      {
        id: 'introduction',
        name: 'Introduction (परिचय)',
        hindiName: 'परिचय एवं पृष्ठभूमि',
        maxMarks: 3,
        descriptors: {
          excellent: 'Concise, sharp, and directly establishes the context, purpose, and institutional scope.',
          adequate: 'Provides context but lacks sharpness or omits crucial timeline/background elements.',
          needsImprovement: 'Vague, abrupt, or fails to define what the report/proposal addresses.',
        },
      },
      {
        id: 'content',
        name: 'Content and Details (सामग्री एवं विवरण)',
        hindiName: 'सामग्री, तथ्य एवं विवरण',
        maxMarks: 5,
        descriptors: {
          excellent: 'Rich, comprehensive, factual, with chronological details, realistic figures, and specific milestones.',
          adequate: 'Adequate coverage of core points; could feature more specific evidence or operational depth.',
          needsImprovement: 'Superficial, generic bullet points, or missing required mandatory prompt items.',
        },
      },
      {
        id: 'grammar_vocab',
        name: 'Grammar and Vocabulary (व्याकरण एवं शब्दावली)',
        hindiName: 'व्याकरण, काल एवं शब्दावली',
        maxMarks: 4,
        descriptors: {
          excellent:
            'Sophisticated C1 professional lexicon, accurate tense discipline (past for reports, modals for proposals), zero spelling errors.',
          adequate: 'Generally accurate with minor tense shifts or basic conversational phrasing.',
          needsImprovement: 'Frequent grammatical breakdowns, tense inconsistencies, or incorrect vocabulary choice.',
        },
      },
      {
        id: 'organization',
        name: 'Organisation and Clarity (व्यवस्था एवं स्पष्टता)',
        hindiName: 'व्यवस्था, प्रवाह एवं स्पष्टता',
        maxMarks: 2,
        descriptors: {
          excellent: 'Flawless logical progression, cohesive transitional linkers, and clean visual readability.',
          adequate: 'Readable with clear paragraphs; occasional abrupt transitions between ideas.',
          needsImprovement: 'Disjointed sentences, poor paragraphing, or haphazard flow.',
        },
      },
      {
        id: 'conclusion',
        name: 'Conclusion (निष्कर्ष एवं अनुशंसा)',
        hindiName: 'निष्कर्ष एवं अंतिम सुझाव',
        maxMarks: 2,
        descriptors: {
          excellent: 'Decisive, impactful summary with actionable recommendations or courteous administrative appeal.',
          adequate: 'Appropriate wrap-up but slightly repetitive or hurried.',
          needsImprovement: 'Missing conclusion or ends mid-thought without resolution.',
        },
      },
    ] as AssessmentRubricCriterion[],
  },
};

