export interface SpeakingAssessmentTask {
  id: number;
  taskNumber: number;
  heading: string;
  topic: string;
  imageSrc: string;
  category: string;
  timeLimitSeconds: number; // 180 seconds = 3 minutes
  guidingQuestions: string[];
  suggestedVocabulary: string[];
  sampleDescription: string;
}

export const SPEAKING_ASSESSMENT_TASKS: SpeakingAssessmentTask[] = [
  {
    id: 1,
    taskNumber: 1,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Modern Workplace & Collaborative Team Meeting',
    imageSrc: '/images/speaking/task_01.jpg',
    category: 'Professional & Business Communication',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'What are the people doing around the conference table?',
      'Describe the atmosphere, body language, and expressions of the team members.',
      'What equipment and technology are visible in the workspace?',
      'Why is collaborative teamwork essential in a modern company?',
    ],
    suggestedVocabulary: [
      'collaboration',
      'brainstorming',
      'open-plan office',
      'active engagement',
      'professional demeanor',
      'innovative strategies',
      'mutual respect',
    ],
    sampleDescription:
      'In this image, a dynamic group of colleagues is gathered around a wooden table in a contemporary office setting. They appear deeply engaged in a collaborative discussion, reviewing digital content on their laptops while sharing ideas. The natural lighting and relaxed attire reflect a progressive, team-oriented work environment.',
  },
  {
    id: 2,
    taskNumber: 2,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Bustling Restaurant & Culinary Service',
    imageSrc: '/images/speaking/task_02.jpg',
    category: 'Hospitality & Social Dining',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Describe the layout of the dining area and kitchen in the restaurant.',
      'What are the staff and customers doing in this scene?',
      'How does the lighting and interior design contribute to the dining experience?',
      'What makes dining out a popular social activity across cultures?',
    ],
    suggestedVocabulary: [
      'culinary presentation',
      'vibrant ambiance',
      'attentive hospitality',
      'gastronomy',
      'social gathering',
      'bustling atmosphere',
      'open kitchen',
    ],
    sampleDescription:
      'This image depicts a vibrant, bustling restaurant dining room filled with patrons enjoying their meals. The kitchen staff and servers are actively catering to guests, moving seamlessly between the kitchen and dining area. The warm interior lighting and stylish decor create an inviting, lively social atmosphere.',
  },
  {
    id: 3,
    taskNumber: 3,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'International Airport & Global Travel',
    imageSrc: '/images/speaking/task_03.jpg',
    category: 'Travel & Transportation',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'What is happening in the airport concourse?',
      'Describe the travelers, their luggage, and the departure views outside the glass windows.',
      'What emotions do people often experience while traveling internationally?',
      'How has commercial aviation shaped modern global connections?',
    ],
    suggestedVocabulary: [
      'passenger concourse',
      'flight departure',
      'tarmac view',
      'luggage & boarding',
      'cultural exchange',
      'anticipation & wanderlust',
      'aviation terminal',
    ],
    sampleDescription:
      'The photograph shows the spacious concourse of an international airport terminal. Passengers carrying travel bags are gazing through expansive glass windows toward commercial airliners on the tarmac. The modern architectural curves and open skies evoke a sense of journey, international connection, and excitement for new destinations.',
  },
  {
    id: 4,
    taskNumber: 4,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'University Library & Academic Study',
    imageSrc: '/images/speaking/task_04.jpg',
    category: 'Education & Research',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Describe the architectural design and bookshelves of the library.',
      'What are the researchers or students doing at the study desks?',
      'How does a library environment facilitate deep concentration and knowledge discovery?',
      'What is the balance between physical books and digital learning today?',
    ],
    suggestedVocabulary: [
      'academic repository',
      'intellectual curiosity',
      'scholarly research',
      'lofty bookshelves',
      'diligent study',
      'peaceful sanctuary',
      'comprehensive archives',
    ],
    sampleDescription:
      'The image portrays a magnificent university library lined with floor-to-ceiling bookshelves holding thousands of volumes. Students and scholars are seated along wooden study desks, deeply focused on reading, writing, and academic analysis. The tranquil and dignified environment encourages rigorous scholarly pursuit.',
  },
  {
    id: 5,
    taskNumber: 5,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Family Cooking & Home Life',
    imageSrc: '/images/speaking/task_05.jpg',
    category: 'Family & Lifestyle',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Who is in the kitchen and what ingredients or utensils are they using?',
      'Describe the emotional connection and cooperation between family members.',
      'How does sharing a home-cooked meal strengthen family bonds?',
      'What cooking traditions do you cherish in your own culture?',
    ],
    suggestedVocabulary: [
      'home-cooked meal',
      'culinary traditions',
      'quality family time',
      'wholesome nutrition',
      'kitchen camaraderie',
      'shared responsibility',
      'warmth and affection',
    ],
    sampleDescription:
      'This heartwarming scene showcases family members preparing a fresh, wholesome meal together in a brightly lit kitchen. Fresh vegetables and ingredients are neatly arranged on the countertop as they chop, stir, and converse. The smiles and shared tasks reflect genuine affection, connection, and family teamwork.',
  },
  {
    id: 6,
    taskNumber: 6,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Community Park & Outdoor Recreation',
    imageSrc: '/images/speaking/task_06.jpg',
    category: 'Health, Nature & Well-being',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'What activities are people enjoying across the green park grounds?',
      'Describe the weather, natural surroundings, trees, and background skyline.',
      'Why are public green spaces vital for physical fitness and mental health in urban areas?',
      'How do you personally prefer spending time in nature?',
    ],
    suggestedVocabulary: [
      'recreational parkland',
      'lush green lawn',
      'mental tranquility',
      'active lifestyle',
      'communal leisure',
      'urban oasis',
      'sunlit afternoon',
    ],
    sampleDescription:
      'The picture shows a sunny urban park where local residents are gathered to enjoy the pleasant weather. Groups of people are resting on the grass, strolling along tree-lined pathways, and participating in outdoor recreation. The contrast between lush greenery and distant city skyline illustrates the vital role of public parks as urban sanctuaries.',
  },
  {
    id: 7,
    taskNumber: 7,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Hospital Healthcare & Medical Professionalism',
    imageSrc: '/images/speaking/task_07.jpg',
    category: 'Healthcare & Science',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Describe the clinical setting, uniforms, and medical technology shown.',
      'What is the interaction between the medical practitioners and patients?',
      'What essential qualities make a compassionate and skilled medical caregiver?',
      'Why is accessible, high-standard healthcare fundamental to every society?',
    ],
    suggestedVocabulary: [
      'medical practitioners',
      'compassionate care',
      'clinical excellence',
      'diagnostic equipment',
      'patient consultation',
      'healthcare infrastructure',
      'empathy and dedication',
    ],
    sampleDescription:
      'In this clean and modern hospital environment, healthcare professionals in medical scrubs are attending to their patient responsibilities with care and diligence. The specialized medical instruments and organized workstations demonstrate precision, hygiene, and tireless dedication to human well-being and health recovery.',
  },
  {
    id: 8,
    taskNumber: 8,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Engineering & Urban Construction Project',
    imageSrc: '/images/speaking/task_08.jpg',
    category: 'Engineering & Infrastructure',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Describe the construction site, cranes, machinery, and rising structure.',
      'What safety gear are the engineers and workers wearing?',
      'How do civil engineering and architecture transform modern urban living?',
      'What challenges do construction teams face regarding safety and environmental impact?',
    ],
    suggestedVocabulary: [
      'architectural blueprint',
      'structural engineering',
      'protective safety equipment',
      'tower cranes',
      'urban development',
      'heavy machinery',
      'metropolitan infrastructure',
    ],
    sampleDescription:
      'This image captures an active civil engineering site with towering cranes and steel frameworks reaching skyward. Site engineers wearing protective hard hats and high-visibility vests are conferring over architectural plans. The organized coordination highlights modern engineering precision and urban development.',
  },
  {
    id: 9,
    taskNumber: 9,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Art Gallery & Cultural Exhibition',
    imageSrc: '/images/speaking/task_09.jpg',
    category: 'Arts, Culture & History',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'Describe the gallery space, the paintings or sculptures displayed, and the visitors.',
      'How are the visitors reacting as they observe the artworks?',
      'What role do public museums and art galleries play in preserving heritage and inspiring creativity?',
      'What genre or style of visual art resonates most with you?',
    ],
    suggestedVocabulary: [
      'curated exhibition',
      'artistic expression',
      'aesthetic appreciation',
      'cultural preservation',
      'gallery curator',
      'visual masterpieces',
      'contemplative visitors',
    ],
    sampleDescription:
      'The photograph depicts a spacious, minimalist art museum where visitors quietly contemplate framed canvases and installations mounted along high white walls. Spotlights highlight the textures and colors of the artwork. The thoughtful visitors demonstrate the power of visual art to evoke emotion, reflection, and cultural appreciation.',
  },
  {
    id: 10,
    taskNumber: 10,
    heading: 'Describe the image and speak for 3 minutes in English',
    topic: 'Environmental Volunteering & Nature Protection',
    imageSrc: '/images/speaking/task_10.jpg',
    category: 'Environment & Community Action',
    timeLimitSeconds: 180,
    guidingQuestions: [
      'What environmental task are the volunteers engaged in together?',
      'Describe the outdoor setting, tools used, and the spirit of community cooperation.',
      'Why is individual and grassroots volunteer work vital for environmental sustainability?',
      'How can local communities inspire young people to protect our natural ecosystems?',
    ],
    suggestedVocabulary: [
      'grassroots volunteering',
      'environmental stewardship',
      'ecosystem restoration',
      'community solidarity',
      'sustainable future',
      'collective action',
      'hands-on conservation',
    ],
    sampleDescription:
      'A dedicated group of diverse community volunteers is shown collaborating outdoors to protect and restore their natural surroundings. Equipped with gloves and gardening equipment, they are planting trees and cleaning the area. Their united dedication embodies positive civic responsibility and proactive environmental stewardship.',
  },
];
