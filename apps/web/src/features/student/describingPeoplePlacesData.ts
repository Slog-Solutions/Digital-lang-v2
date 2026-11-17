/**
 * describingPeoplePlacesData.ts
 * Curriculum data for:
 * Level A2 Elementary -> Describing People and Places
 */

export interface DescribingVisualCard {
  id: string;
  word: string;
  hindiMeaning: string;
  sentence: string;
  sentenceHindi: string;
  imageUrl: string;
  alt: string;
  category: 'appearance' | 'place';
}

export interface VocabWord {
  english: string;
  hindi: string;
  category: 'appearance' | 'personality' | 'behaviour' | 'place';
  exampleEn?: string;
  exampleHi?: string;
}

export interface DescribingParagraph {
  id: string;
  title: string;
  hindiTitle: string;
  icon: string;
  textEn: string;
  textHi: string;
}

export interface SentenceStructureRule {
  structure: string;
  example: string;
  hindi: string;
  note?: string;
}

export interface DescribingMCQQuestion {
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

export const DESCRIBING_PEOPLE_PLACES_DATA = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Describing_People_And_Places',
    displayName: 'Describing People and Places',
    badge: 'A2 Elementary • Adjectives & Descriptive Language',
  },

  learningObjectives:
    'By the end of this lesson, students will be able to describe physical appearance, personality traits, and behaviour of people, describe physical attributes and atmospheres of places, construct descriptive sentences using adjectives, and complete a self-description.',

  video: {
    id: 'dpp_video_lesson',
    title: 'Describing People & Places Video Masterclass',
    filename: 'Describing people and places final.mp4',
    description:
      'Watch the comprehensive video masterclass covering adjectives, physical appearance, personality traits, and describing places in English.',
    primarySrc: '/videos/Describing people and places final.mp4',
    secondarySrc: '/videos/describing_people_places_final.mp4',
    fallbackSrc: '/data/video/Describing people and places final.mp4',
  },

  definition: {
    title: '1. What is Describing? (वर्णन करना क्या होता है?)',
    english: 'Describing means telling someone how a person or place looks, behaves, or feels.',
    hindi: 'Describing का मतलब है किसी व्यक्ति या जगह के बारे में बताना कि वह कैसी दिखती है, उसका स्वभाव कैसा है या वह जगह कैसी है।',
    examples: [
      { en: 'Rahul is tall.', hi: 'राहुल लंबा है।' },
      { en: 'My school is beautiful.', hi: 'मेरा स्कूल सुंदर है।' },
    ],
    adjectiveNoteEn: 'We use Adjectives to describe people and places. Adjectives are words that tell us more about a person, place, animal or thing.',
    adjectiveNoteHi: 'हम लोगों और जगहों का वर्णन करने के लिए विशेषण (Adjectives) का प्रयोग करते हैं। विशेषण वे शब्द होते हैं जो हमें किसी व्यक्ति, जगह, जानवर या वस्तु के बारे में अतिरिक्त जानकारी देते हैं।',
    adjectiveExamples: ['Beautiful', 'Tall', 'Short', 'Kind', 'Clean', 'Big', 'Small', 'Friendly'],
  },

  people: {
    title: '2. Describing People (व्यक्तियों का वर्णन करना)',
    subtitle: 'When we describe a person, we talk about four key dimensions:',
    dimensions: [
      { id: 'dim_appearance', nameEn: 'Physical Appearance', nameHi: 'शारीरिक बनावट', desc: 'How a person looks' },
      { id: 'dim_personality', nameEn: 'Personality', nameHi: 'व्यक्तित्व / स्वभाव', desc: 'What kind of person someone is' },
      { id: 'dim_behaviour', nameEn: 'Behaviour', nameHi: 'व्यवहार', desc: 'How a person acts and treats others' },
      { id: 'dim_qualities', nameEn: 'Qualities', nameHi: 'गुण', desc: 'Special skills and admirable traits' },
    ],

    // Part A: Physical Appearance Visual Cards
    appearanceCards: [
      {
        id: 'app_tall',
        word: 'Tall',
        hindiMeaning: 'लंबा',
        sentence: 'Rahul is tall.',
        sentenceHindi: 'राहुल लंबा है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/cN2lQAOJgOtbAIrPoIKt6cU75OjdT6effoNH9GeBRAZHB0JxxRm3nncNq4yf9FheOIvR_hPaVRvH25WFoSjoCcadBb1UeUhL_y8ThSNGWKxi9ZcbxPe74H_lj8FpgioS1gcmRHdX_FsVNh61eS5iU0URuon1Y-oaTvA8AHEwpbDPlpLJepYF6pqPiNv8UvKB?purpose=inline',
        alt: 'Portrait of tall happy smiling young Indian man',
        category: 'appearance',
      },
      {
        id: 'app_short',
        word: 'Short',
        hindiMeaning: 'छोटा / कम लंबाई वाला',
        sentence: 'She is short.',
        sentenceHindi: 'वह छोटे कद की है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/dxHzh8_zSJ-v_rNR2jjJp-TptRpGwES7bdYfaZ-rMlJxJTA3aQJIPMN0p4fIcG9H31Nt0303zNhqvrgtnWdBlZObCcliUYQnjeTPe6Sy3hq9JIaVHI1C6Y4fe3Xl-G7htJfkzSaEChWH-RKP9QwRt_xTN7bfxy9mwlwhkeJSgYM?purpose=inline',
        alt: 'Indian woman walking outdoors',
        category: 'appearance',
      },
      {
        id: 'app_beautiful',
        word: 'Beautiful',
        hindiMeaning: 'सुंदर',
        sentence: 'She is beautiful.',
        sentenceHindi: 'वह सुंदर है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/l5pySrmrNTv5naqIqIK6dzdkkCUcYlSgVFVNeh1z1-q57s_0dkIalWSKc_v3F_O2Z7eAEQZaE3GifLmP7SLqSe1XQqdfLDanqai_umTB562JY10VzOz1I5n6sB7tctZFTZgyluU-FVNcv07azvJnAshF2lkHLWcRW153a9i-Sw4?purpose=inline',
        alt: 'Smiling confident young Indian woman student',
        category: 'appearance',
      },
      {
        id: 'app_handsome',
        word: 'Handsome',
        hindiMeaning: 'आकर्षक / सुंदर',
        sentence: 'He is handsome.',
        sentenceHindi: 'वह आकर्षक है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/SIOZMvvQ705z9sjgElIelqsPpPyzp226ode2glXQ6VQaJb8hBkA52XQF1NtKAEnnZiD-27Iq6ygwX0iU0QoSybF8BfZDHqiw7efgH735Xfk55Asqesp1tawjJW475ZXKRBPl5a0SozZMELO600EO08uErbVGIZtZFxCZPe1wQ6wOC0nEIcFR9Ez6E76ihWoB?purpose=inline',
        alt: 'Portrait of happy handsome Indian young man smiling outdoors',
        category: 'appearance',
      },
    ] as DescribingVisualCard[],

    // More Appearance Words
    appearanceVocab: [
      { english: 'Thin', hindi: 'पतला', category: 'appearance' },
      { english: 'Fat', hindi: 'मोटा', category: 'appearance' },
      { english: 'Slim', hindi: 'छरहरा', category: 'appearance' },
      { english: 'Young', hindi: 'जवान', category: 'appearance' },
      { english: 'Old', hindi: 'बूढ़ा / वृद्ध', category: 'appearance' },
      { english: 'Strong', hindi: 'मजबूत', category: 'appearance' },
      { english: 'Weak', hindi: 'कमजोर', category: 'appearance' },
      { english: 'Smart', hindi: 'होशियार / आकर्षक', category: 'appearance' },
      { english: 'Curly hair', hindi: 'घुंघराले बाल', category: 'appearance' },
      { english: 'Straight hair', hindi: 'सीधे बाल', category: 'appearance' },
      { english: 'Long hair', hindi: 'लंबे बाल', category: 'appearance' },
      { english: 'Short hair', hindi: 'छोटे बाल', category: 'appearance' },
    ] as VocabWord[],

    // Part B: Personality Words
    personalityVocab: [
      { english: 'Kind', hindi: 'दयालु', category: 'personality' },
      { english: 'Honest', hindi: 'ईमानदार', category: 'personality' },
      { english: 'Friendly', hindi: 'मिलनसार', category: 'personality' },
      { english: 'Helpful', hindi: 'मददगार', category: 'personality' },
      { english: 'Funny', hindi: 'मजाकिया', category: 'personality' },
      { english: 'Polite', hindi: 'विनम्र', category: 'personality' },
      { english: 'Hardworking', hindi: 'मेहनती', category: 'personality' },
      { english: 'Intelligent', hindi: 'बुद्धिमान', category: 'personality' },
      { english: 'Confident', hindi: 'आत्मविश्वासी', category: 'personality' },
      { english: 'Lazy', hindi: 'आलसी', category: 'personality' },
      { english: 'Shy', hindi: 'शर्मीला', category: 'personality' },
      { english: 'Brave', hindi: 'बहादुर', category: 'personality' },
      { english: 'Patient', hindi: 'धैर्यवान', category: 'personality' },
      { english: 'Cheerful', hindi: 'खुशमिजाज', category: 'personality' },
    ] as VocabWord[],

    personalityExamples: [
      { en: 'Rahul is very helpful.', hi: 'राहुल बहुत मददगार है।' },
      { en: 'My teacher is kind.', hi: 'मेरे शिक्षक दयालु हैं।' },
      { en: 'She is intelligent.', hi: 'वह बुद्धिमान है।' },
      { en: 'My friend is funny.', hi: 'मेरा दोस्त मजाकिया है।' },
      { en: 'He is hardworking.', hi: 'वह मेहनती है।' },
    ],

    // Part C: Behaviour Words
    behaviourVocab: [
      { english: 'Respectful', hindi: 'सम्मान करने वाला', category: 'behaviour' },
      { english: 'Caring', hindi: 'देखभाल करने वाला', category: 'behaviour' },
      { english: 'Rude', hindi: 'असभ्य', category: 'behaviour' },
      { english: 'Gentle', hindi: 'शांत / विनम्र', category: 'behaviour' },
      { english: 'Generous', hindi: 'उदार', category: 'behaviour' },
      { english: 'Selfish', hindi: 'स्वार्थी', category: 'behaviour' },
    ] as VocabWord[],

    behaviourExamples: [
      { en: 'He respects everyone.', hi: 'वह सभी का सम्मान करता है।' },
      { en: 'She helps poor people.', hi: 'वह गरीब लोगों की मदद करती है।' },
      { en: 'He talks politely.', hi: 'वह विनम्रता से बात करता है।' },
    ],
  },

  places: {
    title: '3. Describing Places (जगहों का वर्णन करना)',
    subtitle: 'When we describe a place, we focus on five primary features:',
    dimensions: [
      { id: 'dim_size', nameEn: 'Size', nameHi: 'आकार' },
      { id: 'dim_beauty', nameEn: 'Beauty', nameHi: 'सुंदरता' },
      { id: 'dim_env', nameEn: 'Environment', nameHi: 'वातावरण' },
      { id: 'dim_clean', nameEn: 'Cleanliness', nameHi: 'सफाई' },
      { id: 'dim_loc', nameEn: 'Location', nameHi: 'स्थान' },
    ],

    // Part A: Place Visual Cards
    placeCards: [
      {
        id: 'plc_beautiful',
        word: 'Beautiful',
        hindiMeaning: 'सुंदर',
        sentence: 'The place is beautiful.',
        sentenceHindi: 'यह जगह सुंदर है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/dr4IAag8Va9o_H5AV0DyxAnZ421zjqioYtJQiNDHlkVgsh6Pk9nF0hhUd87KRlTKa73sUEue-RZxEPX7z8VnS5tqapop8Tm4ppDfeP6ckSx0dxPTnbxp3qBM-0pIZ49EHEJtQHRj-E2uBTs-xRyP5rl4gEKs4JorpbFVeG18CAZO6rZbNsROzSXvVjRYNLKb?purpose=inline',
        alt: 'Scenic green mountain valley and serene landscape',
        category: 'place',
      },
      {
        id: 'plc_large',
        word: 'Large',
        hindiMeaning: 'बड़ा',
        sentence: 'My college is large.',
        sentenceHindi: 'मेरा कॉलेज बड़ा है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/gHGHORIF8zyXCv-l7JpYkFkYtOLsf-88EopnA4TIQ7PdesBzN33jbyp7FWZO1MGsujBzbRwpY0C4E5ZEVqcyhBqn0iwo4n-QM6_HqlrW6Ape3OUdSaT5n1buwCKYvrYZBiRGALGiEPaK2Ktn2HfjF6UgHDVWF2qe9KkFGaDB7AY?purpose=inline',
        alt: 'Modern university college campus buildings',
        category: 'place',
      },
      {
        id: 'plc_clean',
        word: 'Clean',
        hindiMeaning: 'साफ',
        sentence: 'The park is clean.',
        sentenceHindi: 'पार्क साफ है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/iOfwVvuYK-ntjpjKiajPoQMcXsV30bdqa1Ff8tHVLhEUr0e2_jneIyuhUHUHp_fxd2i5sW_JZTGiYHo6xU7To3nGtpmHrq3jszZnf3-jcxe8AH-y8HklcZbv-Nr-xyNKtU16rkz5H6gcBMx03bfI0ROdLMoD_T-xCU4q8_HXhJc?purpose=inline',
        alt: 'Clean green public city park with paved pathways',
        category: 'place',
      },
      {
        id: 'plc_crowded',
        word: 'Crowded',
        hindiMeaning: 'भीड़भाड़ वाला',
        sentence: 'The market is crowded.',
        sentenceHindi: 'बाजार में भीड़ है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/vIGq-QX46wKd7iqJQvQfph7eTGeX9JNKDw6cBMfUt_BVAZ_bm8Va00JMmiSsKnv1Q-i6QM0JxDAXZz-1R9KPhmTnbablx7ftpXuV9cKlZ_I-8Lnwr9VA-1N_LfDVXvNCQ8nVB94LVZhPM9dtkDdI_v482v2REpGD4setg3GrUo0?purpose=inline',
        alt: 'Bustling crowded city street market and commuters',
        category: 'place',
      },
    ] as DescribingVisualCard[],

    // Part B: More Place Vocabulary
    placeVocab: [
      { english: 'Big', hindi: 'बड़ा', category: 'place' },
      { english: 'Small', hindi: 'छोटा', category: 'place' },
      { english: 'Beautiful', hindi: 'सुंदर', category: 'place' },
      { english: 'Peaceful', hindi: 'शांतिपूर्ण', category: 'place' },
      { english: 'Noisy', hindi: 'शोरगुल वाला', category: 'place' },
      { english: 'Quiet', hindi: 'शांत', category: 'place' },
      { english: 'Clean', hindi: 'साफ', category: 'place' },
      { english: 'Dirty', hindi: 'गंदा', category: 'place' },
      { english: 'Crowded', hindi: 'भीड़भाड़ वाला', category: 'place' },
      { english: 'Green', hindi: 'हरा-भरा', category: 'place' },
      { english: 'Modern', hindi: 'आधुनिक', category: 'place' },
      { english: 'Historical', hindi: 'ऐतिहासिक', category: 'place' },
      { english: 'Famous', hindi: 'प्रसिद्ध', category: 'place' },
      { english: 'Pleasant', hindi: 'सुहावना', category: 'place' },
      { english: 'Spacious', hindi: 'खुला / विशाल', category: 'place' },
      { english: 'Developing', hindi: 'विकसित हो रहा', category: 'place' },
    ] as VocabWord[],

    // Part C: Sample Place Paragraphs
    paragraphs: [
      {
        id: 'para_college',
        title: '1. My College',
        hindiTitle: 'मेरा कॉलेज',
        icon: '🎓',
        textEn:
          'My college is very beautiful. It has big classrooms and a large library. The campus is clean and peaceful. Many students study there.',
        textHi:
          'मेरा कॉलेज बहुत सुंदर है। इसमें बड़े क्लासरूम और एक बड़ी लाइब्रेरी है। कॉलेज का परिसर साफ और शांतिपूर्ण है। वहाँ कई विद्यार्थी पढ़ते हैं।',
      },
      {
        id: 'para_city',
        title: '2. My City',
        hindiTitle: 'मेरा शहर',
        icon: '🏙️',
        textEn:
          'My city is beautiful and crowded. It has many markets, schools and hospitals. The people are friendly. There are many parks and restaurants.',
        textHi:
          'मेरा शहर सुंदर और भीड़भाड़ वाला है। यहाँ कई बाजार, स्कूल और अस्पताल हैं। यहाँ के लोग मिलनसार हैं। यहाँ कई पार्क और रेस्टोरेंट हैं।',
      },
      {
        id: 'para_village',
        title: '3. My Village',
        hindiTitle: 'मेरा गाँव',
        icon: '🏡',
        textEn:
          'My village is small and peaceful. It has green fields and fresh air. The people are helpful and friendly. I love my village.',
        textHi:
          'मेरा गाँव छोटा और शांत है। यहाँ हरे-भरे खेत और ताजी हवा है। यहाँ के लोग मददगार और मिलनसार हैं। मुझे अपना गाँव पसंद है।',
      },
    ] as DescribingParagraph[],
  },

  sentenceStructures: {
    title: '4. How to Make Descriptive Sentences (वर्णन करने वाले वाक्य कैसे बनाएं)',
    subtitle: 'Use these simple sentence structures to describe any person or place effortlessly:',
    rules: [
      {
        structure: 'Person + is + adjective',
        example: 'He is honest.',
        hindi: 'वह ईमानदार है।',
      },
      {
        structure: 'Person + has + feature',
        example: 'She has long hair.',
        hindi: 'उसके लंबे बाल हैं।',
      },
      {
        structure: 'Person + looks + adjective',
        example: 'He looks smart.',
        hindi: 'वह होशियार दिखता है।',
      },
      {
        structure: 'Place + is + adjective',
        example: 'The park is clean.',
        hindi: 'पार्क साफ है।',
      },
      {
        structure: 'Place + has + noun',
        example: 'My city has many parks.',
        hindi: 'मेरे शहर में कई पार्क हैं।',
      },
      {
        structure: 'Place + is located in + place',
        example: 'My school is located in Roorkee.',
        hindi: 'मेरा स्कूल रुड़की में स्थित है।',
      },
    ] as SentenceStructureRule[],

    rememberBox: [
      { word: 'Is', hindi: 'है' },
      { word: 'Has', hindi: 'उसके पास है / इसमें है' },
      { word: 'Looks', hindi: 'दिखता है / दिखती है' },
      { word: 'Located', hindi: 'स्थित' },
    ],
  },

  practiceWriting: {
    title: '5. Practice – Describe Yourself (खुद का वर्णन करें)',
    subtitle:
      'Write a short paragraph describing yourself in English using the adjectives and sentence structures you learned.',
    placeholder:
      'Example:\nMy name is Rahul. I am tall and slim with straight black hair. I am hardworking and friendly. I always try to be helpful to my classmates. I live in a beautiful and peaceful city...',
    prompts: [
      'What is your name and physical appearance? (Tall, short, hair type)',
      'What are your best personality traits? (Kind, honest, hardworking, polite)',
      'What place do you live in, and what is it like? (Clean, green, crowded, peaceful)',
    ],
  },

  quiz: {
    title: '6. MCQ Practice Test (बहुविकल्पीय अभ्यास परीक्षा)',
    subtitle: '10 Questions • 10 Marks • Describing People & Places',
    totalQuestions: 10,
    totalMarks: 10,
    passingScore: 6,
    questions: [
      {
        id: 1,
        question: "Which word describes a person's personality?",
        options: {
          A: 'Tall',
          B: 'Honest',
          C: 'Blue',
          D: 'Big',
        },
        correctAnswer: 'B',
        explanation: "'Honest' (ईमानदार) describes a person's personality and character traits.",
      },
      {
        id: 2,
        question: "What is the Hindi meaning of 'Friendly'?",
        options: {
          A: 'आलसी',
          B: 'गुस्सैल',
          C: 'मिलनसार',
          D: 'कमजोर',
        },
        correctAnswer: 'C',
        explanation: "'Friendly' का हिंदी अर्थ 'मिलनसार' (pleasant, sociable) होता है।",
      },
      {
        id: 3,
        question: 'Which word describes a clean place?',
        options: {
          A: 'Dirty',
          B: 'Noisy',
          C: 'Crowded',
          D: 'Clean',
        },
        correctAnswer: 'D',
        explanation: "'Clean' (साफ) is the adjective used to describe a place free of dirt or rubbish.",
      },
      {
        id: 4,
        question: 'Rahul is very _____. He always helps others.',
        options: {
          A: 'Helpful',
          B: 'Lazy',
          C: 'Rude',
          D: 'Selfish',
        },
        correctAnswer: 'A',
        explanation: "Someone who always helps others is described as 'Helpful' (मददगार).",
      },
      {
        id: 5,
        question: 'Which word describes physical appearance?',
        options: {
          A: 'Honest',
          B: 'Brave',
          C: 'Tall',
          D: 'Kind',
        },
        correctAnswer: 'C',
        explanation: "'Tall' (लंबा) describes height and physical appearance of a person.",
      },
      {
        id: 6,
        question: 'The park is peaceful. What does peaceful mean?',
        options: {
          A: 'शोरगुल वाला',
          B: 'शांतिपूर्ण',
          C: 'गंदा',
          D: 'भीड़भाड़ वाला',
        },
        correctAnswer: 'B',
        explanation: "'Peaceful' का हिंदी अर्थ 'शांतिपूर्ण' (calm and quiet) होता है।",
      },
      {
        id: 7,
        question: 'She _____ long black hair.',
        options: {
          A: 'is',
          B: 'have',
          C: 'has',
          D: 'are',
        },
        correctAnswer: 'C',
        explanation: "With the third-person singular pronoun 'She', we use 'has' for physical attributes.",
      },
      {
        id: 8,
        question: 'My city is very _____. There are many people and vehicles.',
        options: {
          A: 'Quiet',
          B: 'Crowded',
          C: 'Empty',
          D: 'Small',
        },
        correctAnswer: 'B',
        explanation: "A place with lots of people and heavy traffic is 'Crowded' (भीड़भाड़ वाला).",
      },
      {
        id: 9,
        question: 'Which sentence is grammatically correct?',
        options: {
          A: 'He are honest.',
          B: 'He have honest.',
          C: 'He is honest.',
          D: 'He am honest.',
        },
        correctAnswer: 'C',
        explanation: "'He' takes the singular form of be ('is'): 'He is honest.' (वह ईमानदार है।)",
      },
      {
        id: 10,
        question: "Which word means 'ऐतिहासिक'?",
        options: {
          A: 'Historical',
          B: 'Modern',
          C: 'Beautiful',
          D: 'Famous',
        },
        correctAnswer: 'A',
        explanation: "'Historical' का हिंदी अर्थ 'ऐतिहासिक' (connected with history) होता है।",
      },
    ] as DescribingMCQQuestion[],
  },
};

