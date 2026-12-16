export interface BilingualExample {
  en: string;
  hi: string;
}

export interface PrepositionDetailCard {
  number: number;
  word: string;
  hindiTitle: string;
  descEn: string;
  descHi: string;
  examples: BilingualExample[];
}

export interface RevisionRow {
  preposition: string;
  hindi: string;
}

export interface DifferencePairRow {
  words: string;
  difference: string;
}

export interface PrepEx1FillItem {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface PrepEx2McqItem {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export interface PrepEx3TranslateItem {
  id: number;
  hindi: string;
  modelAnswer: string;
  acceptedAnswers: string[];
}

export const PREPOSITIONS_VIDEO = {
  title: 'Prepositions of Place Masterclass',
  hindiTitle: 'स्थान बताने वाले संबंधबोधक शब्द (Masterclass Video Lesson)',
  description: 'Watch the masterclass lesson first, then study all 12 prepositions and complete the 3 exercises below.',
  videoUrl: '' as string,
};

export const INTRO_PREPOSITION_EXAMPLES: BilingualExample[] = [
  { en: 'In', hi: 'में' },
  { en: 'On', hi: 'के ऊपर' },
  { en: 'Under', hi: 'के नीचे' },
  { en: 'Behind', hi: 'के पीछे' },
  { en: 'In front of', hi: 'के सामने' },
  { en: 'Between', hi: 'के बीच में' },
  { en: 'Near', hi: 'के पास' },
  { en: 'Above', hi: 'ऊपर' },
  { en: 'Below', hi: 'नीचे' },
];

export const IMPORTANT_PREPOSITIONS: PrepositionDetailCard[] = [
  {
    number: 1,
    word: 'IN',
    hindiTitle: 'में / के अंदर',
    descEn: 'We use IN when something is inside a place, room, box, or container.',
    descHi: 'जब कोई वस्तु किसी चीज़ के अंदर होती है, तब IN का प्रयोग करते हैं।',
    examples: [
      { en: 'The apple is in the basket.', hi: 'सेब टोकरी में है।' },
      { en: 'The boy is in the room.', hi: 'लड़का कमरे में है।' },
      { en: 'The water is in the bottle.', hi: 'पानी बोतल में है।' },
      { en: 'My books are in the bag.', hi: 'मेरी किताबें बैग में हैं।' },
    ],
  },
  {
    number: 2,
    word: 'ON',
    hindiTitle: 'के ऊपर',
    descEn: 'We use ON when something is touching the surface of another thing.',
    descHi: 'जब कोई वस्तु किसी दूसरी वस्तु की सतह पर रखी होती है और उसे छू रही होती है, तब ON का प्रयोग करते हैं।',
    examples: [
      { en: 'The book is on the table.', hi: 'किताब मेज पर है।' },
      { en: 'The mobile is on the bed.', hi: 'मोबाइल बिस्तर पर है।' },
      { en: 'The picture is on the wall.', hi: 'तस्वीर दीवार पर है।' },
      { en: 'The plate is on the table.', hi: 'प्लेट मेज पर है।' },
    ],
  },
  {
    number: 3,
    word: 'UNDER',
    hindiTitle: 'के नीचे',
    descEn: 'We use UNDER when something is directly below another thing.',
    descHi: 'जब कोई वस्तु किसी दूसरी वस्तु के ठीक नीचे होती है, तब UNDER का प्रयोग करते हैं।',
    examples: [
      { en: 'The cat is under the table.', hi: 'बिल्ली मेज के नीचे है।' },
      { en: 'The shoes are under the bed.', hi: 'जूते बिस्तर के नीचे हैं।' },
      { en: 'The ball is under the chair.', hi: 'गेंद कुर्सी के नीचे है।' },
      { en: 'The bag is under the desk.', hi: 'बैग डेस्क के नीचे है।' },
    ],
  },
  {
    number: 4,
    word: 'ABOVE',
    hindiTitle: 'के ऊपर',
    descEn: 'We use ABOVE when something is at a higher position than another thing, but it does not need to touch it.',
    descHi: 'जब कोई वस्तु दूसरी वस्तु से ऊँचे स्थान पर होती है और उसे छूना जरूरी नहीं होता, तब ABOVE का प्रयोग करते हैं।',
    examples: [
      { en: 'The fan is above my head.', hi: 'पंखा मेरे सिर के ऊपर है।' },
      { en: 'The clock is above the door.', hi: 'घड़ी दरवाजे के ऊपर है।' },
      { en: 'The airplane is above the clouds.', hi: 'हवाई जहाज बादलों के ऊपर है।' },
    ],
  },
  {
    number: 5,
    word: 'BELOW',
    hindiTitle: 'के नीचे / से नीचे',
    descEn: 'We use BELOW when something is at a lower level than another thing.',
    descHi: 'जब कोई वस्तु दूसरी वस्तु से नीचे के स्तर पर होती है, तब BELOW का प्रयोग करते हैं।',
    examples: [
      { en: 'The temperature is below zero.', hi: 'तापमान शून्य से नीचे है।' },
      { en: 'The village is below the mountain.', hi: 'गाँव पहाड़ के नीचे है।' },
      { en: 'The picture is below the clock.', hi: 'तस्वीर घड़ी के नीचे है।' },
    ],
  },
  {
    number: 6,
    word: 'BEHIND',
    hindiTitle: 'के पीछे',
    descEn: 'We use BEHIND when something is at the back of another thing.',
    descHi: 'जब कोई व्यक्ति या वस्तु किसी दूसरी वस्तु के पीछे होती है, तब BEHIND का प्रयोग करते हैं।',
    examples: [
      { en: 'The boy is behind the tree.', hi: 'लड़का पेड़ के पीछे है।' },
      { en: 'The car is behind the bus.', hi: 'कार बस के पीछे है।' },
      { en: 'The garden is behind my house.', hi: 'बगीचा मेरे घर के पीछे है।' },
    ],
  },
  {
    number: 7,
    word: 'IN FRONT OF',
    hindiTitle: 'के सामने',
    descEn: 'We use IN FRONT OF when something is at the front of another thing.',
    descHi: 'जब कोई व्यक्ति या वस्तु किसी दूसरी वस्तु के सामने होती है, तब IN FRONT OF का प्रयोग करते हैं।',
    examples: [
      { en: 'The boy is in front of the school.', hi: 'लड़का स्कूल के सामने है।' },
      { en: 'The car is in front of the house.', hi: 'कार घर के सामने है।' },
      { en: 'The teacher is in front of the students.', hi: 'शिक्षक विद्यार्थियों के सामने हैं।' },
    ],
  },
  {
    number: 8,
    word: 'BETWEEN',
    hindiTitle: 'दो के बीच में',
    descEn: 'We use BETWEEN when something is in the middle of two people or things.',
    descHi: 'जब कोई वस्तु या व्यक्ति दो लोगों या वस्तुओं के बीच में होता है, तब BETWEEN का प्रयोग करते हैं।',
    examples: [
      { en: 'The ball is between two boxes.', hi: 'गेंद दो डिब्बों के बीच में है।' },
      { en: 'Rahul is sitting between Aman and Ravi.', hi: 'राहुल अमन और रवि के बीच बैठा है।' },
      { en: 'The school is between two buildings.', hi: 'स्कूल दो इमारतों के बीच में है।' },
    ],
  },
  {
    number: 9,
    word: 'AMONG',
    hindiTitle: 'कई लोगों या वस्तुओं के बीच',
    descEn: 'We use AMONG when someone or something is surrounded by or part of a group.',
    descHi: 'जब कोई व्यक्ति या वस्तु कई लोगों या वस्तुओं के समूह के बीच में होती है, तब AMONG का प्रयोग करते हैं।',
    examples: [
      { en: 'The girl is standing among her friends.', hi: 'लड़की अपने दोस्तों के बीच खड़ी है।' },
      { en: 'The red flower is among yellow flowers.', hi: 'लाल फूल पीले फूलों के बीच है।' },
      { en: 'He is popular among students.', hi: 'वह विद्यार्थियों के बीच लोकप्रिय है।' },
    ],
  },
  {
    number: 10,
    word: 'NEAR',
    hindiTitle: 'के पास',
    descEn: 'We use NEAR when something is close to another thing.',
    descHi: 'जब कोई व्यक्ति या वस्तु किसी दूसरी वस्तु के पास होती है, तब NEAR का प्रयोग करते हैं।',
    examples: [
      { en: 'My house is near the school.', hi: 'मेरा घर स्कूल के पास है।' },
      { en: 'The shop is near the hospital.', hi: 'दुकान अस्पताल के पास है।' },
      { en: 'The dog is near the door.', hi: 'कुत्ता दरवाजे के पास है।' },
    ],
  },
  {
    number: 11,
    word: 'NEXT TO',
    hindiTitle: 'बिल्कुल बगल में',
    descEn: 'We use NEXT TO when something is immediately beside another thing.',
    descHi: 'जब कोई वस्तु या व्यक्ति किसी दूसरी वस्तु के बिल्कुल बगल में होता है, तब NEXT TO का प्रयोग करते हैं।',
    examples: [
      { en: 'The bank is next to the school.', hi: 'बैंक स्कूल के बिल्कुल बगल में है।' },
      { en: 'Rahul is sitting next to Aman.', hi: 'राहुल अमन के बगल में बैठा है।' },
      { en: 'The lamp is next to the bed.', hi: 'लैंप बिस्तर के बगल में है।' },
    ],
  },
  {
    number: 12,
    word: 'OPPOSITE',
    hindiTitle: 'के सामने / दूसरी ओर',
    descEn: 'We use OPPOSITE when something is facing another thing, usually across a road or space.',
    descHi: 'जब कोई वस्तु या स्थान किसी दूसरी वस्तु के ठीक सामने दूसरी ओर होता है, तब OPPOSITE का प्रयोग करते हैं।',
    examples: [
      { en: 'The bank is opposite the school.', hi: 'बैंक स्कूल के सामने है।' },
      { en: 'My house is opposite the park.', hi: 'मेरा घर पार्क के सामने है।' },
      { en: 'The shop is opposite the hospital.', hi: 'दुकान अस्पताल के सामने है।' },
    ],
  },
];

export const QUICK_REVISION_ROWS: RevisionRow[] = [
  { preposition: 'In', hindi: 'में / अंदर' },
  { preposition: 'On', hindi: 'के ऊपर' },
  { preposition: 'Under', hindi: 'के नीचे' },
  { preposition: 'Above', hindi: 'ऊपर' },
  { preposition: 'Below', hindi: 'नीचे' },
  { preposition: 'Behind', hindi: 'पीछे' },
  { preposition: 'In front of', hindi: 'सामने' },
  { preposition: 'Between', hindi: 'दो के बीच' },
  { preposition: 'Among', hindi: 'कई के बीच' },
  { preposition: 'Near', hindi: 'पास' },
  { preposition: 'Next to', hindi: 'बिल्कुल बगल में' },
  { preposition: 'Opposite', hindi: 'आमने-सामने / दूसरी ओर' },
];

export const COMMON_DIFFERENCE_ROWS: DifferencePairRow[] = [
  { words: 'In / On', difference: 'अंदर / सतह पर' },
  { words: 'Under / Below', difference: 'ठीक नीचे / निचले स्तर पर' },
  { words: 'Near / Next to', difference: 'पास / बिल्कुल बगल में' },
  { words: 'Between / Among', difference: 'दो के बीच / समूह के बीच' },
  { words: 'Behind / In front of', difference: 'पीछे / सामने' },
];

export const PREP_EX1_ITEMS: PrepEx1FillItem[] = [
  { id: 1, before: 'The book is', after: 'the table.', choices: ['on', 'under'], answer: 'On' },
  { id: 2, before: 'The cat is', after: 'the box.', choices: ['in', 'above'], answer: 'In' },
  { id: 3, before: 'The shoes are', after: 'the bed.', choices: ['under', 'on'], answer: 'Under' },
  { id: 4, before: 'The boy is standing', after: 'the tree.', choices: ['behind', 'in'], answer: 'Behind' },
  { id: 5, before: 'The teacher is', after: 'the students.', choices: ['in front of', 'under'], answer: 'In front of' },
  { id: 6, before: 'The ball is', after: 'two boxes.', choices: ['between', 'above'], answer: 'Between' },
  { id: 7, before: 'My house is', after: 'the school.', choices: ['near', 'under'], answer: 'Near' },
  { id: 8, before: 'The clock is', after: 'the wall.', choices: ['on', 'in'], answer: 'On' },
  { id: 9, before: 'The girl is sitting', after: 'her friends.', choices: ['among', 'under'], answer: 'Among' },
  { id: 10, before: 'The shop is', after: 'the bank, across the road.', choices: ['opposite', 'in'], answer: 'Opposite' },
];

export const PREP_EX2_ITEMS: PrepEx2McqItem[] = [
  {
    id: 1,
    question: 'The apple is _____ the basket.',
    options: [
      { id: 'A', text: 'On' },
      { id: 'B', text: 'In' },
      { id: 'C', text: 'Under' },
      { id: 'D', text: 'Behind' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: 'The fan is _____ our heads.',
    options: [
      { id: 'A', text: 'Above' },
      { id: 'B', text: 'Under' },
      { id: 'C', text: 'Between' },
      { id: 'D', text: 'Behind' },
    ],
    correctOption: 'A',
  },
  {
    id: 3,
    question: 'The dog is _____ the table.',
    options: [
      { id: 'A', text: 'On' },
      { id: 'B', text: 'In' },
      { id: 'C', text: 'Under' },
      { id: 'D', text: 'Above' },
    ],
    correctOption: 'C',
  },
  {
    id: 4,
    question: 'Rahul is sitting _____ Aman and Ravi.',
    options: [
      { id: 'A', text: 'Among' },
      { id: 'B', text: 'Between' },
      { id: 'C', text: 'Behind' },
      { id: 'D', text: 'Above' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: 'The car is _____ the house. (at the back)',
    options: [
      { id: 'A', text: 'Behind' },
      { id: 'B', text: 'On' },
      { id: 'C', text: 'In' },
      { id: 'D', text: 'Near' },
    ],
    correctOption: 'A',
  },
  {
    id: 6,
    question: 'The teacher is standing _____ the class.',
    options: [
      { id: 'A', text: 'Under' },
      { id: 'B', text: 'In front of' },
      { id: 'C', text: 'Between' },
      { id: 'D', text: 'Below' },
    ],
    correctOption: 'B',
  },
  {
    id: 7,
    question: 'My school is _____ my house. (close to)',
    options: [
      { id: 'A', text: 'Behind' },
      { id: 'B', text: 'Near' },
      { id: 'C', text: 'Under' },
      { id: 'D', text: 'Among' },
    ],
    correctOption: 'B',
  },
  {
    id: 8,
    question: 'The lamp is _____ the bed, immediately beside it.',
    options: [
      { id: 'A', text: 'Next to' },
      { id: 'B', text: 'Below' },
      { id: 'C', text: 'Behind' },
      { id: 'D', text: 'In' },
    ],
    correctOption: 'A',
  },
  {
    id: 9,
    question: 'The red flower is _____ many yellow flowers.',
    options: [
      { id: 'A', text: 'Between' },
      { id: 'B', text: 'Among' },
      { id: 'C', text: 'Under' },
      { id: 'D', text: 'On' },
    ],
    correctOption: 'B',
  },
  {
    id: 10,
    question: 'The shop is _____ the bank, across the road.',
    options: [
      { id: 'A', text: 'In' },
      { id: 'B', text: 'Under' },
      { id: 'C', text: 'Opposite' },
      { id: 'D', text: 'Behind' },
    ],
    correctOption: 'C',
  },
];

export const PREP_EX3_ITEMS: PrepEx3TranslateItem[] = [
  {
    id: 1,
    hindi: 'किताब मेज पर है।',
    modelAnswer: 'The book is on the table.',
    acceptedAnswers: ['the book is on the table', 'book is on the table'],
  },
  {
    id: 2,
    hindi: 'बिल्ली कुर्सी के नीचे है।',
    modelAnswer: 'The cat is under the chair.',
    acceptedAnswers: ['the cat is under the chair', 'cat is under the chair'],
  },
  {
    id: 3,
    hindi: 'लड़का कमरे में है।',
    modelAnswer: 'The boy is in the room.',
    acceptedAnswers: ['the boy is in the room', 'boy is in the room'],
  },
  {
    id: 4,
    hindi: 'गेंद दो डिब्बों के बीच में है।',
    modelAnswer: 'The ball is between two boxes.',
    acceptedAnswers: [
      'the ball is between two boxes',
      'the ball is between the two boxes',
      'ball is between two boxes',
    ],
  },
  {
    id: 5,
    hindi: 'मेरा घर स्कूल के पास है।',
    modelAnswer: 'My house is near the school.',
    acceptedAnswers: ['my house is near the school', 'my house is near school', 'my home is near the school'],
  },
  {
    id: 6,
    hindi: 'कार घर के सामने है।',
    modelAnswer: 'The car is in front of the house.',
    acceptedAnswers: ['the car is in front of the house', 'the car is opposite the house', 'car is in front of the house'],
  },
  {
    id: 7,
    hindi: 'कुत्ता पेड़ के पीछे है।',
    modelAnswer: 'The dog is behind the tree.',
    acceptedAnswers: ['the dog is behind the tree', 'dog is behind the tree'],
  },
  {
    id: 8,
    hindi: 'घड़ी दीवार पर है।',
    modelAnswer: 'The clock is on the wall.',
    acceptedAnswers: ['the clock is on the wall', 'the watch is on the wall', 'clock is on the wall'],
  },
  {
    id: 9,
    hindi: 'लड़की अपने दोस्तों के बीच में है।',
    modelAnswer: 'The girl is among her friends.',
    acceptedAnswers: ['the girl is among her friends', 'girl is among her friends', 'the girl is between her friends'],
  },
  {
    id: 10,
    hindi: 'बैग बिस्तर के बगल में है।',
    modelAnswer: 'The bag is next to the bed.',
    acceptedAnswers: ['the bag is next to the bed', 'the bag is beside the bed', 'bag is next to the bed'],
  },
];

