export interface BilingualWord {
  en: string;
  hi: string;
}

export interface PictureWordCard {
  word: string;
  hindi: string;
  imageUrl: string;
  alt: string;
}

export interface PluralRuleRow {
  singular: string;
  plural: string;
  hindi?: string;
}

export interface SentenceComparisonRow {
  singular: string;
  plural: string;
}

export interface Exercise1Item {
  id: number;
  singular: string;
  plural: string;
}

export interface Exercise2Item {
  id: number;
  word: string;
  accepted: Array<'A' | 'B'>;
  note?: string;
}

export interface Exercise3Item {
  id: number;
  before: string;
  after: string;
  choices: [string, string];
  answer: string;
}

export interface Exercise4Item {
  id: number;
  question: string;
  options: Array<{ id: 'A' | 'B' | 'C' | 'D'; text: string }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const NOUN_INTRO_EXAMPLES: BilingualWord[] = [
  { en: 'Rahul', hi: 'राहुल' },
  { en: 'School', hi: 'विद्यालय' },
  { en: 'Dog', hi: 'कुत्ता' },
  { en: 'Book', hi: 'किताब' },
  { en: 'Delhi', hi: 'दिल्ली' },
  { en: 'Table', hi: 'मेज' },
];

export const SINGULAR_PICTURE_CARDS: PictureWordCard[] = [
  { word: 'Apple', hindi: 'सेब', imageUrl: '/images/singular-plural/apple.png', alt: 'Single red apple' },
  { word: 'Cat', hindi: 'बिल्ली', imageUrl: '/images/singular-plural/cat.png', alt: 'Single cat' },
  { word: 'Book', hindi: 'किताब', imageUrl: '/images/singular-plural/book.png', alt: 'Single book' },
  { word: 'Chair', hindi: 'कुर्सी', imageUrl: '/images/singular-plural/chair.png', alt: 'Single chair' },
];

export const SINGULAR_MORE_EXAMPLES: BilingualWord[] = [
  { en: 'Boy', hi: 'लड़का' },
  { en: 'Girl', hi: 'लड़की' },
  { en: 'Pen', hi: 'कलम' },
  { en: 'Car', hi: 'कार' },
  { en: 'Dog', hi: 'कुत्ता' },
  { en: 'Student', hi: 'विद्यार्थी' },
  { en: 'Teacher', hi: 'शिक्षक' },
];

export const PLURAL_PICTURE_CARDS: PictureWordCard[] = [
  { word: 'Apples', hindi: 'सेब', imageUrl: '/images/singular-plural/apples.png', alt: 'Multiple red apples' },
  { word: 'Cats', hindi: 'बिल्लियाँ', imageUrl: '/images/singular-plural/cats.png', alt: 'Multiple cats' },
  { word: 'Books', hindi: 'किताबें', imageUrl: '/images/singular-plural/books.png', alt: 'Multiple books' },
  { word: 'Chairs', hindi: 'कुर्सियाँ', imageUrl: '/images/singular-plural/chairs.png', alt: 'Multiple chairs' },
];

export const PLURAL_MORE_EXAMPLES: BilingualWord[] = [
  { en: 'Boys', hi: 'लड़के' },
  { en: 'Girls', hi: 'लड़कियाँ' },
  { en: 'Pens', hi: 'कलमें' },
  { en: 'Cars', hi: 'कारें' },
  { en: 'Dogs', hi: 'कुत्ते' },
  { en: 'Students', hi: 'विद्यार्थी' },
  { en: 'Teachers', hi: 'शिक्षक' },
];

export const RULE_1_ROWS: PluralRuleRow[] = [
  { singular: 'Book', plural: 'Books', hindi: 'किताबें' },
  { singular: 'Pen', plural: 'Pens', hindi: 'कलमें' },
  { singular: 'Boy', plural: 'Boys', hindi: 'लड़के' },
  { singular: 'Girl', plural: 'Girls', hindi: 'लड़कियाँ' },
  { singular: 'Car', plural: 'Cars', hindi: 'कारें' },
  { singular: 'Dog', plural: 'Dogs', hindi: 'कुत्ते' },
  { singular: 'Apple', plural: 'Apples', hindi: 'सेब' },
  { singular: 'Chair', plural: 'Chairs', hindi: 'कुर्सियाँ' },
];

export const RULE_2_ROWS: PluralRuleRow[] = [
  { singular: 'Bus', plural: 'Buses', hindi: 'बसें' },
  { singular: 'Class', plural: 'Classes', hindi: 'कक्षाएँ' },
  { singular: 'Dish', plural: 'Dishes', hindi: 'प्लेटें' },
  { singular: 'Brush', plural: 'Brushes', hindi: 'ब्रश' },
  { singular: 'Watch', plural: 'Watches', hindi: 'घड़ियाँ' },
  { singular: 'Box', plural: 'Boxes', hindi: 'डिब्बे' },
  { singular: 'Fox', plural: 'Foxes', hindi: 'लोमड़ियाँ' },
];

export const RULE_3_ROWS: PluralRuleRow[] = [
  { singular: 'Baby', plural: 'Babies', hindi: 'बच्चे' },
  { singular: 'City', plural: 'Cities', hindi: 'शहर' },
  { singular: 'Story', plural: 'Stories', hindi: 'कहानियाँ' },
  { singular: 'Lady', plural: 'Ladies', hindi: 'महिलाएँ' },
  { singular: 'Family', plural: 'Families', hindi: 'परिवार' },
];

export const RULE_3_VOWEL_ROWS: PluralRuleRow[] = [
  { singular: 'Boy', plural: 'Boys' },
  { singular: 'Toy', plural: 'Toys' },
  { singular: 'Key', plural: 'Keys' },
  { singular: 'Day', plural: 'Days' },
];

export const RULE_4_ROWS: PluralRuleRow[] = [
  { singular: 'Leaf', plural: 'Leaves', hindi: 'पत्तियाँ' },
  { singular: 'Knife', plural: 'Knives', hindi: 'चाकू' },
  { singular: 'Wife', plural: 'Wives', hindi: 'पत्नियाँ' },
  { singular: 'Wolf', plural: 'Wolves', hindi: 'भेड़िये' },
  { singular: 'Life', plural: 'Lives', hindi: 'जीवन' },
];

export const RULE_5_ROWS: PluralRuleRow[] = [
  { singular: 'Man', plural: 'Men', hindi: 'पुरुष' },
  { singular: 'Woman', plural: 'Women', hindi: 'महिलाएँ' },
  { singular: 'Child', plural: 'Children', hindi: 'बच्चे' },
  { singular: 'Foot', plural: 'Feet', hindi: 'पैर' },
  { singular: 'Tooth', plural: 'Teeth', hindi: 'दाँत' },
  { singular: 'Mouse', plural: 'Mice', hindi: 'चूहे' },
  { singular: 'Goose', plural: 'Geese', hindi: 'हंस' },
  { singular: 'Person', plural: 'People', hindi: 'लोग' },
];

export const RULE_6_ROWS: PluralRuleRow[] = [
  { singular: 'Sheep', plural: 'Sheep', hindi: 'भेड़' },
  { singular: 'Deer', plural: 'Deer', hindi: 'हिरण' },
  { singular: 'Fish', plural: 'Fish', hindi: 'मछली' },
  { singular: 'Aircraft', plural: 'Aircraft', hindi: 'विमान' },
  { singular: 'Species', plural: 'Species', hindi: 'प्रजातियाँ' },
];

export const SENTENCE_EXAMPLES: SentenceComparisonRow[] = [
  { singular: 'This is a book.', plural: 'These are books.' },
  { singular: 'There is a boy.', plural: 'There are boys.' },
  { singular: 'I have a pen.', plural: 'I have two pens.' },
  { singular: 'She has a cat.', plural: 'She has three cats.' },
  { singular: 'There is a chair.', plural: 'There are four chairs.' },
  { singular: 'The child is playing.', plural: 'The children are playing.' },
];

export const IS_ARE_SINGULAR_PLURAL: SentenceComparisonRow[] = [
  { singular: 'A boy is playing.', plural: 'Boys are playing.' },
  { singular: 'A girl is singing.', plural: 'Girls are singing.' },
  { singular: 'One book is here.', plural: 'Two books are here.' },
  { singular: 'This is a pen.', plural: 'These are pens.' },
  { singular: 'That is a car.', plural: 'Those are cars.' },
];

export const EXERCISE_1_ITEMS: Exercise1Item[] = [
  { id: 1, singular: 'Book', plural: 'Books' },
  { id: 2, singular: 'Cat', plural: 'Cats' },
  { id: 3, singular: 'Box', plural: 'Boxes' },
  { id: 4, singular: 'Baby', plural: 'Babies' },
  { id: 5, singular: 'Bus', plural: 'Buses' },
  { id: 6, singular: 'Man', plural: 'Men' },
  { id: 7, singular: 'Woman', plural: 'Women' },
  { id: 8, singular: 'Child', plural: 'Children' },
  { id: 9, singular: 'Tooth', plural: 'Teeth' },
  { id: 10, singular: 'Knife', plural: 'Knives' },
  { id: 11, singular: 'City', plural: 'Cities' },
  { id: 12, singular: 'Watch', plural: 'Watches' },
  { id: 13, singular: 'Foot', plural: 'Feet' },
  { id: 14, singular: 'Sheep', plural: 'Sheep' },
  { id: 15, singular: 'Mouse', plural: 'Mice' },
];

export const EXERCISE_2_ITEMS: Exercise2Item[] = [
  { id: 1, word: 'Dogs', accepted: ['B'] },
  { id: 2, word: 'Chair', accepted: ['A'] },
  { id: 3, word: 'Children', accepted: ['B'] },
  { id: 4, word: 'Apples', accepted: ['B'] },
  { id: 5, word: 'Woman', accepted: ['A'] },
  { id: 6, word: 'Boxes', accepted: ['B'] },
  { id: 7, word: 'Men', accepted: ['B'] },
  { id: 8, word: 'Student', accepted: ['A'] },
  { id: 9, word: 'Mice', accepted: ['B'] },
  {
    id: 10,
    word: 'Sheep',
    accepted: ['A', 'B'],
    note: 'Sheep has the same form in singular and plural',
  },
];

export const EXERCISE_3_ITEMS: Exercise3Item[] = [
  { id: 1, before: 'There', after: 'two books on the table.', choices: ['is', 'are'], answer: 'are' },
  { id: 2, before: 'There', after: 'a cat in the room.', choices: ['is', 'are'], answer: 'is' },
  { id: 3, before: 'The boys', after: 'playing.', choices: ['is', 'are'], answer: 'are' },
  { id: 4, before: 'The girl', after: 'singing.', choices: ['is', 'are'], answer: 'is' },
  { id: 5, before: 'I have three', after: '.', choices: ['book', 'books'], answer: 'books' },
  { id: 6, before: 'She has two', after: '.', choices: ['pen', 'pens'], answer: 'pens' },
  { id: 7, before: 'There', after: 'five students.', choices: ['is', 'are'], answer: 'are' },
  { id: 8, before: 'There', after: 'one teacher.', choices: ['is', 'are'], answer: 'is' },
  { id: 9, before: 'The', after: 'are playing.', choices: ['child', 'children'], answer: 'children' },
  { id: 10, before: 'My', after: 'are doctors.', choices: ['friend', 'friends'], answer: 'friends' },
];

export const EXERCISE_4_ITEMS: Exercise4Item[] = [
  {
    id: 1,
    question: 'What is the plural of Book?',
    options: [
      { id: 'A', text: 'Bookes' },
      { id: 'B', text: 'Books' },
      { id: 'C', text: 'Bookies' },
      { id: 'D', text: 'Book' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: 'What is the plural of Child?',
    options: [
      { id: 'A', text: 'Childs' },
      { id: 'B', text: 'Childes' },
      { id: 'C', text: 'Children' },
      { id: 'D', text: 'Childrens' },
    ],
    correctOption: 'C',
  },
  {
    id: 3,
    question: 'What is the singular of Men?',
    options: [
      { id: 'A', text: 'Man' },
      { id: 'B', text: 'Mens' },
      { id: 'C', text: 'Woman' },
      { id: 'D', text: 'Men' },
    ],
    correctOption: 'A',
  },
  {
    id: 4,
    question: 'What is the plural of Box?',
    options: [
      { id: 'A', text: 'Boxs' },
      { id: 'B', text: 'Boxes' },
      { id: 'C', text: 'Boxies' },
      { id: 'D', text: 'Boxen' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: 'What is the plural of Baby?',
    options: [
      { id: 'A', text: 'Babys' },
      { id: 'B', text: 'Babies' },
      { id: 'C', text: 'Babyes' },
      { id: 'D', text: 'Babie' },
    ],
    correctOption: 'B',
  },
  {
    id: 6,
    question: 'Which one is a singular noun?',
    options: [
      { id: 'A', text: 'Cars' },
      { id: 'B', text: 'Books' },
      { id: 'C', text: 'Girl' },
      { id: 'D', text: 'Dogs' },
    ],
    correctOption: 'C',
  },
  {
    id: 7,
    question: 'Which one is a plural noun?',
    options: [
      { id: 'A', text: 'Boy' },
      { id: 'B', text: 'Chair' },
      { id: 'C', text: 'Apple' },
      { id: 'D', text: 'Children' },
    ],
    correctOption: 'D',
  },
  {
    id: 8,
    question: 'What is the plural of Tooth?',
    options: [
      { id: 'A', text: 'Tooths' },
      { id: 'B', text: 'Teeth' },
      { id: 'C', text: 'Toothes' },
      { id: 'D', text: 'Teet' },
    ],
    correctOption: 'B',
  },
  {
    id: 9,
    question: 'What is the plural of Foot?',
    options: [
      { id: 'A', text: 'Foots' },
      { id: 'B', text: 'Feets' },
      { id: 'C', text: 'Feet' },
      { id: 'D', text: 'Footes' },
    ],
    correctOption: 'C',
  },
  {
    id: 10,
    question: 'Which word has the same singular and plural form?',
    options: [
      { id: 'A', text: 'Cat' },
      { id: 'B', text: 'Sheep' },
      { id: 'C', text: 'Book' },
      { id: 'D', text: 'Pen' },
    ],
    correctOption: 'B',
  },
];

