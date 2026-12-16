export interface BilingualSentenceRow {
  en: string;
  hi: string;
}

export interface DifferenceRow {
  thereIs: string;
  thereAre: string;
}

export interface ThereIsAreShortAnswerRow {
  question: string;
  positive: string;
  negative: string;
}

export interface ThereIsAreFillItem {
  id: number;
  sentenceAfterBlank: string;
  answer: 'There is' | 'There are';
}

export interface ThereIsAreMcqItem {
  id: number;
  question: string;
  options: Array<{
    id: 'A' | 'B' | 'C' | 'D';
    text: string;
  }>;
  correctOption: 'A' | 'B' | 'C' | 'D';
}

export const THERE_IS_ARE_VIDEO = {
  title: 'There Is and There Are Masterclass',
  hindiTitle: 'किसी स्थान पर किसी व्यक्ति या वस्तु के होने का प्रयोग',
  duration: '15:00',
  videoUrl: '',
  description:
    'Watch this masterclass to learn how to use There is and There are in affirmative, negative, interrogative, and number-based sentences.',
};

export const THERE_INTRO_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'There is a book on the table.', hi: 'मेज पर एक किताब है।' },
  { en: 'There are two pens on the table.', hi: 'मेज पर दो पेन हैं।' },
  { en: 'There is a boy in the room.', hi: 'कमरे में एक लड़का है।' },
  { en: 'There are five students in the class.', hi: 'कक्षा में पाँच विद्यार्थी हैं।' },
];

export const THERE_IS_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'There is a cat.', hi: 'एक बिल्ली है।' },
  { en: 'There is a chair.', hi: 'एक कुर्सी है।' },
  { en: 'There is a school.', hi: 'एक स्कूल है।' },
  { en: 'There is a teacher.', hi: 'एक शिक्षक है।' },
  { en: 'There is a mobile on the table.', hi: 'मेज पर एक मोबाइल है।' },
  { en: 'There is a hospital near my house.', hi: 'मेरे घर के पास एक अस्पताल है।' },
  { en: 'There is a boy in the garden.', hi: 'बगीचे में एक लड़का है।' },
  { en: 'There is an apple in the basket.', hi: 'टोकरी में एक सेब है।' },
];

export const THERE_ARE_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'There are two cats.', hi: 'दो बिल्लियाँ हैं।' },
  { en: 'There are five chairs.', hi: 'पाँच कुर्सियाँ हैं।' },
  { en: 'There are ten students.', hi: 'दस विद्यार्थी हैं।' },
  { en: 'There are many books.', hi: 'बहुत सारी किताबें हैं।' },
  { en: 'There are three boys in the room.', hi: 'कमरे में तीन लड़के हैं।' },
  { en: 'There are four windows in my house.', hi: 'मेरे घर में चार खिड़कियाँ हैं।' },
  { en: 'There are many trees in the garden.', hi: 'बगीचे में बहुत सारे पेड़ हैं।' },
  { en: 'There are two apples in the basket.', hi: 'टोकरी में दो सेब हैं।' },
];

export const THERE_DIFFERENCES: DifferenceRow[] = [
  { thereIs: 'One book', thereAre: 'Two books' },
  { thereIs: 'One student', thereAre: 'Ten students' },
  { thereIs: 'One chair', thereAre: 'Four chairs' },
  { thereIs: 'One apple', thereAre: 'Five apples' },
  { thereIs: 'One dog', thereAre: 'Three dogs' },
];

export const THERE_NEGATIVE_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'There is not a pen.', hi: 'वहाँ पेन नहीं है।' },
  { en: "There isn't a car.", hi: 'वहाँ कार नहीं है।' },
  { en: "There isn't a teacher in the room.", hi: 'कमरे में कोई शिक्षक नहीं है।' },
  { en: 'There are not any students.', hi: 'वहाँ कोई विद्यार्थी नहीं हैं।' },
  { en: "There aren't any books.", hi: 'वहाँ कोई किताबें नहीं हैं।' },
  { en: "There aren't any chairs in the room.", hi: 'कमरे में कोई कुर्सियाँ नहीं हैं।' },
];

export const THERE_INTERROGATIVE_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'Is there a book?', hi: 'क्या वहाँ एक किताब है?' },
  { en: 'Is there a school nearby?', hi: 'क्या पास में कोई स्कूल है?' },
  { en: 'Is there a hospital in this area?', hi: 'क्या इस क्षेत्र में कोई अस्पताल है?' },
  { en: 'Are there two pens?', hi: 'क्या वहाँ दो पेन हैं?' },
  { en: 'Are there five students?', hi: 'क्या वहाँ पाँच विद्यार्थी हैं?' },
  { en: 'Are there any chairs in the room?', hi: 'क्या कमरे में कोई कुर्सियाँ हैं?' },
];

