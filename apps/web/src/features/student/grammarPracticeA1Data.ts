export type OptionKey = 'a' | 'b' | 'c' | 'd';

export interface GrammarPracticeQuestion {
  id: number;
  question: string;
  options: Array<{ id: OptionKey; text: string }>;
  correctOption: OptionKey;
}

export interface GrammarPracticeSection {
  sectionNumber: number;
  title: string;
  answerSummary: string;
  questions: GrammarPracticeQuestion[];
}

export const GRAMMAR_PRACTICE_SECTIONS: GrammarPracticeSection[] = [
  {
    sectionNumber: 1,
    title: 'Has and Have',
    answerSummary: '1-b, 2-c, 3-b, 4-c, 5-b',
    questions: [
      {
        id: 1,
        question: 'She _____ a beautiful dress.',
        options: [
          { id: 'a', text: 'Have' },
          { id: 'b', text: 'Has' },
          { id: 'c', text: 'Are' },
          { id: 'd', text: 'Is' },
        ],
        correctOption: 'b',
      },
      {
        id: 2,
        question: 'I _____ two brothers.',
        options: [
          { id: 'a', text: 'Has' },
          { id: 'b', text: 'Is' },
          { id: 'c', text: 'Have' },
          { id: 'd', text: 'Are' },
        ],
        correctOption: 'c',
      },
      {
        id: 3,
        question: 'He _____ a new mobile phone.',
        options: [
          { id: 'a', text: 'Have' },
          { id: 'b', text: 'Has' },
          { id: 'c', text: 'Am' },
          { id: 'd', text: 'Are' },
        ],
        correctOption: 'b',
      },
      {
        id: 4,
        question: 'They _____ a big house.',
        options: [
          { id: 'a', text: 'Has' },
          { id: 'b', text: 'Is' },
          { id: 'c', text: 'Have' },
          { id: 'd', text: 'Am' },
        ],
        correctOption: 'c',
      },
      {
        id: 5,
        question: 'Rahul _____ a bicycle.',
        options: [
          { id: 'a', text: 'Have' },
          { id: 'b', text: 'Has' },
          { id: 'c', text: 'Are' },
          { id: 'd', text: 'Were' },
        ],
        correctOption: 'b',
      },
    ],
  },
  {
    sectionNumber: 2,
    title: 'There Is and There Are',
    answerSummary: '6-b, 7-c, 8-c, 9-b, 10-d',
    questions: [
      {
        id: 6,
        question: '_____ a book on the table.',
        options: [
          { id: 'a', text: 'There are' },
          { id: 'b', text: 'There is' },
          { id: 'c', text: 'Have' },
          { id: 'd', text: 'Has' },
        ],
        correctOption: 'b',
      },
      {
        id: 7,
        question: '_____ five students in the classroom.',
        options: [
          { id: 'a', text: 'There is' },
          { id: 'b', text: 'Has' },
          { id: 'c', text: 'There are' },
          { id: 'd', text: 'Have' },
        ],
        correctOption: 'c',
      },
      {
        id: 8,
        question: '_____ a cat under the chair.',
        options: [
          { id: 'a', text: 'There are' },
          { id: 'b', text: 'Have' },
          { id: 'c', text: 'There is' },
          { id: 'd', text: 'Has' },
        ],
        correctOption: 'c',
      },
      {
        id: 9,
        question: '_____ many trees in the garden.',
        options: [
          { id: 'a', text: 'There is' },
          { id: 'b', text: 'There are' },
          { id: 'c', text: 'Has' },
          { id: 'd', text: 'Is' },
        ],
        correctOption: 'b',
      },
      {
        id: 10,
        question: '_____ an apple in the basket.',
        options: [
          { id: 'a', text: 'There are' },
          { id: 'b', text: 'Have' },
          { id: 'c', text: 'Has' },
          { id: 'd', text: 'There is' },
        ],
        correctOption: 'd',
      },
    ],
  },
  {
    sectionNumber: 3,
    title: 'Singular and Plural',
    answerSummary: '11-b, 12-c, 13-b, 14-b, 15-b',
    questions: [
      {
        id: 11,
        question: 'What is the plural of Book?',
        options: [
          { id: 'a', text: 'Bookes' },
          { id: 'b', text: 'Books' },
          { id: 'c', text: 'Bookies' },
          { id: 'd', text: 'Book' },
        ],
        correctOption: 'b',
      },
      {
        id: 12,
        question: 'What is the plural of Child?',
        options: [
          { id: 'a', text: 'Childs' },
          { id: 'b', text: 'Childes' },
          { id: 'c', text: 'Children' },
          { id: 'd', text: 'Childrens' },
        ],
        correctOption: 'c',
      },
      {
        id: 13,
        question: 'What is the plural of Box?',
        options: [
          { id: 'a', text: 'Boxs' },
          { id: 'b', text: 'Boxes' },
          { id: 'c', text: 'Boxies' },
          { id: 'd', text: 'Boxen' },
        ],
        correctOption: 'b',
      },
      {
        id: 14,
        question: 'What is the plural of Man?',
        options: [
          { id: 'a', text: 'Mans' },
          { id: 'b', text: 'Men' },
          { id: 'c', text: 'Manes' },
          { id: 'd', text: 'Mens' },
        ],
        correctOption: 'b',
      },
      {
        id: 15,
        question: 'What is the plural of City?',
        options: [
          { id: 'a', text: 'Citys' },
          { id: 'b', text: 'Cities' },
          { id: 'c', text: 'Cityes' },
          { id: 'd', text: 'Citis' },
        ],
        correctOption: 'b',
      },
    ],
  },
  {
    sectionNumber: 4,
    title: 'Adjectives',
    answerSummary: '16-a, 17-b, 18-b, 19-a, 20-b',
    questions: [
      {
        id: 16,
        question: 'The elephant is very _____.',
        options: [
          { id: 'a', text: 'Big' },
          { id: 'b', text: 'Run' },
          { id: 'c', text: 'Slowly' },
          { id: 'd', text: 'Eat' },
        ],
        correctOption: 'a',
      },
      {
        id: 17,
        question: 'She has a _____ dress.',
        options: [
          { id: 'a', text: 'Quickly' },
          { id: 'b', text: 'Beautiful' },
          { id: 'c', text: 'Jump' },
          { id: 'd', text: 'Play' },
        ],
        correctOption: 'b',
      },
      {
        id: 18,
        question: 'Ice is _____.',
        options: [
          { id: 'a', text: 'Hot' },
          { id: 'b', text: 'Cold' },
          { id: 'c', text: 'Walk' },
          { id: 'd', text: 'Sing' },
        ],
        correctOption: 'b',
      },
      {
        id: 19,
        question: 'The mango is _____.',
        options: [
          { id: 'a', text: 'Sweet' },
          { id: 'b', text: 'Read' },
          { id: 'c', text: 'Run' },
          { id: 'd', text: 'Write' },
        ],
        correctOption: 'a',
      },
      {
        id: 20,
        question: 'A giraffe has a _____ neck.',
        options: [
          { id: 'a', text: 'Short' },
          { id: 'b', text: 'Long' },
          { id: 'c', text: 'Weak' },
          { id: 'd', text: 'Small' },
        ],
        correctOption: 'b',
      },
    ],
  },
  {
    sectionNumber: 5,
    title: 'Prepositions of Place',
    answerSummary: '21-a, 22-b, 23-c, 24-b, 25-c',
    questions: [
      {
        id: 21,
        question: 'The book is _____ the table.',
        options: [
          { id: 'a', text: 'On' },
          { id: 'b', text: 'Under' },
          { id: 'c', text: 'Behind' },
          { id: 'd', text: 'Between' },
        ],
        correctOption: 'a',
      },
      {
        id: 22,
        question: 'The cat is _____ the chair.',
        options: [
          { id: 'a', text: 'Above' },
          { id: 'b', text: 'Under' },
          { id: 'c', text: 'Between' },
          { id: 'd', text: 'Opposite' },
        ],
        correctOption: 'b',
      },
      {
        id: 23,
        question: 'The teacher is standing _____ the students.',
        options: [
          { id: 'a', text: 'Inside' },
          { id: 'b', text: 'Under' },
          { id: 'c', text: 'In front of' },
          { id: 'd', text: 'Above' },
        ],
        correctOption: 'c',
      },
      {
        id: 24,
        question: 'The school is _____ the bank and the hospital.',
        options: [
          { id: 'a', text: 'Under' },
          { id: 'b', text: 'Between' },
          { id: 'c', text: 'On' },
          { id: 'd', text: 'Behind' },
        ],
        correctOption: 'b',
      },
      {
        id: 25,
        question: 'The boy is sitting _____ his father.',
        options: [
          { id: 'a', text: 'Above' },
          { id: 'b', text: 'Under' },
          { id: 'c', text: 'Next to' },
          { id: 'd', text: 'Inside' },
        ],
        correctOption: 'c',
      },
    ],
  },
  {
    sectionNumber: 6,
    title: 'Mixed Grammar Practice',
    answerSummary: '26-b, 27-b, 28-b, 29-c, 30-a',
    questions: [
      {
        id: 26,
        question: 'My mother _____ a beautiful house.',
        options: [
          { id: 'a', text: 'Have' },
          { id: 'b', text: 'Has' },
          { id: 'c', text: 'Are' },
          { id: 'd', text: 'Were' },
        ],
        correctOption: 'b',
      },
      {
        id: 27,
        question: '_____ three pens in my bag.',
        options: [
          { id: 'a', text: 'There is' },
          { id: 'b', text: 'There are' },
          { id: 'c', text: 'Has' },
          { id: 'd', text: 'Have' },
        ],
        correctOption: 'b',
      },
      {
        id: 28,
        question: 'The plural of Woman is:',
        options: [
          { id: 'a', text: 'Womans' },
          { id: 'b', text: 'Women' },
          { id: 'c', text: 'Womanes' },
          { id: 'd', text: 'Womens' },
        ],
        correctOption: 'b',
      },
      {
        id: 29,
        question: 'The opposite of Tall is:',
        options: [
          { id: 'a', text: 'Long' },
          { id: 'b', text: 'Big' },
          { id: 'c', text: 'Short' },
          { id: 'd', text: 'High' },
        ],
        correctOption: 'c',
      },
      {
        id: 30,
        question: 'The shoes are _____ the bed.',
        options: [
          { id: 'a', text: 'Under' },
          { id: 'b', text: 'Beautiful' },
          { id: 'c', text: 'Have' },
          { id: 'd', text: 'Children' },
        ],
        correctOption: 'a',
      },
    ],
  },
  {
    sectionNumber: 7,
    title: 'Identify the Correct Grammar',
    answerSummary: '31-b, 32-c, 33-b, 34-d, 35-b',
    questions: [
      {
        id: 31,
        question: 'Which sentence is correct?',
        options: [
          { id: 'a', text: 'She have a pen.' },
          { id: 'b', text: 'She has a pen.' },
          { id: 'c', text: 'She are a pen.' },
          { id: 'd', text: 'She having a pen.' },
        ],
        correctOption: 'b',
      },
      {
        id: 32,
        question: 'Which sentence is correct?',
        options: [
          { id: 'a', text: 'There are a dog.' },
          { id: 'b', text: 'There is two dogs.' },
          { id: 'c', text: 'There is a dog.' },
          { id: 'd', text: 'There have a dog.' },
        ],
        correctOption: 'c',
      },
      {
        id: 33,
        question: 'Which word is an adjective?',
        options: [
          { id: 'a', text: 'Quickly' },
          { id: 'b', text: 'Beautiful' },
          { id: 'c', text: 'Running' },
          { id: 'd', text: 'Eat' },
        ],
        correctOption: 'b',
      },
      {
        id: 34,
        question: 'Which word is singular?',
        options: [
          { id: 'a', text: 'Books' },
          { id: 'b', text: 'Chairs' },
          { id: 'c', text: 'Apples' },
          { id: 'd', text: 'Pencil' },
        ],
        correctOption: 'd',
      },
      {
        id: 35,
        question: 'The ball is _____ the box. (The ball is inside the box.)',
        options: [
          { id: 'a', text: 'Behind' },
          { id: 'b', text: 'In' },
          { id: 'c', text: 'Above' },
          { id: 'd', text: 'Opposite' },
        ],
        correctOption: 'b',
      },
    ],
  },
];

export const ALL_GRAMMAR_PRACTICE_QUESTIONS: GrammarPracticeQuestion[] =
  GRAMMAR_PRACTICE_SECTIONS.flatMap((section) => section.questions);

