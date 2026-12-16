export interface BilingualExample {
  en: string;
  hi: string;
}

export interface WhWordSection {
  number: number;
  word: string;
  titleHindi: string;
  meaningText: string;
  descEn: string;
  descHi: string;
  examples: BilingualExample[];
}

export interface WhDifferenceRow {
  whWord: string;
  hindiMeaning: string;
  usedFor: string;
}

export interface WhPracticeItem {
  id: number;
  afterBlank: string;
  answer: 'What' | 'Who' | 'Where';
}

export const WH_WORD_SECTIONS: WhWordSection[] = [
  {
    number: 1,
    word: 'WHAT',
    titleHindi: 'क्या',
    meaningText: 'Meaning: What = क्या',
    descEn: 'We use What to ask about things, objects, names, activities, or information.',
    descHi: '(What का उपयोग किसी वस्तु, नाम, काम या जानकारी के बारे में पूछने के लिए होता है।)',
    examples: [
      { en: 'What is your name?', hi: 'आपका नाम क्या है?' },
      { en: 'What is this?', hi: 'यह क्या है?' },
      { en: 'What is your favourite colour?', hi: 'आपका पसंदीदा रंग कौन-सा है?' },
      { en: 'What are you doing?', hi: 'आप क्या कर रहे हैं?' },
      { en: 'What do you want?', hi: 'आप क्या चाहते हैं?' },
      { en: "What is your father's name?", hi: 'आपके पिता का नाम क्या है?' },
      { en: 'What is your hobby?', hi: 'आपका शौक क्या है?' },
      { en: 'What do you eat?', hi: 'आप क्या खाते हैं?' },
    ],
  },
  {
    number: 2,
    word: 'WHO',
    titleHindi: 'कौन',
    meaningText: 'Meaning: Who = कौन',
    descEn: 'We use Who to ask about a person.',
    descHi: '(Who का उपयोग किसी व्यक्ति के बारे में पूछने के लिए किया जाता है।)',
    examples: [
      { en: 'Who are you?', hi: 'आप कौन हैं?' },
      { en: 'Who is your teacher?', hi: 'आपके शिक्षक कौन हैं?' },
      { en: 'Who is your best friend?', hi: 'आपका सबसे अच्छा दोस्त कौन है?' },
      { en: 'Who is that boy?', hi: 'वह लड़का कौन है?' },
      { en: 'Who is your father?', hi: 'आपके पिता कौन हैं?' },
      { en: 'Who teaches you English?', hi: 'आपको अंग्रेज़ी कौन पढ़ाता है?' },
      { en: 'Who is calling you?', hi: 'आपको कौन बुला रहा है?' },
      { en: 'Who is your favourite actor?', hi: 'आपका पसंदीदा अभिनेता कौन है?' },
    ],
  },
  {
    number: 3,
    word: 'WHERE',
    titleHindi: 'कहाँ',
    meaningText: 'Meaning: Where = कहाँ',
    descEn: 'We use Where to ask about a place or location.',
    descHi: '(Where का उपयोग किसी स्थान या जगह के बारे में पूछने के लिए किया जाता है।)',
    examples: [
      { en: 'Where do you live?', hi: 'आप कहाँ रहते हैं?' },
      { en: 'Where are you going?', hi: 'आप कहाँ जा रहे हैं?' },
      { en: 'Where is my book?', hi: 'मेरी किताब कहाँ है?' },
      { en: 'Where is your school?', hi: 'आपका स्कूल कहाँ है?' },
      { en: 'Where do you work?', hi: 'आप कहाँ काम करते हैं?' },
      { en: 'Where is the hospital?', hi: 'अस्पताल कहाँ है?' },
      { en: 'Where are you from?', hi: 'आप कहाँ से हैं?' },
      { en: 'Where is your classroom?', hi: 'आपकी कक्षा कहाँ है?' },
    ],
  },
];

export const WH_DIFFERENCE_ROWS: WhDifferenceRow[] = [
  { whWord: 'What', hindiMeaning: 'क्या', usedFor: 'Things / Information' },
  { whWord: 'Who', hindiMeaning: 'कौन', usedFor: 'Person' },
  { whWord: 'Where', hindiMeaning: 'कहाँ', usedFor: 'Place / Location' },
];

export const WH_PRACTICE_CHOICES: Array<'What' | 'Who' | 'Where'> = ['What', 'Who', 'Where'];

export const WH_PRACTICE_ITEMS: WhPracticeItem[] = [
  { id: 1, afterBlank: 'is your name?', answer: 'What' },
  { id: 2, afterBlank: 'is your best friend?', answer: 'Who' },
  { id: 3, afterBlank: 'do you live?', answer: 'Where' },
  { id: 4, afterBlank: 'is this?', answer: 'What' },
  { id: 5, afterBlank: 'is your English teacher?', answer: 'Who' },
  { id: 6, afterBlank: 'are you going?', answer: 'Where' },
  { id: 7, afterBlank: 'is your favourite food?', answer: 'What' },
  { id: 8, afterBlank: 'is that girl?', answer: 'Who' },
  { id: 9, afterBlank: 'is my pen?', answer: 'Where' },
  { id: 10, afterBlank: 'do you want?', answer: 'What' },
];