export const THERE_SHORT_ANSWERS: ThereIsAreShortAnswerRow[] = [
  { question: 'Is there a pen?', positive: 'Yes, there is.', negative: "No, there isn't." },
  { question: 'Is there a dog?', positive: 'Yes, there is.', negative: "No, there isn't." },
  { question: 'Are there books?', positive: 'Yes, there are.', negative: "No, there aren't." },
  { question: 'Are there students?', positive: 'Yes, there are.', negative: "No, there aren't." },
];

export const THERE_NUMBER_EXAMPLES: BilingualSentenceRow[] = [
  { en: 'There is a computer in the room.', hi: 'कमरे में एक कंप्यूटर है।' },
  { en: 'There are two computers in the room.', hi: 'कमरे में दो कंप्यूटर हैं।' },
  { en: 'There is an orange in the basket.', hi: 'टोकरी में एक संतरा है।' },
  { en: 'There are six oranges in the basket.', hi: 'टोकरी में छह संतरे हैं।' },
];

export const THERE_FILL_IN_THE_BLANKS: ThereIsAreFillItem[] = [
  { id: 1, sentenceAfterBlank: 'a book on the table.', answer: 'There is' },
  { id: 2, sentenceAfterBlank: 'five students in the classroom.', answer: 'There are' },
  { id: 3, sentenceAfterBlank: 'a dog in the garden.', answer: 'There is' },
  { id: 4, sentenceAfterBlank: 'three apples in the basket.', answer: 'There are' },
  { id: 5, sentenceAfterBlank: 'a computer in my room.', answer: 'There is' },
  { id: 6, sentenceAfterBlank: 'ten boys in the playground.', answer: 'There are' },
  { id: 7, sentenceAfterBlank: 'a hospital near my house.', answer: 'There is' },
  { id: 8, sentenceAfterBlank: 'four chairs in the room.', answer: 'There are' },
  { id: 9, sentenceAfterBlank: 'two cats under the table.', answer: 'There are' },
  { id: 10, sentenceAfterBlank: 'a beautiful flower in the garden.', answer: 'There is' },
];

export const THERE_IS_ARE_MCQS: ThereIsAreMcqItem[] = [
  {
    id: 1,
    question: '_____ a pen on the table.',
    options: [
      { id: 'A', text: 'There are' },
      { id: 'B', text: 'There is' },
      { id: 'C', text: 'Are there' },
      { id: 'D', text: 'They are' },
    ],
    correctOption: 'B',
  },
  {
    id: 2,
    question: '_____ five books in my bag.',
    options: [
      { id: 'A', text: 'There is' },
      { id: 'B', text: 'Is there' },
      { id: 'C', text: 'There are' },
      { id: 'D', text: 'It is' },
    ],
    correctOption: 'C',
  },
  {
    id: 3,
    question: '_____ a boy in the classroom.',
    options: [
      { id: 'A', text: 'There are' },
      { id: 'B', text: 'There is' },
      { id: 'C', text: 'Are there' },
      { id: 'D', text: 'They are' },
    ],
    correctOption: 'B',
  },
  {
    id: 4,
    question: '_____ two dogs in the park.',
    options: [
      { id: 'A', text: 'There is' },
      { id: 'B', text: 'There are' },
      { id: 'C', text: 'Is there' },
      { id: 'D', text: 'It is' },
    ],
    correctOption: 'B',
  },
  {
    id: 5,
    question: '_____ a hospital near your house?',
    options: [
      { id: 'A', text: 'Are there' },
      { id: 'B', text: 'There are' },
      { id: 'C', text: 'Is there' },
      { id: 'D', text: 'They are' },
    ],
    correctOption: 'C',
  },
  {
    id: 6,
    question: '_____ any students in the classroom?',
    options: [
      { id: 'A', text: 'Is there' },
      { id: 'B', text: 'Are there' },
      { id: 'C', text: 'There is' },
      { id: 'D', text: 'It is' },
    ],
    correctOption: 'B',
  },
  {
    id: 7,
    question: 'There _____ a mobile on the bed.',
    options: [
      { id: 'A', text: 'are' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'is' },
      { id: 'D', text: 'be' },
    ],
    correctOption: 'C',
  },
  {
    id: 8,
    question: 'There _____ many trees in the garden.',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'are' },
      { id: 'C', text: 'am' },
      { id: 'D', text: 'be' },
    ],
    correctOption: 'B',
  },
  {
    id: 9,
    question: 'There _____ any water in the bottle.',
    options: [
      { id: 'A', text: "aren't" },
      { id: 'B', text: "isn't" },
      { id: 'C', text: "aren't is" },
      { id: 'D', text: 'are' },
    ],
    correctOption: 'B',
  },
  {
    id: 10,
    question: 'There _____ three windows in my room.',
    options: [
      { id: 'A', text: 'is' },
      { id: 'B', text: 'am' },
      { id: 'C', text: 'are' },
      { id: 'D', text: 'be' },
    ],
    correctOption: 'C',
  },
];

