// Level B2 Upper Intermediate - Connected Speech Lesson Data
// Unit: b2_u06_connected_speech

export interface ConnectedSpeechTypeItem {
  id: number;
  type: 'Linking' | 'Assimilation' | 'Elision' | 'Weak Forms' | 'Contractions';
  titleEnglish: string;
  titleHindi: string;
  definitionEnglish: string;
  definitionHindi: string;
  summary: string;
  badgeColor: string;
}

export interface LinkingItem {
  id: number;
  subType: 'ConsonantToVowel' | 'VowelToVowel' | 'SameConsonant';
  subTypeLabelEnglish: string;
  subTypeLabelHindi: string;
  words: string;
  naturalGuide: string;
  hindiMeaning: string;
  note?: string;
  noteHindi?: string;
}

export interface AssimilationItem {
  id: number;
  written: string;
  naturalGuide: string;
  hindiMeaning: string;
  explanationEnglish: string;
  explanationHindi: string;
}

export interface ElisionItem {
  id: number;
  written: string;
  naturalGuide: string;
  droppedSound: string;
  hindiMeaning: string;
}

export interface WeakFormItem {
  id: number;
  word: string;
  strongForm: string;
  weakForm: string;
  hindiMeaning: string;
}

export interface WeakSentenceItem {
  id: number;
  written: string;
  naturalSpeech: string;
  hindiMeaning: string;
  weakNote?: string;
}

export interface ContractionItem {
  id: number;
  fullForm: string;
  contraction: string;
  hindiMeaning: string;
}

export interface DailyConversationItem {
  id: number;
  written: string;
  naturalGuide: string;
  hindiMeaning: string;
  note?: string;
}

export interface IdentifyExerciseItem {
  id: number;
  exampleText: string;
  correctType: 'Linking' | 'Assimilation' | 'Elision' | 'Weak Forms' | 'Contractions';
  explanation: string;
  explanationHindi: string;
}

export interface ReadAloudSentenceItem {
  id: number;
  english: string;
  hindi: string;
  slowGuide: string;
  naturalGuide: string;
  rhythmNote: string;
}

export interface ListeningExerciseItem {
  id: number;
  naturalAudioGuide: string;
  connectedWords: string;
  originalSentence: string;
  hindiMeaning: string;
  typeBadge: string;
}

