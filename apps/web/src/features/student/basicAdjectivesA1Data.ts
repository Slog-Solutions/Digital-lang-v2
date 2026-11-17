export interface BilingualWord {
  en: string;
  hi: string;
}

export interface BilingualSentence {
  en: string;
  hi: string;
}

export interface AdjectiveTypeSection {
  typeNumber: number;
  title: string;
  subtitleEn: string;
  subtitleHi: string;
  columns: Array<'Adjective' | 'Word' | 'Hindi' | 'Use'>;
  rows: Array<{ en: string; hi: string; use?: string }>;
  examples: BilingualSentence[];
}

export interface DegreeRow {
  positive: string;
  comparative: string;
  superlative: string;
  hindi?: string;
}

export interface Ex1IdentifyItem {
  id: number;
  sentence: string;
  answer: string;
}

export interface Ex2FillBlankItem {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface Ex3DegreeItem {
  id: number;
  positive: string;
  comparative: string;
  superlative: string;
}

export interface Ex4McqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const INTRO_ADJECTIVE_EXAMPLES: BilingualWord[] = [
  { en: 'Beautiful', hi: 'सुंदर' },
  { en: 'Tall', hi: 'लंबा' },
  { en: 'Short', hi: 'छोटा' },
  { en: 'Big', hi: 'बड़ा' },
  { en: 'Small', hi: 'छोटा' },
  { en: 'Happy', hi: 'खुश' },
  { en: 'Red', hi: 'लाल' },
  { en: 'Good', hi: 'अच्छा' },
];

export const ADJECTIVE_TYPES: AdjectiveTypeSection[] = [
  {
    typeNumber: 1,
    title: 'Type 1: Adjective of Quality (गुणवाचक विशेषण)',
    subtitleEn: 'It tells us about the quality or nature of a person, animal, or thing.',
    subtitleHi: 'यह किसी व्यक्ति, वस्तु या जानवर के गुण या स्वभाव के बारे में बताता है।',
    columns: ['Adjective', 'Hindi'],
    rows: [
      { en: 'Good', hi: 'अच्छा' },
      { en: 'Bad', hi: 'बुरा' },
      { en: 'Beautiful', hi: 'सुंदर' },
      { en: 'Honest', hi: 'ईमानदार' },
      { en: 'Clever', hi: 'चालाक' },
      { en: 'Intelligent', hi: 'बुद्धिमान' },
      { en: 'Brave', hi: 'बहादुर' },
      { en: 'Kind', hi: 'दयालु' },
      { en: 'Lazy', hi: 'आलसी' },
      { en: 'Hardworking', hi: 'मेहनती' },
    ],
    examples: [
      { en: 'Rahul is an intelligent boy.', hi: 'राहुल एक बुद्धिमान लड़का है।' },
      { en: 'She is a beautiful girl.', hi: 'वह एक सुंदर लड़की है।' },
      { en: 'He is an honest man.', hi: 'वह एक ईमानदार आदमी है।' },
      { en: 'This is a good book.', hi: 'यह एक अच्छी किताब है।' },
    ],
  },
  {
    typeNumber: 2,
    title: 'Type 2: Adjective of Quantity (परिमाणवाचक विशेषण)',
    subtitleEn: 'It tells us how much of something is present.',
    subtitleHi: 'यह बताता है कि किसी चीज़ की कितनी मात्रा है।',
    columns: ['Adjective', 'Hindi'],
    rows: [
      { en: 'Some', hi: 'कुछ' },
      { en: 'Much', hi: 'अधिक' },
      { en: 'Little', hi: 'थोड़ा' },
      { en: 'Enough', hi: 'पर्याप्त' },
      { en: 'All', hi: 'सभी' },
      { en: 'No', hi: 'कोई नहीं' },
      { en: 'Sufficient', hi: 'पर्याप्त' },
    ],
    examples: [
      { en: 'I have some water.', hi: 'मेरे पास थोड़ा पानी है।' },
      { en: 'There is little milk in the glass.', hi: 'गिलास में थोड़ा दूध है।' },
      { en: 'We have enough food.', hi: 'हमारे पास पर्याप्त भोजन है।' },
      { en: 'He has much work.', hi: 'उसके पास बहुत काम है।' },
    ],
  },
  {
    typeNumber: 3,
    title: 'Type 3: Adjective of Number (संख्यावाचक विशेषण)',
    subtitleEn: 'It tells us how many persons or things are present or their order.',
    subtitleHi: 'यह बताता है कि कितने व्यक्ति या वस्तुएँ हैं या उनका क्रम क्या है।',
    columns: ['Adjective', 'Hindi'],
    rows: [
      { en: 'One', hi: 'एक' },
      { en: 'Two', hi: 'दो' },
      { en: 'Three', hi: 'तीन' },
      { en: 'First', hi: 'पहला' },
      { en: 'Second', hi: 'दूसरा' },
      { en: 'Third', hi: 'तीसरा' },
      { en: 'Many', hi: 'अनेक' },
      { en: 'Several', hi: 'कई' },
      { en: 'Few', hi: 'कुछ' },
    ],
    examples: [
      { en: 'I have two brothers.', hi: 'मेरे दो भाई हैं।' },
      { en: 'She has three books.', hi: 'उसके पास तीन किताबें हैं।' },
      { en: 'Rahul is the first student.', hi: 'राहुल पहला विद्यार्थी है।' },
      { en: 'Many students are present.', hi: 'कई विद्यार्थी उपस्थित हैं।' },
    ],
  },
  {
    typeNumber: 4,
    title: 'Type 4: Demonstrative Adjectives (संकेतवाचक विशेषण)',
    subtitleEn: 'These adjectives point towards a particular person or thing.',
    subtitleHi: 'ये किसी विशेष व्यक्ति या वस्तु की ओर संकेत करते हैं।',
    columns: ['Word', 'Hindi', 'Use'],
    rows: [
      { en: 'This', hi: 'यह', use: 'One thing nearby' },
      { en: 'That', hi: 'वह', use: 'One thing far away' },
      { en: 'These', hi: 'ये', use: 'Many things nearby' },
      { en: 'Those', hi: 'वे', use: 'Many things far away' },
    ],
    examples: [
      { en: 'This book is interesting.', hi: 'यह किताब रोचक है।' },
      { en: 'That boy is tall.', hi: 'वह लड़का लंबा है।' },
      { en: 'These apples are fresh.', hi: 'ये सेब ताज़े हैं।' },
      { en: 'Those students are intelligent.', hi: 'वे विद्यार्थी बुद्धिमान हैं।' },
    ],
  },
  {
    typeNumber: 5,
    title: 'Type 5: Possessive Adjectives (संबंधवाचक विशेषण)',
    subtitleEn: 'These adjectives show ownership or possession.',
    subtitleHi: 'ये बताते हैं कि कोई वस्तु किसकी है।',
    columns: ['Word', 'Hindi'],
    rows: [
      { en: 'My', hi: 'मेरा / मेरी' },
      { en: 'Your', hi: 'तुम्हारा / आपका' },
      { en: 'His', hi: 'उसका (पुरुष)' },
      { en: 'Her', hi: 'उसका (महिला)' },
      { en: 'Its', hi: 'इसका / उसका' },
      { en: 'Our', hi: 'हमारा' },
      { en: 'Their', hi: 'उनका' },
    ],
    examples: [
      { en: 'This is my book.', hi: 'यह मेरी किताब है।' },
      { en: 'This is your pen.', hi: 'यह तुम्हारा पेन है।' },
      { en: 'His father is a doctor.', hi: 'उसके पिता डॉक्टर हैं।' },
      { en: 'Her dress is beautiful.', hi: 'उसकी ड्रेस सुंदर है।' },
      { en: 'Our school is big.', hi: 'हमारा स्कूल बड़ा है।' },
      { en: 'Their house is beautiful.', hi: 'उनका घर सुंदर है।' },
    ],
  },
  {
    typeNumber: 6,
    title: 'Type 6: Interrogative Adjectives (प्रश्नवाचक विशेषण)',
    subtitleEn: 'These adjectives are used to ask questions about nouns.',
    subtitleHi: 'इनका प्रयोग संज्ञा के बारे में प्रश्न पूछने के लिए किया जाता है।',
    columns: ['Word', 'Hindi'],
    rows: [
      { en: 'Which', hi: 'कौन-सा' },
      { en: 'What', hi: 'क्या / कौन-सा' },
      { en: 'Whose', hi: 'किसका' },
    ],
    examples: [
      { en: 'Which book do you want?', hi: 'तुम्हें कौन-सी किताब चाहिए?' },
      { en: 'What colour do you like?', hi: 'तुम्हें कौन-सा रंग पसंद है?' },
      { en: 'Whose bag is this?', hi: 'यह किसका बैग है?' },
    ],
  },
];

export const DEGREE_CARDS = [
  {
    number: '1',
    title: 'Positive Degree (सामान्य अवस्था)',
    descEn: 'It describes one person or thing without comparison.',
    descHi: 'इसमें किसी की विशेषता बताई जाती है, तुलना नहीं की जाती।',
    exampleEn: 'Rahul is tall.',
    exampleHi: 'राहुल लंबा है।',
  },
  {
    number: '2',
    title: 'Comparative Degree (तुलनात्मक अवस्था)',
    descEn: 'It compares two persons or things.',
    descHi: 'इसमें दो व्यक्तियों या वस्तुओं की तुलना की जाती है।',
    exampleEn: 'Rahul is taller than Aman.',
    exampleHi: 'राहुल अमन से लंबा है।',
  },
  {
    number: '3',
    title: 'Superlative Degree (सर्वोच्च अवस्था)',
    descEn: 'It compares more than two persons or things and shows the highest degree.',
    descHi: 'इसमें तीन या अधिक व्यक्तियों या वस्तुओं में सबसे अधिक विशेषता बताई जाती है।',
    exampleEn: 'Rahul is the tallest boy in the class.',
    exampleHi: 'राहुल कक्षा में सबसे लंबा लड़का है।',
  },
];

export const DEGREE_EXAMPLES: DegreeRow[] = [
  { positive: 'Tall', comparative: 'Taller', superlative: 'Tallest', hindi: 'लंबा' },
  { positive: 'Small', comparative: 'Smaller', superlative: 'Smallest', hindi: 'छोटा' },
  { positive: 'Big', comparative: 'Bigger', superlative: 'Biggest', hindi: 'बड़ा' },
  { positive: 'Fast', comparative: 'Faster', superlative: 'Fastest', hindi: 'तेज' },
  { positive: 'Strong', comparative: 'Stronger', superlative: 'Strongest', hindi: 'ताकतवर' },
  { positive: 'Short', comparative: 'Shorter', superlative: 'Shortest', hindi: 'छोटा' },
  { positive: 'Beautiful', comparative: 'More beautiful', superlative: 'Most beautiful', hindi: 'सुंदर' },
  { positive: 'Intelligent', comparative: 'More intelligent', superlative: 'Most intelligent', hindi: 'बुद्धिमान' },
  { positive: 'Good', comparative: 'Better', superlative: 'Best', hindi: 'अच्छा' },
  { positive: 'Bad', comparative: 'Worse', superlative: 'Worst', hindi: 'बुरा' },
];

export const COMMON_DAILY_ADJECTIVES: BilingualWord[] = [
  { en: 'Happy', hi: 'खुश' },
  { en: 'Sad', hi: 'उदास' },
  { en: 'Angry', hi: 'गुस्सा' },
  { en: 'Hungry', hi: 'भूखा' },
  { en: 'Thirsty', hi: 'प्यासा' },
  { en: 'Tired', hi: 'थका हुआ' },
  { en: 'Beautiful', hi: 'सुंदर' },
  { en: 'Ugly', hi: 'बदसूरत' },
  { en: 'Clean', hi: 'साफ' },
  { en: 'Dirty', hi: 'गंदा' },
  { en: 'Hot', hi: 'गर्म' },
  { en: 'Cold', hi: 'ठंडा' },
  { en: 'New', hi: 'नया' },
  { en: 'Old', hi: 'पुराना' },
  { en: 'Young', hi: 'जवान' },
  { en: 'Rich', hi: 'अमीर' },
  { en: 'Poor', hi: 'गरीब' },
  { en: 'Easy', hi: 'आसान' },
  { en: 'Difficult', hi: 'कठिन' },
  { en: 'Expensive', hi: 'महँगा' },
  { en: 'Cheap', hi: 'सस्ता' },
  { en: 'Strong', hi: 'मजबूत' },
  { en: 'Weak', hi: 'कमजोर' },
  { en: 'Sweet', hi: 'मीठा' },
  { en: 'Sour', hi: 'खट्टा' },
];

export const SENTENCE_USAGE_EXAMPLES: BilingualSentence[] = [
  { en: 'He is a good boy.', hi: 'वह एक अच्छा लड़का है।' },
  { en: 'She has long hair.', hi: 'उसके बाल लंबे हैं।' },
  { en: 'This is a big house.', hi: 'यह एक बड़ा घर है।' },
  { en: 'The water is cold.', hi: 'पानी ठंडा है।' },
  { en: 'My bag is heavy.', hi: 'मेरा बैग भारी है।' },
  { en: 'The flower is beautiful.', hi: 'फूल सुंदर है।' },
  { en: 'I am hungry.', hi: 'मुझे भूख लगी है।' },
  { en: 'He is very intelligent.', hi: 'वह बहुत बुद्धिमान है।' },
  { en: 'This question is easy.', hi: 'यह प्रश्न आसान है।' },
  { en: 'The road is wide.', hi: 'सड़क चौड़ी है।' },
];

export const EXERCISE_1_ITEMS: Ex1IdentifyItem[] = [
  { id: 1, sentence: 'Rahul is a clever boy.', answer: 'Clever' },
  { id: 2, sentence: 'She has a red dress.', answer: 'Red' },
  { id: 3, sentence: 'This is a beautiful flower.', answer: 'Beautiful' },
  { id: 4, sentence: 'The elephant is big.', answer: 'Big' },
  { id: 5, sentence: 'I have a new mobile.', answer: 'New' },
  { id: 6, sentence: 'He is a hardworking student.', answer: 'Hardworking' },
  { id: 7, sentence: 'The water is cold.', answer: 'Cold' },
  { id: 8, sentence: 'My father is tall.', answer: 'Tall' },
  { id: 9, sentence: 'It is a difficult question.', answer: 'Difficult' },
  { id: 10, sentence: 'The mango is sweet.', answer: 'Sweet' },
];

export const EXERCISE_2_ITEMS: Ex2FillBlankItem[] = [
  { id: 1, before: 'An elephant is a', after: 'animal.', choices: ['big', 'small'], answer: 'Big' },
  { id: 2, before: 'Ice is', after: '.', choices: ['hot', 'cold'], answer: 'Cold' },
  { id: 3, before: 'A rabbit is a', after: 'animal.', choices: ['fast', 'slow'], answer: 'Fast' },
  { id: 4, before: 'Sugar is', after: '.', choices: ['sweet', 'sour'], answer: 'Sweet' },
  { id: 5, before: 'The sun is', after: '.', choices: ['cold', 'hot'], answer: 'Hot' },
  { id: 6, before: 'A lion is a', after: 'animal.', choices: ['brave', 'weak'], answer: 'Brave' },
  { id: 7, before: 'A feather is', after: '.', choices: ['heavy', 'light'], answer: 'Light' },
  { id: 8, before: 'A diamond is', after: '.', choices: ['cheap', 'expensive'], answer: 'Expensive' },
  { id: 9, before: 'A clean room is', after: '.', choices: ['dirty', 'neat'], answer: 'Neat' },
  { id: 10, before: 'A student who studies hard is', after: '.', choices: ['lazy', 'hardworking'], answer: 'Hardworking' },
];

export const EXERCISE_3_ITEMS: Ex3DegreeItem[] = [
  { id: 1, positive: 'Tall', comparative: 'Taller', superlative: 'Tallest' },
  { id: 2, positive: 'Small', comparative: 'Smaller', superlative: 'Smallest' },
  { id: 3, positive: 'Fast', comparative: 'Faster', superlative: 'Fastest' },
  { id: 4, positive: 'Big', comparative: 'Bigger', superlative: 'Biggest' },
  { id: 5, positive: 'Good', comparative: 'Better', superlative: 'Best' },
  { id: 6, positive: 'Bad', comparative: 'Worse', superlative: 'Worst' },
  { id: 7, positive: 'Beautiful', comparative: 'More beautiful', superlative: 'Most beautiful' },
  { id: 8, positive: 'Strong', comparative: 'Stronger', superlative: 'Strongest' },
];

export const EXERCISE_4_ITEMS: Ex4McqItem[] = [
  {
    id: 1,
    question: 'What is an adjective?',
    options: [
      { id: 'A', text: 'Naming word' },
      { id: 'B', text: 'Action word' },
      { id: 'C', text: 'Describing word' },
      { id: 'D', text: 'Joining word' },
    ],
    correctOption: 'C',
  },
  {
    id: 2,
    question: 'Identify the adjective: "She has a beautiful dress."',
    options: [
      { id: 'A', text: 'She' },
      { id: 'B', text: 'Has' },
      { id: 'C', text: 'Beautiful' },
      { id: 'D', text: 'Dress' },
    ],
    correctOption: 'C',
  },
  {
    id: 3,
    question: 'Which is an adjective?',
    options: [
      { id: 'A', text: 'Run' },
      { id: 'B', text: 'Happy' },
      { id: 'C', text: 'Quickly' },
      { id: 'D', text: 'Eat' },
    ],
    correctOption: 'B',
  },
  {
    id: 4,
    question: 'What is the comparative degree of Tall?',
    options: [
      { id: 'A', text: 'Tallest' },
      { id: 'B', text: 'Taller' },
      { id: 'C', text: 'More tall' },
      { id: 'D', text: 'Talling' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: 'What is the superlative degree of Good?',
    options: [
      { id: 'A', text: 'Gooder' },
      { id: 'B', text: 'Best' },
      { id: 'C', text: 'Better' },
      { id: 'D', text: 'Goodest' },
    ],
    correctOption: 'B',
  },
  {
    id: 6,
    question: 'Which is a possessive adjective?',
    options: [
      { id: 'A', text: 'Beautiful' },
      { id: 'B', text: 'Quickly' },
      { id: 'C', text: 'My' },
      { id: 'D', text: 'Run' },
    ],
    correctOption: 'C',
  },
  {
    id: 7,
    question: 'Which is a demonstrative adjective?',
    options: [
      { id: 'A', text: 'This' },
      { id: 'B', text: 'Happy' },
      { id: 'C', text: 'Strong' },
      { id: 'D', text: 'Slowly' },
    ],
    correctOption: 'A',
  },
  {
    id: 8,
    question: 'What is the opposite of Expensive?',
    options: [
      { id: 'A', text: 'Costly' },
      { id: 'B', text: 'Cheap' },
      { id: 'C', text: 'Rich' },
      { id: 'D', text: 'Heavy' },
    ],
    correctOption: 'B',
  },
  {
    id: 9,
    question: 'Which is an adjective of number?',
    options: [
      { id: 'A', text: 'Beautiful' },
      { id: 'B', text: 'Three' },
      { id: 'C', text: 'Honest' },
      { id: 'D', text: 'Cold' },
    ],
    correctOption: 'B',
  },
  {
    id: 10,
    question: 'What is the comparative degree of Bad?',
    options: [
      { id: 'A', text: 'Badder' },
      { id: 'B', text: 'Worst' },
      { id: 'C', text: 'Worse' },
      { id: 'D', text: 'More bad' },
    ],
    correctOption: 'C',
  },
];