export interface ConnectedSpeechMCQ {
  id: number;
  question: string;
  options: { key: 'A' | 'B' | 'C' | 'D'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  explanationHindi: string;
}

export const CONNECTED_SPEECH_B2_DATA = {
  level: 'CEFR B2 · Upper Intermediate',
  unitId: 'b2_u06_connected_speech',
  title: 'Connected Speech',
  hindiTitle: 'शब्दों को जोड़कर बोलना',
  subheading: 'Master natural English speech flow: linking sounds, assimilation, elision, weak forms, contractions, interactive exercises, and final fluency test.',

  // ── VIDEO MASTERCLASS ──
  video: {
    title: 'Connected Speech Masterclass (शब्दों को जोड़कर बोलना)',
    hindiTitle: 'कनेक्टेड स्पीच मास्टरक्लास',
    description: 'Master how native speakers naturally connect words, change phonemes, drop unneeded sounds, and reduce unstressed grammar words for effortless fluency and listening comprehension.',
    primarySrc: '/videos/Connected Speech final.mp4',
    secondarySrc: '/videos/connected_speech_final.mp4',
    fallbackSrc: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    durationText: '18:15 min',
    tag: 'Natural Fluency & Rhythm',
  },

  // ── SECTION 1: WHAT IS CONNECTED SPEECH? ──
  explanation: {
    english: 'Connected speech is the way people naturally join words together while speaking. In normal conversation, we do not pronounce every word separately. Instead, words connect with each other, and some sounds may change, become shorter, or disappear.',
    hindi: 'Connected Speech का अर्थ है बोलते समय शब्दों को स्वाभाविक रूप से आपस में जोड़कर बोलना। सामान्य बातचीत में हम हर शब्द का उच्चारण अलग-अलग नहीं करते। इसके बजाय शब्द एक-दूसरे से जुड़ जाते हैं और कुछ ध्वनियाँ बदल जाती हैं, छोटी हो जाती हैं या कभी-कभी गायब हो जाती हैं।',
    simpleExample: {
      separate: 'What / are / you / doing?',
      natural: 'What are you doing?',
      naturalSound: 'Whaddaya doing?',
      hindi: 'तुम क्या कर रहे हो?',
      cautionEnglish: 'This is the natural way of speaking. It does not mean we should write this way in formal written English.',
      cautionHindi: 'यह बोलने का स्वाभाविक तरीका है। इसका अर्थ यह नहीं है कि हमें इसे लिखते समय भी ऐसे ही लिखना चाहिए।',
    },
  },

  // ── SECTION 2: WHY IS CONNECTED SPEECH IMPORTANT? ──
  importancePoints: [
    {
      id: 1,
      english: 'It makes speaking more natural.',
      hindi: 'यह बोलने को अधिक स्वाभाविक बनाता है।',
      icon: 'Smile',
    },
    {
      id: 2,
      english: 'It improves listening skills.',
      hindi: 'यह सुनने की क्षमता सुधारता है।',
      icon: 'Headphones',
    },
    {
      id: 3,
      english: 'It helps understand native speakers.',
      hindi: 'यह अंग्रेजी बोलने वाले लोगों को समझने में मदद करता है।',
      icon: 'Users',
    },
    {
      id: 4,
      english: 'It improves speaking fluency.',
      hindi: 'यह अंग्रेजी बोलने की धाराप्रवाह क्षमता बढ़ाता है।',
      icon: 'Zap',
    },
    {
      id: 5,
      english: 'It helps students understand fast conversations.',
      hindi: 'यह विद्यार्थियों को तेज बातचीत समझने में मदद करता है।',
      icon: 'FastForward',
    },
    {
      id: 6,
      english: 'It improves pronunciation and rhythm.',
      hindi: 'यह उच्चारण और बोलने की लय सुधारता है।',
      icon: 'Music',
    },
  ],

  // ── SECTION 3: 5 MAIN TYPES OF CONNECTED SPEECH ──
  mainTypes: [
    {
      id: 1,
      type: 'Linking',
      titleEnglish: '1. Linking',
      titleHindi: 'शब्दों को जोड़ना',
      definitionEnglish: 'Ending sound of one word connects smoothly with the beginning sound of the next word.',
      definitionHindi: 'एक शब्द की अंतिम ध्वनि अगले शब्द की शुरुआती ध्वनि से आसानी से जुड़ जाती है।',
      summary: 'Consonant-to-vowel, vowel-to-vowel, and same consonant transitions.',
      badgeColor: 'bg-student-soft text-student-primary border-student-primary/25',
    },
    {
      id: 2,
      type: 'Assimilation',
      titleEnglish: '2. Assimilation',
      titleHindi: 'ध्वनि का बदलना',
      definitionEnglish: 'A sound changes because of the sound that comes after it to make speaking smoother.',
      definitionHindi: 'किसी शब्द की ध्वनि उसके बाद आने वाली ध्वनि के प्रभाव से बदल जाती है।',
      summary: 'Sound modification (e.g., "Ten people" sounds like "Tem people").',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
    },
    {
      id: 3,
      type: 'Elision',
      titleEnglish: '3. Elision',
      titleHindi: 'ध्वनि का हट जाना',
      definitionEnglish: 'Leaving out an unstressed consonant sound when clusters are difficult to articulate at speed.',
      definitionHindi: 'स्वाभाविक रूप से बोलते समय किसी ध्वनि को छोड़ देना, विशेषकर कठिन ध्वनि समूहों में।',
      summary: 'Dropped sounds (e.g., "Next day" becomes "Nex day").',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    {
      id: 4,
      type: 'Weak Forms',
      titleEnglish: '4. Weak Forms',
      titleHindi: 'शब्दों का कमजोर उच्चारण',
      definitionEnglish: 'Unstressed grammatical words are pronounced with relaxed schwa /ə/ sounds.',
      definitionHindi: 'वाक्य में जिन शब्दों पर जोर नहीं दिया जाता, उनका उच्चारण कमजोर या छोटा हो जाता है।',
      summary: 'Unstressed reduction (e.g., "to" /tuː/ becomes /tə/, "and" becomes /ən/).',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 5,
      type: 'Contractions',
      titleEnglish: '5. Contractions',
      titleHindi: 'शब्दों का संक्षिप्त रूप',
      definitionEnglish: 'Shortened combinations of two words joined with an apostrophe in speech and informal writing.',
      definitionHindi: 'दो शब्दों के छोटे रूप, जिनका उपयोग बातचीत और अनौपचारिक लेखन में किया जाता है।',
      summary: 'Everyday merged forms (e.g., "I am" → "I\'m", "Do not" → "Don\'t").',
      badgeColor: 'bg-teal-50 text-teal-800 border-teal-200',
    },
  ] as ConnectedSpeechTypeItem[],

  // ── SECTION 4: LINKING (SUB-TYPES & EXAMPLES) ──
  linkingData: {
    definitionEnglish: 'Linking happens when the ending sound of one word connects smoothly with the beginning sound of the next word.',
    definitionHindi: 'Linking तब होता है जब एक शब्द की अंतिम ध्वनि अगले शब्द की शुरुआती ध्वनि से आसानी से जुड़ जाती है।',

    consonantToVowel: {
      titleEnglish: 'A. Consonant to Vowel Linking',
      titleHindi: 'व्यंजन से स्वर का जुड़ाव',
      descriptionEnglish: 'When a word ends in a consonant sound and the next word begins with a vowel sound, we connect them directly as if they are one word.',
      descriptionHindi: 'जब एक शब्द का अंत व्यंजन ध्वनि से होता है और अगला शब्द स्वर ध्वनि से शुरू होता है, तो हम दोनों को जोड़कर बोलते हैं।',
      items: [
        { id: 1, subType: 'ConsonantToVowel', subTypeLabelEnglish: 'Consonant to Vowel', subTypeLabelHindi: 'व्यंजन से स्वर', words: 'Pick it up', naturalGuide: 'Pick-it-up', hindiMeaning: 'इसे उठाओ' },
        { id: 2, subType: 'ConsonantToVowel', subTypeLabelEnglish: 'Consonant to Vowel', subTypeLabelHindi: 'व्यंजन से स्वर', words: 'Turn it on', naturalGuide: 'Turn-it-on', hindiMeaning: 'इसे चालू करो' },
        { id: 3, subType: 'ConsonantToVowel', subTypeLabelEnglish: 'Consonant to Vowel', subTypeLabelHindi: 'व्यंजन से स्वर', words: 'Take it away', naturalGuide: 'Take-it-away', hindiMeaning: 'इसे दूर ले जाओ' },
        { id: 4, subType: 'ConsonantToVowel', subTypeLabelEnglish: 'Consonant to Vowel', subTypeLabelHindi: 'व्यंजन से स्वर', words: 'Look at it', naturalGuide: 'Look-at-it', hindiMeaning: 'इसे देखो' },
        { id: 5, subType: 'ConsonantToVowel', subTypeLabelEnglish: 'Consonant to Vowel', subTypeLabelHindi: 'व्यंजन से स्वर', words: 'An apple', naturalGuide: 'An-apple', hindiMeaning: 'एक सेब' },
      ] as LinkingItem[],
    },

    vowelToVowel: {
      titleEnglish: 'B. Vowel to Vowel Linking',
      titleHindi: 'स्वर से स्वर का जुड़ाव',
      descriptionEnglish: 'Sometimes, when one vowel sound is followed by another vowel sound, a small connecting glide sound (/w/ or /j/) may appear naturally.',
      descriptionHindi: 'कभी-कभी जब एक स्वर ध्वनि के बाद दूसरी स्वर ध्वनि आती है, तो उनके बीच एक छोटी जोड़ने वाली ध्वनि सुनाई दे सकती है।',
      noteEnglish: 'The connecting sounds in these examples (/w/, /y/) are pronunciation guides, not additional written words.',
      noteHindi: 'नोट: इन उदाहरणों में जोड़ने वाली ध्वनियाँ केवल उच्चारण समझाने के लिए हैं, ये अतिरिक्त लिखे जाने वाले शब्द नहीं हैं।',
      items: [
        { id: 6, subType: 'VowelToVowel', subTypeLabelEnglish: 'Vowel to Vowel (/w/ glide)', subTypeLabelHindi: 'स्वर से स्वर (/w/)', words: 'Go away', naturalGuide: 'Go-w-away', hindiMeaning: 'चले जाओ' },
        { id: 7, subType: 'VowelToVowel', subTypeLabelEnglish: 'Vowel to Vowel (/y/ glide)', subTypeLabelHindi: 'स्वर से स्वर (/y/)', words: 'See it', naturalGuide: 'See-y-it', hindiMeaning: 'इसे देखो' },
        { id: 8, subType: 'VowelToVowel', subTypeLabelEnglish: 'Vowel to Vowel (/y/ glide)', subTypeLabelHindi: 'स्वर से स्वर (/y/)', words: 'I am', naturalGuide: 'I-y-am', hindiMeaning: 'मैं हूँ' },
        { id: 9, subType: 'VowelToVowel', subTypeLabelEnglish: 'Vowel to Vowel (/y/ glide)', subTypeLabelHindi: 'स्वर से स्वर (/y/)', words: 'She is', naturalGuide: 'She-y-is', hindiMeaning: 'वह है' },
      ] as LinkingItem[],
    },

    sameConsonant: {
      titleEnglish: 'C. Same Consonant Linking',
      titleHindi: 'समान व्यंजन का जुड़ाव',
      descriptionEnglish: 'When one word ends with a consonant sound and the next word starts with the same consonant sound, we usually pronounce the sound smoothly as a single prolonged consonant rather than repeating it separately.',
      descriptionHindi: 'जब एक शब्द का अंत किसी व्यंजन ध्वनि से होता है और अगला शब्द उसी ध्वनि से शुरू होता है, तो हम उसे अलग-अलग दोहराने के बजाय आसानी से जोड़कर बोलते हैं।',
      items: [
        { id: 10, subType: 'SameConsonant', subTypeLabelEnglish: 'Same Consonant', subTypeLabelHindi: 'समान व्यंजन', words: 'Big game', naturalGuide: 'Bigame', hindiMeaning: 'बड़ा खेल' },
        { id: 11, subType: 'SameConsonant', subTypeLabelEnglish: 'Same Consonant', subTypeLabelHindi: 'समान व्यंजन', words: 'Black coffee', naturalGuide: 'Blackoffee', hindiMeaning: 'काली कॉफी' },
        { id: 12, subType: 'SameConsonant', subTypeLabelEnglish: 'Same Consonant', subTypeLabelHindi: 'समान व्यंजन', words: 'Good day', naturalGuide: 'Gooday', hindiMeaning: 'अच्छा दिन' },
        { id: 13, subType: 'SameConsonant', subTypeLabelEnglish: 'Same Consonant', subTypeLabelHindi: 'समान व्यंजन', words: 'Stop playing', naturalGuide: 'Stoplaying', hindiMeaning: 'खेलना बंद करो' },
      ] as LinkingItem[],
    },
  },

  // ── SECTION 5: ASSIMILATION ──
  assimilationData: {
    definitionEnglish: 'Assimilation happens when a sound changes because of the sound that comes after it. This makes speaking easier and smoother.',
    definitionHindi: 'Assimilation तब होता है जब किसी शब्द की ध्वनि उसके बाद आने वाली ध्वनि के प्रभाव से बदल जाती है। इससे बोलना आसान और स्वाभाविक हो जाता है।',
    items: [
      {
        id: 1,
        written: 'Ten people',
        naturalGuide: 'Tem people',
        hindiMeaning: 'दस लोग',
        explanationEnglish: 'The final /n/ in "ten" shifts towards /m/ before the bilabial /p/ sound.',
        explanationHindi: '"Ten people" में "ten" की अंतिम ध्वनि अगले शब्द की "p" ध्वनि के प्रभाव से /m/ में बदल सकती है।',
      },
      {
        id: 2,
        written: 'Good boy',
        naturalGuide: 'Goob boy',
        hindiMeaning: 'अच्छा लड़का',
        explanationEnglish: 'The alveolar /d/ shifts to bilabial /b/ before "boy".',
        explanationHindi: '"Good" का अंतिम /d/ शब्द "boy" के /b/ के प्रभाव से "Goob" जैसा उच्चारित हो जाता है।',
      },
      {
        id: 3,
        written: 'Would you',
        naturalGuide: 'Wouldja',
        hindiMeaning: 'क्या आप... करेंगे?',
        explanationEnglish: 'The /d/ + /j/ coalesce into an affricate /dʒ/ ("Wouldja").',
        explanationHindi: '"Would you" सामान्य बातचीत में "Wouldja" जैसा सुनाई दे सकता है।',
      },
      {
        id: 4,
        written: "Don't you",
        naturalGuide: 'Doncha',
        hindiMeaning: 'क्या तुम नहीं...?',
        explanationEnglish: 'The /t/ + /j/ coalesce into an affricate /tʃ/ ("Doncha").',
        explanationHindi: '"Don\'t you" स्वाभाविक बातचीत में "Doncha" जैसा सुनाई देता है।',
      },
    ] as AssimilationItem[],
    notesEnglish: [
      'In "Ten people", the final sound of "ten" may change towards the sound of "m" before the "p" sound.',
      '"Would you" may sound like "Wouldja" in natural conversation.',
    ],
    notesHindi: [
      '"Ten people" में "ten" की अंतिम ध्वनि अगले शब्द की "p" ध्वनि के प्रभाव से बदल सकती है।',
      '"Would you" सामान्य बातचीत में "Wouldja" जैसा सुनाई दे सकता है।',
    ],
  },

  // ── SECTION 6: ELISION ──
  elisionData: {
    definitionEnglish: 'Elision means leaving out a sound while speaking naturally, especially when it is difficult to pronounce several sounds together in rapid speech.',
    definitionHindi: 'Elision का अर्थ है स्वाभाविक रूप से बोलते समय किसी ध्वनि को छोड़ देना, विशेषकर तब जब कई ध्वनियों को एक साथ बोलना कठिन हो।',
    explanationEnglish: 'In "Next day", the /t/ sound may be dropped in fast, casual speech ("Nex day").',
    explanationHindi: '"Next day" में तेज और सामान्य बातचीत के दौरान /t/ की ध्वनि हट सकती है।',
    cautionEnglish: 'Important: The full pronunciation is also correct. These changes are common in natural speech, not compulsory in every situation.',
    cautionHindi: 'महत्वपूर्ण: पूरा उच्चारण करना भी सही है। ये बदलाव सामान्य बातचीत में हो सकते हैं, लेकिन हर स्थिति में आवश्यक नहीं हैं।',
    items: [
      { id: 1, written: 'Next day', naturalGuide: 'Nex day', droppedSound: '/t/ dropped', hindiMeaning: 'अगला दिन' },
      { id: 2, written: 'Last night', naturalGuide: 'Las night', droppedSound: '/t/ dropped', hindiMeaning: 'पिछली रात' },
      { id: 3, written: 'Old man', naturalGuide: 'Ol man', droppedSound: '/d/ dropped', hindiMeaning: 'बूढ़ा आदमी' },
      { id: 4, written: 'Most people', naturalGuide: 'Mos people', droppedSound: '/t/ dropped', hindiMeaning: 'अधिकतर लोग' },
      { id: 5, written: 'Friendship', naturalGuide: 'Frien-ship (in some casual speech)', droppedSound: '/d/ dropped', hindiMeaning: 'दोस्ती' },
    ] as ElisionItem[],
  },

  // ── SECTION 7: WEAK FORMS ──
  weakFormsData: {
    definitionEnglish: 'Some common grammatical words are pronounced with less stress when they are not the main focus of a sentence. These are called weak forms.',
    definitionHindi: 'कुछ सामान्य शब्दों का उच्चारण वाक्य में कमजोर या छोटा हो जाता है, जब उन पर विशेष जोर नहीं दिया जाता। इन्हें Weak Forms कहते हैं।',
    words: [
      { id: 1, word: 'To', strongForm: 'Too (/tuː/)', weakForm: 'Tuh (/tə/)', hindiMeaning: 'को / की ओर' },
      { id: 2, word: 'For', strongForm: 'For (/fɔːr/)', weakForm: 'Fer (/fər/)', hindiMeaning: 'के लिए' },
      { id: 3, word: 'And', strongForm: 'And (/ænd/)', weakForm: 'Un (/ən/)', hindiMeaning: 'और' },
      { id: 4, word: 'Can', strongForm: 'Can (/kæn/)', weakForm: 'Kn (/kən/)', hindiMeaning: 'सकता है' },
      { id: 5, word: 'Of', strongForm: 'Of (/ɒv/)', weakForm: 'Uhv (/əv/)', hindiMeaning: 'का / की / के' },
      { id: 6, word: 'At', strongForm: 'At (/æt/)', weakForm: 'Uht (/ət/)', hindiMeaning: 'पर' },
      { id: 7, word: 'Have', strongForm: 'Have (/hæv/)', weakForm: 'Uv (/əv/)', hindiMeaning: 'पास होना / किया है' },
    ] as WeakFormItem[],

    sentences: [
      {
        id: 1,
        written: 'I want to go.',
        naturalSpeech: 'I wanna go.',
        hindiMeaning: 'मैं जाना चाहता हूँ।',
        weakNote: '"to" is reduced and merged with "want" into "wanna".',
      },
      {
        id: 2,
        written: 'Bread and butter.',
        naturalSpeech: "Bread 'n butter.",
        hindiMeaning: 'ब्रेड और मक्खन।',
        weakNote: '"and" loses the initial vowel and final /d/, sounding like "un".',
      },
      {
        id: 3,
        written: 'A cup of tea.',
        naturalSpeech: 'A cup uh tea.',
        hindiMeaning: 'एक कप चाय।',
        weakNote: '"of" reduces to /ə/ or /əv/.',
      },
      {
        id: 4,
        written: 'I can do it.',
        naturalSpeech: 'I can do it. (The word "can" is often weak when it is not stressed.)',
        hindiMeaning: 'मैं यह कर सकता हूँ।',
        weakNote: '"can" is unstressed and pronounced /kən/, contrasting with stressed "can\'t".',
      },
    ] as WeakSentenceItem[],
  },

  // ── SECTION 8: CONTRACTIONS ──
  contractionsData: {
    definitionEnglish: 'Contractions are shortened forms of two words. They are commonly used in everyday spoken English and informal writing.',
    definitionHindi: 'Contractions दो शब्दों के छोटे रूप होते हैं। इनका उपयोग सामान्य बातचीत और अनौपचारिक लेखन में किया जाता है।',
    cautionEnglish: 'Important: Contractions are standard and natural in speaking, but should be avoided in highly formal academic and legal writing.',
    cautionHindi: 'महत्वपूर्ण: बातचीत में Contractions सामान्य हैं, लेकिन बहुत औपचारिक लेखन में इनसे बचना चाहिए।',
    items: [
      { id: 1, fullForm: 'I am', contraction: "I'm", hindiMeaning: 'मैं हूँ' },
      { id: 2, fullForm: 'You are', contraction: "You're", hindiMeaning: 'तुम हो / आप हैं' },
      { id: 3, fullForm: 'He is', contraction: "He's", hindiMeaning: 'वह है' },
      { id: 4, fullForm: 'She is', contraction: "She's", hindiMeaning: 'वह है' },
      { id: 5, fullForm: 'We are', contraction: "We're", hindiMeaning: 'हम हैं' },
      { id: 6, fullForm: 'They are', contraction: "They're", hindiMeaning: 'वे हैं' },
      { id: 7, fullForm: 'Do not', contraction: "Don't", hindiMeaning: 'मत / नहीं' },
      { id: 8, fullForm: 'Cannot', contraction: "Can't", hindiMeaning: 'नहीं कर सकता' },
      { id: 9, fullForm: 'Will not', contraction: "Won't", hindiMeaning: 'नहीं करेगा' },
      { id: 10, fullForm: 'I have', contraction: "I've", hindiMeaning: 'मैंने किया है / मेरे पास है' },
      { id: 11, fullForm: 'I would', contraction: "I'd", hindiMeaning: 'मैं करता / करना चाहूँगा' },
      { id: 12, fullForm: 'They have', contraction: "They've", hindiMeaning: 'उन्होंने किया है / उनके पास है' },
    ] as ContractionItem[],
  },

  // ── SECTION 9: CONNECTED SPEECH IN DAILY CONVERSATIONS ──
  dailyConversations: {
    instructionEnglish: 'Practice speaking these sentences first slowly and clearly, then at natural conversational speed.',
    instructionHindi: 'इन वाक्यों को पहले धीरे और फिर सामान्य बातचीत की गति से बोलने का अभ्यास करें।',
    footnoteEnglish: '*In natural speech, "going to" may become "gonna" when it expresses a future intention: "I\'m gonna go." The phrase "going to school" normally keeps its meaning of travelling to school.',
    footnoteHindi: '*सामान्य बातचीत में "going to" भविष्य के इरादे को बताने के लिए "gonna" बन सकता है: "I\'m gonna go." लेकिन "going to school" आमतौर पर स्कूल जाने के अर्थ को ही व्यक्त करता है।',
    items: [
      { id: 1, written: 'What are you doing?', naturalGuide: 'Whaddaya doing?', hindiMeaning: 'तुम क्या कर रहे हो?' },
      { id: 2, written: 'How are you?', naturalGuide: 'Howarya?', hindiMeaning: 'आप कैसे हैं?' },
      { id: 3, written: 'Did you eat?', naturalGuide: 'Didja eat?', hindiMeaning: 'क्या तुमने खाना खाया?' },
      { id: 4, written: 'Let me know.', naturalGuide: 'Lemme know.', hindiMeaning: 'मुझे बताना।' },
      { id: 5, written: 'Give me a minute.', naturalGuide: 'Gimme a minute.', hindiMeaning: 'मुझे एक मिनट दो।' },
      { id: 6, written: 'Going to school.', naturalGuide: 'Gonna school*', hindiMeaning: 'स्कूल जा रहा हूँ।', note: '*Future intention reduction: gonna' },
      { id: 7, written: 'Want to go.', naturalGuide: 'Wanna go.', hindiMeaning: 'जाना चाहता हूँ।' },
      { id: 8, written: 'Have to work.', naturalGuide: 'Hafta work.', hindiMeaning: 'काम करना है।' },
      { id: 9, written: 'Got to go.', naturalGuide: 'Gotta go.', hindiMeaning: 'मुझे जाना है।' },
      { id: 10, written: 'What do you want?', naturalGuide: 'Whaddaya want?', hindiMeaning: 'तुम्हें क्या चाहिए?' },
    ] as DailyConversationItem[],
  },

  // ── SECTION 10: CLASSROOM PRACTICE EXERCISES ──
  exercises: {
    // Exercise 1: Identify the Type
    ex1: {
      titleEnglish: 'Exercise 1: Identify the Type',
      titleHindi: 'अभ्यास 1: प्रकार पहचानें',
      instructionEnglish: 'Identify whether each example shows Linking, Assimilation, Elision, Weak Forms, or Contraction.',
      instructionHindi: 'पहचानें कि प्रत्येक उदाहरण में Linking, Assimilation, Elision, Weak Forms या Contraction में से कौन-सा प्रकार है।',
      options: ['Linking', 'Assimilation', 'Elision', 'Weak Forms', 'Contractions'] as const,
      items: [
        {
          id: 1,
          exampleText: 'Pick it up',
          correctType: 'Linking',
          explanation: 'Consonant /k/ connects directly to vowel /ɪ/.',
          explanationHindi: 'व्यंजन /k/ स्वर /ɪ/ से सीधे जुड़ता है।',
        },
        {
          id: 2,
          exampleText: 'Ten people → Tem people',
          correctType: 'Assimilation',
          explanation: 'The /n/ sound shifts to /m/ under the influence of /p/.',
          explanationHindi: '/p/ ध्वनि के प्रभाव से /n/ ध्वनि /m/ में बदल जाती है।',
        },
        {
          id: 3,
          exampleText: 'Next day → Nex day',
          correctType: 'Elision',
          explanation: 'The final /t/ sound of "Next" is omitted.',
          explanationHindi: '"Next" का अंतिम /t/ हटा दिया गया है।',
        },
        {
          id: 4,
          exampleText: "I am → I'm",
          correctType: 'Contractions',
          explanation: 'Two words are shortened with an apostrophe.',
          explanationHindi: 'दो शब्दों को apostrophe लगाकर संक्षिप्त किया गया है।',
        },
        {
          id: 5,
          exampleText: "Bread and butter → Bread 'n butter",
          correctType: 'Weak Forms',
          explanation: '"and" loses stress and is reduced to weak /ən/.',
          explanationHindi: '"and" पर जोर न देकर उसे कमजोर रूप /ən/ में बोला गया है।',
        },
        {
          id: 6,
          exampleText: 'Would you → Wouldja',
          correctType: 'Assimilation',
          explanation: '/d/ and /j/ combine into the affricate /dʒ/.',
          explanationHindi: '/d/ और /j/ मिलकर /dʒ/ ("ja") ध्वनि बनाते हैं।',
        },
        {
          id: 7,
          exampleText: 'Look at it',
          correctType: 'Linking',
          explanation: 'Consonant-to-vowel chaining: Look-at-it.',
          explanationHindi: 'व्यंजन से स्वर का क्रमिक जुड़ाव: Look-at-it।',
        },
        {
          id: 8,
          exampleText: 'Last night → Las night',
          correctType: 'Elision',
          explanation: 'The alveolar /t/ is dropped before /n/.',
          explanationHindi: '/n/ से पहले /t/ ध्वनि लुप्त हो जाती है।',
        },
        {
          id: 9,
          exampleText: "Do not → Don't",
          correctType: 'Contractions',
          explanation: 'Standard negative auxiliary contraction.',
          explanationHindi: 'मानक नकारात्मक सहायक क्रिया का संक्षिप्त रूप।',
        },
        {
          id: 10,
          exampleText: 'A cup of tea → A cup uh tea',
          correctType: 'Weak Forms',
          explanation: '"of" reduces to weak unstressed schwa /ə/.',
          explanationHindi: '"of" कमजोर और अस्ट्रेस्ड schwa /ə/ में बदल जाता है।',
        },
      ] as IdentifyExerciseItem[],
    },

    // Exercise 2: Read Aloud Practice
    ex2: {
      titleEnglish: 'Exercise 2: Read Aloud Practice',
      titleHindi: 'अभ्यास 2: जोर से पढ़ने का अभ्यास',
      instructionEnglish: 'Read each sentence three times: 1. Slowly (धीरे-धीरे), 2. Naturally (स्वाभाविक गति से), 3. With proper rhythm (सही लय के साथ).',
      instructionHindi: 'प्रत्येक वाक्य को तीन बार पढ़ें: 1. धीरे-धीरे, 2. स्वाभाविक गति से, 3. सही लय के साथ।',
      sentences: [
        {
          id: 1,
          english: 'I want to go to the market.',
          hindi: 'मैं बाजार जाना चाहता हूँ।',
          slowGuide: 'I / want / to / go / to / the / market.',
          naturalGuide: 'I wanna go-tə the market.',
          rhythmNote: 'Stress: WANT, GO, MARKET. "to" is weak.',
        },
        {
          id: 2,
          english: 'What are you going to do tomorrow?',
          hindi: 'तुम कल क्या करने वाले हो?',
          slowGuide: 'What / are / you / going / to / do / tomorrow?',
          naturalGuide: 'Whaddaya gonna do tomorrow?',
          rhythmNote: 'Stress: WHAT, DO, MORROW. "are you" & "going to" connect.',
        },
        {
          id: 3,
          english: 'Give me a glass of water.',
          hindi: 'मुझे एक गिलास पानी दो।',
          slowGuide: 'Give / me / a / glass / of / water.',
          naturalGuide: 'Gimme-ya glass-əv water.',
          rhythmNote: 'Stress: GIVE, GLASS, WATER. "Give me" reduces to "Gimme".',
        },
        {
          id: 4,
          english: 'Did you see him yesterday?',
          hindi: 'क्या तुमने उसे कल देखा था?',
          slowGuide: 'Did / you / see / him / yesterday?',
          naturalGuide: 'Didja see-im yesterday?',
          rhythmNote: 'Stress: SEE, YESTERDAY. "Did you" → "Didja", /h/ dropped in "him".',
        },
        {
          id: 5,
          english: 'I have to finish my homework.',
          hindi: 'मुझे अपना गृहकार्य पूरा करना है।',
          slowGuide: 'I / have / to / finish / my / homework.',
          naturalGuide: 'I hafta finish my homework.',
          rhythmNote: 'Stress: FINISH, HOMEWORK. "have to" becomes "hafta".',
        },
        {
          id: 6,
          english: 'She is going to meet her friend.',
          hindi: 'वह अपने दोस्त से मिलने जा रही है।',
          slowGuide: 'She / is / going / to / meet / her / friend.',
          naturalGuide: "She's gonna meet-er friend.",
          rhythmNote: 'Stress: MEET, FRIEND. /h/ dropped in "her".',
        },
        {
          id: 7,
          english: 'Could you help me with this?',
          hindi: 'क्या आप इसमें मेरी मदद कर सकते हैं?',
          slowGuide: 'Could / you / help / me / with / this?',
          naturalGuide: 'Couldja help-me with this?',
          rhythmNote: 'Stress: HELP, THIS. "Could you" assimilates to "Couldja".',
        },
        {
          id: 8,
          english: 'Turn it off before you leave.',
          hindi: 'जाने से पहले इसे बंद कर देना।',
          slowGuide: 'Turn / it / off / before / you / leave.',
          naturalGuide: 'Turn-it-off before-ya leave.',
          rhythmNote: 'Stress: TURN, OFF, LEAVE. Consonant-to-vowel link in "Turn-it-off".',
        },
      ] as ReadAloudSentenceItem[],
    },

    // Exercise 3: Listening and Identification
    ex3: {
      titleEnglish: 'Exercise 3: Listening & Identification Studio',
      titleHindi: 'अभ्यास 3: सुनकर पहचानना एवं पुनरावृत्ति',
      teacherInstructionsEnglish: [
        '1. Teacher plays or reads a sentence at natural speaking speed.',
        '2. Students listen carefully without looking at text.',
        '3. Students identify the connected words (linking, reduction, weak forms).',
        '4. Students write the original standard sentence.',
        '5. Students repeat the sentence naturally with authentic rhythm.',
      ],
      teacherInstructionsHindi: [
        '1. शिक्षक एक वाक्य सामान्य बातचीत की गति से सुनाएँ।',
        '2. विद्यार्थी ध्यान से सुनें।',
        '3. जुड़े हुए शब्द और ध्वनियों को पहचानें।',
        '4. पूरा मानक वाक्य लिखें।',
        '5. उसी तरह स्वाभाविक गति में बोलने का अभ्यास करें।',
      ],
      interactiveItems: [
        {
          id: 1,
          naturalAudioGuide: 'Whaddaya wanna do-tonight?',
          connectedWords: 'What are you → Whaddaya | want to → wanna | do to → do-tə',
          originalSentence: 'What are you going to do tonight?',
          hindiMeaning: 'तुम आज रात क्या करना चाहते हो?',
          typeBadge: 'Assimilation & Weak Forms',
        },
        {
          id: 2,
          naturalAudioGuide: 'Take-it-away an-put-it on-the table.',
          connectedWords: 'Take it away → Take-it-away | and put it on → an-put-it on',
          originalSentence: 'Take it away and put it on the table.',
          hindiMeaning: 'इसे ले जाओ और मेज पर रख दो।',
          typeBadge: 'Linking & Elision',
        },
        {
          id: 3,
          naturalAudioGuide: "She's gonna hafta work las-night an-today.",
          connectedWords: "She is → She's | have to → hafta | last night → las-night",
          originalSentence: 'She is going to have to work last night and today.',
          hindiMeaning: 'उसे काम करना होगा।',
          typeBadge: 'Contraction & Elision',
        },
        {
          id: 4,
          naturalAudioGuide: 'Didja ask-er fer-a cup uh tea?',
          connectedWords: 'Did you → Didja | ask her → ask-er | for a → fer-a | of tea → uh tea',
          originalSentence: 'Did you ask her for a cup of tea?',
          hindiMeaning: 'क्या तुमने उससे एक कप चाय के लिए पूछा था?',
          typeBadge: 'Weak Forms & Assimilation',
        },
      ] as ListeningExerciseItem[],
    },
  },

  // ── SECTION 11: CONNECTED SPEECH FINAL TEST (8 MCQs) ──
  finalTest: {
    titleEnglish: 'Connected Speech Final Test',
    titleHindi: 'कनेक्टेड स्पीच अंतिम परीक्षा',
    subtitle: '8 Questions · Choose one answer for each question.',
    passingScore: 6,
    totalQuestions: 8,
    questions: [
      {
        id: 1,
        question: '1. What is connected speech?',
        options: [
          { key: 'A', text: 'Speaking every word separately' },
          { key: 'B', text: 'Joining words naturally while speaking' },
          { key: 'C', text: 'Speaking only slowly' },
          { key: 'D', text: 'Using difficult vocabulary' },
        ],
        correctKey: 'B',
        explanation: 'Connected speech is the natural way sounds and words link together in spontaneous spoken conversation.',
        explanationHindi: 'Connected speech सामान्य बातचीत में शब्दों और ध्वनियों को स्वाभाविक रूप से जोड़कर बोलने की शैली है।',
      },
      {
        id: 2,
        question: '2. Which type connects the final sound of one word to the beginning of the next?',
        options: [
          { key: 'A', text: 'Elision' },
          { key: 'B', text: 'Assimilation' },
          { key: 'C', text: 'Linking' },
          { key: 'D', text: 'Contraction' },
        ],
        correctKey: 'C',
        explanation: 'Linking occurs when the final sound of a word connects smoothly to the first sound of the following word.',
        explanationHindi: 'Linking तब होता है जब एक शब्द की अंतिम ध्वनि अगले शब्द की शुरुआत से आसानी से जुड़ती है।',
      },
      {
        id: 3,
        question: '3. Which is an example of assimilation?',
        options: [
          { key: 'A', text: "I'm" },
          { key: 'B', text: 'Pick it up' },
          { key: 'C', text: "Ten people sounding like 'tem people'" },
          { key: 'D', text: "Next day sounding like 'nex day'" },
        ],
        correctKey: 'C',
        explanation: 'Assimilation is a phonetic change where /n/ becomes /m/ due to the bilabial /p/ in "people".',
        explanationHindi: 'Assimilation में /p/ ध्वनि के प्रभाव से "ten" का /n/ बदलकर "tem" बन जाता है।',
      },
      {
        id: 4,
        question: '4. What does elision mean?',
        options: [
          { key: 'A', text: 'Adding a new word' },
          { key: 'B', text: 'Dropping a sound' },
          { key: 'C', text: 'Speaking loudly' },
          { key: 'D', text: 'Repeating a sound' },
        ],
        correctKey: 'B',
        explanation: 'Elision is the disappearance or omission of an unstressed consonant or vowel in rapid speech (e.g., /t/ dropped in "nex day").',
        explanationHindi: 'Elision का अर्थ है तेज बातचीत के दौरान किसी ध्वनि को छोड़ देना या हटा देना।',
      },
      {
        id: 5,
        question: '5. Which is a contraction?',
        options: [
          { key: 'A', text: 'Wouldja' },
          { key: 'B', text: 'Gonna' },
          { key: 'C', text: "Don't" },
          { key: 'D', text: 'Tem' },
        ],
        correctKey: 'C',
        explanation: '"Don\'t" is a recognized standard contraction of "do not" with an apostrophe.',
        explanationHindi: '"Don\'t" दो शब्दों "do not" का मानक संक्षिप्त रूप (contraction) है।',
      },
      {
        id: 6,
        question: '6. Why do weak forms occur?',
        options: [
          { key: 'A', text: 'To make every word louder' },
          { key: 'B', text: 'Because some words are unstressed' },
          { key: 'C', text: 'To change the sentence meaning' },
          { key: 'D', text: 'To speak more formally' },
        ],
        correctKey: 'B',
        explanation: 'In English rhythm (stress-timed language), structure words are unstressed and reduced to weak vowel qualities.',
        explanationHindi: 'अंग्रेजी में व्याकरणिक सहायक शब्दों पर जोर नहीं दिया जाता, इसलिए वे कमजोर रूप में बोले जाते हैं।',
      },
      {
        id: 7,
        question: "7. Which phrase is commonly reduced to 'wanna'?",
        options: [
          { key: 'A', text: 'Want to' },
          { key: 'B', text: 'Went to' },
          { key: 'C', text: 'Wanted' },
          { key: 'D', text: 'Want it' },
        ],
        correctKey: 'A',
        explanation: '"Want to" is colloquially reduced to "wanna" in conversational American and British speech.',
        explanationHindi: '"Want to" को सामान्य बातचीत में संक्षिप्त करके "wanna" बोला जाता है।',
      },
      {
        id: 8,
        question: '8. Which is an example of consonant-to-vowel linking?',
        options: [
          { key: 'A', text: 'Pick it up' },
          { key: 'B', text: 'Ten people' },
          { key: 'C', text: 'Do not' },
          { key: 'D', text: 'Last night' },
        ],
        correctKey: 'A',
        explanation: '"Pick it up" connects the consonant /k/ to vowel /ɪ/, and /t/ to vowel /ʌ/.',
        explanationHindi: '"Pick it up" में व्यंजन /k/ स्वर /ɪ/ से और /t/ स्वर /ʌ/ से सीधे जुड़ता है।',
      },
    ] as ConnectedSpeechMCQ[],
  },
};

