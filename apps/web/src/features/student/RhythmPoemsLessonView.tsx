import { useState, useRef, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Sparkles,
  BookOpen,
  Video as VideoIcon,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Check,
  Award,
  Layers,
  ChevronDown,
  Clock,
  Flame,
  Snowflake,
  Sparkle,
  FileText,
  Bookmark,
  Feather,
  Copy,
} from 'lucide-react';
import { VideoFavouriteButton } from './VideoFavouriteButton';
import { LessonSaveExitFooter } from './LessonSaveExitFooter';
import languageLabImg from '../../assets/language-lab.jpg';

interface RhythmPoemsLessonViewProps {
  onBackToDashboard: () => void;
  onSaveAndExit?: () => void;
  onNextLesson?: () => void;
  studentId?: string;
  studentName?: string;
}

interface StanzaExplanation {
  stanzaNumber: number;
  lines: string[];
  enExplanation: string;
  hiExplanation: string;
}

interface VocabWord {
  word: string;
  hindiMeaning: string;
}

interface SymbolismGroup {
  symbolName: string;
  hindiName: string;
  iconType: 'fire' | 'ice';
  items: { en: string; hi: string }[];
}

interface PoeticDeviceItem {
  device: string;
  example: string;
  explanation: string;
}

interface PoemData {
  id: 'dust_of_snow' | 'fire_and_ice' | 'tiger_in_zoo';
  title: string;
  titleHi: string;
  poet: string;
  poetHi: string;
  book: string;
  badge: string;
  videoDuration: string;
  aboutPoet: {
    en: string;
    hi: string;
  };
  centralIdea: {
    en: string;
    hi: string;
  };
  stanzas: string[][];
  stanzaExplanations: StanzaExplanation[];
  vocab: VocabWord[];
  symbolism?: SymbolismGroup[];
  poeticDevices: PoeticDeviceItem[];
}

const POEMS_COLLECTION: PoemData[] = [
  // ── 1. DUST OF SNOW ──
  {
    id: 'dust_of_snow',
    title: 'Dust of Snow',
    titleHi: 'डस्ट ऑफ स्नो (बर्फ के कण)',
    poet: 'Robert Frost',
    poetHi: 'रॉबर्ट फ्रॉस्ट',
    book: 'First Flight',
    badge: 'Nature & Mood Transformation',
    videoDuration: '12 Mins',
    aboutPoet: {
      en: 'Robert Frost was a famous American poet. He often wrote poems about nature, human emotions, and everyday life. His poems contain simple language but deep meanings.',
      hi: 'रॉबर्ट फ्रॉस्ट एक प्रसिद्ध अमेरिकी कवि थे। वे प्रकृति, मानवीय भावनाओं और दैनिक जीवन से जुड़ी कविताएँ लिखते थे। उनकी कविताओं की भाषा सरल होती है, लेकिन उनमें गहरे अर्थ छिपे होते हैं।',
    },
    centralIdea: {
      en: 'The poem explains how a small incident in nature can change our mood and make our day better. A crow shakes snow from a hemlock tree, and the snow falls on the poet. This small incident changes his sad mood and saves the rest of his day from being wasted.',
      hi: 'यह कविता बताती है कि प्रकृति की एक छोटी-सी घटना भी हमारे मूड को बदल सकती है और हमारा दिन बेहतर बना सकती है। एक कौआ हेमलॉक के पेड़ से बर्फ गिराता है, जो कवि पर गिरती है। इस छोटी-सी घटना से कवि का उदास मन प्रसन्न हो जाता है और उसका बाकी दिन खराब होने से बच जाता है।',
    },
    stanzas: [
      [
        'The way a crow',
        'Shook down on me',
        'The dust of snow',
        'From a hemlock tree',
      ],
      [
        'Has given my heart',
        'A change of mood',
        'And saved some part',
        'Of a day I had rued.',
      ],
    ],
    stanzaExplanations: [
      {
        stanzaNumber: 1,
        lines: [
          'The way a crow',
          'Shook down on me',
          'The dust of snow',
          'From a hemlock tree',
        ],
        enExplanation:
          'The poet was standing under a hemlock tree. A crow sitting on the tree shook its branches, and some light snow fell on the poet.',
        hiExplanation:
          'कवि एक हेमलॉक के पेड़ के नीचे खड़ा था। उस पेड़ पर बैठा एक कौआ अपनी गतिविधि से पेड़ की शाखाओं को हिलाता है, जिससे थोड़ी-सी बर्फ कवि के ऊपर गिर जाती है।',
      },
      {
        stanzaNumber: 2,
        lines: [
          'Has given my heart',
          'A change of mood',
          'And saved some part',
          'Of a day I had rued.',
        ],
        enExplanation:
          "The falling snow changes the poet's mood. He was feeling sad or disappointed, but this small incident makes him feel better. It saves the remaining part of his day from being wasted.",
        hiExplanation:
          'बर्फ गिरने की छोटी-सी घटना कवि के मन को बदल देती है। वह पहले उदास और निराश था, लेकिन इस घटना से उसका मूड अच्छा हो जाता है। इस प्रकार उसका बाकी दिन खराब होने से बच जाता है।',
      },
    ],
    vocab: [
      { word: 'Dust', hindiMeaning: 'धूल / बारीक कण' },
      { word: 'Snow', hindiMeaning: 'बर्फ' },
      { word: 'Crow', hindiMeaning: 'कौआ' },
      { word: 'Shook', hindiMeaning: 'हिलाया' },
      { word: 'Hemlock', hindiMeaning: 'एक जहरीला पेड़ (धतूरे जैसा)' },
      { word: 'Mood', hindiMeaning: 'मनोदशा' },
      { word: 'Saved', hindiMeaning: 'बचाया' },
      { word: 'Rued', hindiMeaning: 'पछताया / अफसोस किया' },
      { word: 'Change', hindiMeaning: 'बदलाव' },
    ],
    poeticDevices: [
      {
        device: 'Alliteration',
        example: 'Has given my heart / And saved some part',
        explanation: 'Repetition of initial consonant sounds (/h/ in has/heart and /s/ in saved/some).',
      },
      {
        device: 'Assonance',
        example: 'Shook down on me',
        explanation: 'Repetition of vowel sounds in nearby words.',
      },
      {
        device: 'Enjambment',
        example: 'Lines 1–8 continue without full stops',
        explanation: 'Sentences carry over into the next line without end-line punctuation.',
      },
      {
        device: 'Symbolism',
        example: 'Crow and Hemlock tree',
        explanation: 'Crow and poisonous hemlock typically symbolize sorrow or ill-omen, but here bring joy and redemption.',
      },
      {
        device: 'Imagery',
        example: 'Dust of snow falling from branches',
        explanation: 'Creates a crisp visual and tactile picture in the reader’s mind.',
      },
      {
        device: 'Rhyme Scheme',
        example: 'ABAB CDCD',
        explanation: 'crow(A) / me(B) / snow(A) / tree(B) — heart(C) / mood(D) / part(C) / rued(D).',
      },
    ],
  },

  // ── 2. FIRE AND ICE ──
  {
    id: 'fire_and_ice',
    title: 'Fire and Ice',
    titleHi: 'फायर एंड आइस (आग और बर्फ)',
    poet: 'Robert Frost',
    poetHi: 'रॉबर्ट फ्रॉस्ट',
    book: 'First Flight',
    badge: 'Desire, Hatred & Apocalyptic Symbolism',
    videoDuration: '14 Mins',
    aboutPoet: {
      en: 'Robert Frost was a famous American poet. He wrote poems about nature, human emotions, and life. His writing style is simple but meaningful.',
      hi: 'रॉबर्ट फ्रॉस्ट एक प्रसिद्ध अमेरिकी कवि थे। उन्होंने प्रकृति, मानवीय भावनाओं और जीवन से जुड़ी कविताएँ लिखीं। उनकी लेखन शैली सरल लेकिन अर्थपूर्ण है।',
    },
    centralIdea: {
      en: 'The poem discusses two possible ways in which the world could end: fire and ice. Fire represents uncontrolled desire, greed, and passion, while ice represents hatred, coldness, and indifference. The poet believes that both emotions have the power to destroy the world.',
      hi: 'इस कविता में कवि दुनिया के अंत के दो संभावित कारणों के बारे में बताता है – आग और बर्फ। आग अनियंत्रित इच्छाओं, लालच और जुनून का प्रतीक है, जबकि बर्फ नफरत, बेरुखी और उदासीनता का प्रतीक है। कवि के अनुसार दोनों भावनाएँ दुनिया को नष्ट करने की क्षमता रखती हैं।',
    },
    stanzas: [
      [
        'Some say the world will end in fire,',
        'Some say in ice.',
      ],
      [
        "From what I've tasted of desire",
        'I hold with those who favour fire.',
      ],
      [
        'But if it had to perish twice,',
        'I think I know enough of hate',
        'To say that for destruction ice',
        'Is also great',
        'And would suffice.',
      ],
    ],
    stanzaExplanations: [
      {
        stanzaNumber: 1,
        lines: [
          'Some say the world will end in fire,',
          'Some say in ice.',
        ],
        enExplanation:
          'Some people believe that the world will end because of fire, while others believe that it will end because of ice.',
        hiExplanation:
          'कुछ लोगों का मानना है कि दुनिया का अंत आग से होगा, जबकि कुछ लोगों का मानना है कि दुनिया का अंत बर्फ से होगा।',
      },
      {
        stanzaNumber: 2,
        lines: [
          "From what I've tasted of desire",
          'I hold with those who favour fire.',
        ],
        enExplanation:
          'The poet has experienced human desires and understands how dangerous uncontrolled desires can be. Therefore, he agrees with those who believe that fire can destroy the world.',
        hiExplanation:
          'कवि ने मानवीय इच्छाओं का अनुभव किया है। वह जानता है कि अनियंत्रित इच्छाएँ कितनी खतरनाक हो सकती हैं। इसलिए वह उन लोगों से सहमत है जो मानते हैं कि आग दुनिया को नष्ट कर सकती है।',
      },
      {
        stanzaNumber: 3,
        lines: [
          'But if it had to perish twice,',
          'I think I know enough of hate',
          'To say that for destruction ice',
          'Is also great',
          'And would suffice.',
        ],
        enExplanation:
          'The poet says that if the world had to end a second time, ice would also be enough to destroy it. Here, ice represents hatred and emotional coldness. These negative emotions are equally destructive.',
        hiExplanation:
          'कवि कहता है कि यदि दुनिया को दूसरी बार नष्ट होना पड़े, तो बर्फ भी उसे नष्ट करने के लिए पर्याप्त होगी। यहाँ बर्फ नफरत और भावनात्मक बेरुखी का प्रतीक है। ये नकारात्मक भावनाएँ भी उतनी ही विनाशकारी हैं।',
      },
    ],
    vocab: [
      { word: 'Fire', hindiMeaning: 'आग' },
      { word: 'Ice', hindiMeaning: 'बर्फ' },
      { word: 'Desire', hindiMeaning: 'इच्छा / चाहत' },
      { word: 'Favour', hindiMeaning: 'समर्थन करना' },
      { word: 'Perish', hindiMeaning: 'नष्ट होना' },
      { word: 'Hate', hindiMeaning: 'नफरत' },
      { word: 'Destruction', hindiMeaning: 'विनाश' },
      { word: 'Suffice', hindiMeaning: 'पर्याप्त होना' },
      { word: 'Tasted', hindiMeaning: 'अनुभव किया' },
      { word: 'End', hindiMeaning: 'समाप्त होना' },
    ],
    symbolism: [
      {
        symbolName: 'Fire (आग)',
        hindiName: 'अनियंत्रित इच्छाएँ एवं क्रोध',
        iconType: 'fire',
        items: [
          { en: 'Desire', hi: 'इच्छाएँ' },
          { en: 'Greed', hi: 'लालच' },
          { en: 'Passion', hi: 'जुनून' },
          { en: 'Anger', hi: 'क्रोध' },
        ],
      },
      {
        symbolName: 'Ice (बर्फ)',
        hindiName: 'नफरत एवं भावनात्मक ठंडक',
        iconType: 'ice',
        items: [
          { en: 'Hate', hi: 'नफरत' },
          { en: 'Coldness', hi: 'बेरुखी' },
          { en: 'Indifference', hi: 'उदासीनता' },
          { en: 'Cruelty', hi: 'क्रूरता' },
        ],
      },
    ],
    poeticDevices: [
      {
        device: 'Alliteration',
        example: 'Some say / favour fire',
        explanation: 'Repetition of consonant sounds (/s/ and /f/).',
      },
      {
        device: 'Assonance',
        example: 'I hold with those',
        explanation: 'Repetition of vowel sound /oʊ/ in consecutive words.',
      },
      {
        device: 'Symbolism',
        example: 'Fire and Ice',
        explanation: 'Fire symbolizes insatiable desire; Ice symbolizes icy hatred and indifference.',
      },
      {
        device: 'Imagery',
        example: 'World ending in blazing fire or freezing ice',
        explanation: 'Evokes powerful sensory pictures of cosmic extinction.',
      },
      {
        device: 'Enjambment',
        example: 'From what I’ve tasted of desire / I hold with those who favour fire.',
        explanation: 'Sentence idea flows smoothly across lines without intermediate punctuation.',
      },
      {
        device: 'Rhyme Scheme',
        example: 'A-B-A-A-B-C-B-C-B',
        explanation: 'fire(A) / ice(B) / desire(A) / fire(A) / twice(B) / hate(C) / ice(B) / great(C) / suffice(B).',
      },
    ],
  },

  // ── 3. A TIGER IN THE ZOO ──
  {
    id: 'tiger_in_zoo',
    title: 'A Tiger in the Zoo',
    titleHi: 'ए टाइगर इन द ज़ू (चिड़ियाघर में बाघ)',
    poet: 'Leslie Norris',
    poetHi: 'लेस्ली नॉरिस',
    book: 'First Flight',
    badge: 'Captivity vs. Natural Freedom',
    videoDuration: '15 Mins',
    aboutPoet: {
      en: 'Leslie Norris was a Welsh poet and writer. He was famous for writing poems about nature, animals, and human emotions. In this poem, he describes the painful life of a tiger kept in a zoo.',
      hi: 'लेस्ली नॉरिस वेल्स के प्रसिद्ध कवि और लेखक थे। वे प्रकृति, जानवरों और मानवीय भावनाओं पर कविताएँ लिखने के लिए प्रसिद्ध थे। इस कविता में उन्होंने चिड़ियाघर में बंद बाघ के दुखद जीवन का वर्णन किया है।',
    },
    centralIdea: {
      en: 'The poem describes the difference between the life of a tiger in the jungle and its life in a zoo. A tiger is a powerful and beautiful animal, but in the zoo, it is trapped in a cage. It cannot move freely or hunt for food. The poet wants to show that wild animals should live freely in their natural habitat rather than being imprisoned in cages.',
      hi: 'यह कविता जंगल में रहने वाले बाघ और चिड़ियाघर में रहने वाले बाघ के जीवन के अंतर को दर्शाती है। बाघ एक शक्तिशाली और सुंदर जानवर है, लेकिन चिड़ियाघर में वह पिंजरे में कैद है। वह स्वतंत्र रूप से घूम नहीं सकता और न ही शिकार कर सकता है। कवि बताना चाहते हैं कि जंगली जानवरों को पिंजरों में कैद करने के बजाय उनके प्राकृतिक आवास में स्वतंत्र रूप से रहने देना चाहिए।',
    },
    stanzas: [
      [
        'He stalks in his vivid stripes',
        'The few steps of his cage,',
        'On pads of velvet quiet,',
        'In his quiet rage.',
      ],
      [
        'He should be lurking in shadow,',
        'Sliding through long grass',
        'Near the water hole',
        'Where plump deer pass.',
      ],
      [
        'He should be snarling around houses',
        "At the jungle's edge,",
        'Baring his white fangs, his claws,',
        'Terrorising the village!',
      ],
      [
        "But he's locked in a concrete cell,",
        'His strength behind bars,',
        'Stalking the length of his cage,',
        'Ignoring visitors.',
      ],
      [
        'He hears the last voice at night,',
        'The patrolling cars,',
        'And stares with his brilliant eyes',
        'At the brilliant stars.',
      ],
    ],
    stanzaExplanations: [
      {
        stanzaNumber: 1,
        lines: [
          'He stalks in his vivid stripes',
          'The few steps of his cage,',
          'On pads of velvet quiet,',
          'In his quiet rage.',
        ],
        enExplanation:
          'The tiger is walking slowly and silently inside his cage. His body has beautiful black stripes. His soft paws make almost no sound. He is angry and unhappy because he is trapped in a small cage.',
        hiExplanation:
          'बाघ अपने छोटे से पिंजरे में धीरे-धीरे और चुपचाप चल रहा है। उसके शरीर पर सुंदर धारियाँ हैं। उसके मुलायम पंजों से कोई आवाज नहीं आती। वह पिंजरे में बंद होने के कारण गुस्से और दुख में है।',
      },
      {
        stanzaNumber: 2,
        lines: [
          'He should be lurking in shadow,',
          'Sliding through long grass',
          'Near the water hole',
          'Where plump deer pass.',
        ],
        enExplanation:
          'The poet says that the tiger should be living freely in the jungle. He should hide in the grass near a water hole and wait for fat deer to come so that he can hunt them.',
        hiExplanation:
          'कवि कहते हैं कि बाघ को जंगल में स्वतंत्र रूप से रहना चाहिए। उसे पानी के स्रोत के पास लंबी घास में छिपकर मोटे हिरणों का इंतजार करना चाहिए ताकि वह उनका शिकार कर सके।',
      },
      {
        stanzaNumber: 3,
        lines: [
          'He should be snarling around houses',
          "At the jungle's edge,",
          'Baring his white fangs, his claws,',
          'Terrorising the village!',
        ],
        enExplanation:
          'The tiger should be moving around houses near the jungle. He should show his sharp teeth and claws and create fear among the villagers. This describes his natural strength and power.',
        hiExplanation:
          'बाघ को जंगल के किनारे बने घरों के आसपास घूमना चाहिए। उसे अपने नुकीले दाँत और पंजे दिखाकर गाँव के लोगों में डर पैदा करना चाहिए। यह उसकी प्राकृतिक शक्ति और ताकत को दर्शाता है।',
      },
      {
        stanzaNumber: 4,
        lines: [
          "But he's locked in a concrete cell,",
          'His strength behind bars,',
          'Stalking the length of his cage,',
          'Ignoring visitors.',
        ],
        enExplanation:
          'Instead of living in the jungle, the tiger is locked inside a strong concrete cage. His power is restricted by iron bars. He walks from one end of the cage to the other and ignores the people who come to see him.',
        hiExplanation:
          'जंगल में रहने के बजाय बाघ एक मजबूत सीमेंट के पिंजरे में बंद है। लोहे की सलाखों ने उसकी ताकत और स्वतंत्रता को सीमित कर दिया है। वह पिंजरे में एक छोर से दूसरे छोर तक चलता रहता है और उसे देखने आने वाले लोगों पर ध्यान नहीं देता।',
      },
      {
        stanzaNumber: 5,
        lines: [
          'He hears the last voice at night,',
          'The patrolling cars,',
          'And stares with his brilliant eyes',
          'At the brilliant stars.',
        ],
        enExplanation:
          'At night, the tiger hears the last human voice and the sound of patrolling vehicles. He looks at the shining stars with his bright eyes. He appears helpless and longs for freedom.',
        hiExplanation:
          'रात में बाघ आखिरी इंसानी आवाज और गश्त लगाने वाली गाड़ियों की आवाज सुनता है। वह अपनी चमकदार आँखों से आसमान में चमकते तारों को देखता है। वह असहाय दिखाई देता है और स्वतंत्रता की इच्छा रखता है।',
      },
    ],
    vocab: [
      { word: 'Stalks', hindiMeaning: 'दबे पाँव चलना' },
      { word: 'Vivid', hindiMeaning: 'चमकीला / स्पष्ट' },
      { word: 'Cage', hindiMeaning: 'पिंजरा' },
      { word: 'Velvet', hindiMeaning: 'मखमल' },
      { word: 'Rage', hindiMeaning: 'क्रोध' },
      { word: 'Lurking', hindiMeaning: 'छिपकर रहना' },
      { word: 'Shadow', hindiMeaning: 'छाया' },
      { word: 'Plump', hindiMeaning: 'मोटा / तंदुरुस्त' },
      { word: 'Snarling', hindiMeaning: 'गुर्राना' },
      { word: 'Baring', hindiMeaning: 'दिखाना' },
      { word: 'Fangs', hindiMeaning: 'नुकीले दाँत' },
      { word: 'Claws', hindiMeaning: 'पंजे / नाखून' },
      { word: 'Terrorising', hindiMeaning: 'भयभीत करना' },
      { word: 'Concrete', hindiMeaning: 'सीमेंट / कंक्रीट' },
      { word: 'Bars', hindiMeaning: 'सलाखें' },
      { word: 'Patrolling', hindiMeaning: 'गश्त लगाना' },
      { word: 'Brilliant', hindiMeaning: 'चमकदार' },
      { word: 'Ignoring', hindiMeaning: 'अनदेखा करना' },
    ],
    poeticDevices: [
      {
        device: 'Metaphor',
        example: 'Pads of velvet',
        explanation: 'Tiger paws are directly compared to soft velvet without using "like" or "as".',
      },
      {
        device: 'Imagery',
        example: 'His vivid stripes / Sliding through long grass / Brilliant stars',
        explanation: 'Evokes strong mental imagery of colors, stealthy movements, and cosmic brightness.',
      },
      {
        device: 'Alliteration',
        example: 'Where plump deer pass (/p/) / Behind bars (/b/)',
        explanation: 'Repetition of consonant sounds at the start of words.',
      },
      {
        device: 'Personification',
        example: 'In his quiet rage (referring to tiger as "He")',
        explanation: 'Attributing human emotions and personhood to the trapped wild animal.',
      },
      {
        device: 'Repetition',
        example: 'Velvet quiet ... quiet rage / Brilliant eyes ... brilliant stars',
        explanation: 'Emphasizes the intense silence and contrast between captivity and infinite sky.',
      },
      {
        device: 'Contrast',
        example: 'Cage vs. Jungle / Artificial concrete vs. Natural wilderness',
        explanation: 'Highlights the cruelty of captivity against majestic natural freedom.',
      },
      {
        device: 'Rhyme Scheme',
        example: 'ABCB',
        explanation: 'stripes(A) / cage(B) / quiet(C) / rage(B) throughout the stanzas.',
      },
    ],
  },
];

export function RhythmPoemsLessonView({
  onBackToDashboard,
  onSaveAndExit,
  onNextLesson,
  studentId,
  studentName,
}: RhythmPoemsLessonViewProps) {
  // ── Selected Poem State ──
  const [selectedPoemId, setSelectedPoemId] = useState<'dust_of_snow' | 'fire_and_ice' | 'tiger_in_zoo'>('dust_of_snow');

  const currentPoem = useMemo(() => {
    return POEMS_COLLECTION.find((p) => p.id === selectedPoemId) || POEMS_COLLECTION[0];
  }, [selectedPoemId]);

  // ── Video State ──
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(false);
  const [videoPlaybackRate, setVideoPlaybackRate] = useState<number>(1);
  const [activeSpeed, setActiveSpeed] = useState<number>(1);

  // ── Study Timer State ──
  const [studyElapsedSeconds, setStudyElapsedSeconds] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStudyElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedStudyTime = useMemo(() => {
    const mins = Math.floor(studyElapsedSeconds / 60);
    const secs = studyElapsedSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [studyElapsedSeconds]);

  // ── Audio Speech Synthesis State ──
  const [isRecitingAll, setIsRecitingAll] = useState<boolean>(false);
  const [activeRecitingStanzaIdx, setActiveRecitingStanzaIdx] = useState<number | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  // Stop speech synthesis on change or unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsRecitingAll(false);
    setActiveRecitingStanzaIdx(null);
  }, [selectedPoemId]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleVideoSpeedChange = (speed: number) => {
    setActiveSpeed(speed);
    setVideoPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Recite a single stanza with rhythm and cadence
  const reciteStanza = (stanzaIdx: number) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setActiveRecitingStanzaIdx(stanzaIdx);
      setIsRecitingAll(false);

      const stanzaLines = currentPoem.stanzas[stanzaIdx];
      const textToSpeak = stanzaLines.join('. ');

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 0.82; // poetic cadence
      utterance.lang = 'en-US';
      utterance.onend = () => setActiveRecitingStanzaIdx(null);
      utterance.onerror = () => setActiveRecitingStanzaIdx(null);
      window.speechSynthesis.speak(utterance);
    } catch {
      setActiveRecitingStanzaIdx(null);
    }
  };

  // Recite the complete poem sequentially
  const reciteCompletePoem = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      setIsRecitingAll(true);
      setActiveRecitingStanzaIdx(0);

      const allText = currentPoem.stanzas.map((lines) => lines.join('. ')).join(' ... ');
      const utterance = new SpeechSynthesisUtterance(allText);
      utterance.rate = 0.82;
      utterance.lang = 'en-US';
      utterance.onend = () => {
        setIsRecitingAll(false);
        setActiveRecitingStanzaIdx(null);
      };
      utterance.onerror = () => {
        setIsRecitingAll(false);
        setActiveRecitingStanzaIdx(null);
      };
      window.speechSynthesis.speak(utterance);
    } catch {
      setIsRecitingAll(false);
      setActiveRecitingStanzaIdx(null);
    }
  };

  const stopReciting = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsRecitingAll(false);
    setActiveRecitingStanzaIdx(null);
  };

  const handleCopyPoem = () => {
    const poemContent = `${currentPoem.title}\nPoet: ${currentPoem.poet}\nBook: ${currentPoem.book}\n\n${currentPoem.stanzas
      .map((s) => s.join('\n'))
      .join('\n\n')}`;
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(poemContent);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2000);
    }
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#f7f8fc] pb-16 text-[#202438]">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* ── TOP NAVIGATION & HEADER ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
              title="Return to Space Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-700">
                  Module 2 · Rhythm Rain Land
                </span>
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[11px] font-bold text-indigo-700 flex items-center gap-1">
                  <Feather className="h-3 w-3" /> Classic English Poetry
                </span>
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-black text-[#202438]">
                Poems &amp; Poetic Meter (कविता एवं काव्यात्मक लय)
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs text-xs font-semibold text-slate-600">
              <Clock className="h-3.5 w-3.5 text-[#5555d9]" />
              <span>Study Time: {formattedStudyTime}</span>
            </div>
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-3.5 py-1.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Save study progress and return to dashboard"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#5555d9]" />
                <span className="hidden sm:inline">Save &amp; Exit</span>
              </button>
            )}
            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-1.5 rounded-xl bg-[#5555d9] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Save & go to Rhymes lesson"
              >
                <span>Next Lesson</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── SIMPLE & COMPACT POEM TOPIC SELECTOR ── */}
        <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
          <div className="flex items-center gap-2">
            <label htmlFor="poem-topic-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
              Select Poem:
            </label>
            <div className="relative inline-block">
              <select
                id="poem-topic-select"
                value={selectedPoemId}
                onChange={(e) => setSelectedPoemId(e.target.value as any)}
                aria-label="Select Poem Topic"
                className="appearance-none rounded-md border border-slate-200 bg-white py-1 pl-2.5 pr-7 text-xs font-semibold text-slate-800 hover:border-slate-300 focus:border-[#5555d9] focus:outline-none cursor-pointer shadow-2xs"
              >
                <option value="dust_of_snow">Dust of Snow (Robert Frost)</option>
                <option value="fire_and_ice">Fire and Ice (Robert Frost)</option>
                <option value="tiger_in_zoo">A Tiger in the Zoo (Leslie Norris)</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400">
                <ChevronDown className="h-3 w-3" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Book:</span>
            <span className="font-semibold text-slate-700">{currentPoem.book}</span>
          </div>
        </div>

        {/* ── MASTERCLASS VIDEO SECTION (TOP OF CONTENT) ── */}
        <section className="rounded-2xl border border-[#e7e9ef] bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eeedff] text-[#5555d9]">
                <VideoIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-[#202438]">
                  Poem Masterclass: {currentPoem.title} (मास्टरक्लास वीडियो व्याख्या)
                </h2>
                <p className="text-xs text-[#73798b]">
                  Watch the masterclass analyzing meter, stanza rhythms, and poetic devices.
                </p>
              </div>
            </div>

            {/* Playback Speed Toggles */}
            <div className="flex items-center gap-1.5 self-start sm:self-auto">
              <span className="text-[11px] font-semibold text-[#73798b]">Speed:</span>
              {[0.75, 1, 1.25, 1.5].map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => handleVideoSpeedChange(speed)}
                  className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-all cursor-pointer ${
                    activeSpeed === speed
                      ? 'bg-[#5555d9] text-white shadow-2xs'
                      : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Video Player Box with Fallback Poster Container */}
          <div className="relative aspect-video w-full max-h-[580px] overflow-hidden rounded-xl bg-slate-950 shadow-inner group">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              controls
              poster={languageLabImg}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            >
              <source src={`/media-assets/poems-${currentPoem.id}-masterclass.mp4`} type="video/mp4" />
              Your browser does not support HTML5 video streaming.
            </video>

            {/* Video Overlay Backdrop */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-tr from-slate-950/90 via-slate-900/80 to-indigo-950/90 p-6 text-center pointer-events-none">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#5555d9]/40 text-white shadow-lg backdrop-blur-md border border-white/20">
                  <VideoIcon className="h-8 w-8 text-[#a5a4ff]" />
                </div>
                <span className="rounded-full bg-[#5555d9] px-3 py-1 text-[11px] font-bold tracking-wide uppercase text-white shadow-xs">
                  Module 2 · Rhythm Rain Land · {currentPoem.book}
                </span>
                <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                  {currentPoem.title} by {currentPoem.poet}
                </h3>
                <p className="mt-1 max-w-xl text-xs text-slate-300 sm:text-sm">
                  Full stanza-by-stanza audio-visual recitation, cadence analysis, and poetic devices.
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    ⏱ Duration: {currentPoem.videoDuration}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    📖 Book: {currentPoem.book}
                  </span>
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 backdrop-blur-xs">
                    🎯 Bilingual: English + हिंदी
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Video Favourite / Bookmark Action */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs text-slate-500 font-medium">Rhythm Rain Land Poem Masterclass Video</span>
            <VideoFavouriteButton
              video={{
                id: `08_poems_${currentPoem.id}_video`,
                title: `${currentPoem.title} Masterclass`,
                lessonTitle: 'Poems',
                spaceId: '08_rhythm_from_rain_land',
                unitId: '08_poems',
                videoUrl: `/media-assets/poems-${currentPoem.id}-masterclass.mp4`,
                levelBadge: 'Module 2 · Rhythm Rain Land',
              }}
            />
          </div>
        </section>

        {/* ── SELECTED POEM HEADER CARD ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  Book: {currentPoem.book}
                </span>
                <span className="rounded-md bg-purple-50 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                  {currentPoem.badge}
                </span>
              </div>
              <h2 className="mt-2 text-2xl font-black text-[#202438]">
                Poem: {currentPoem.title}
              </h2>
              <p className="text-sm font-semibold text-slate-600">
                Poet: <strong className="text-slate-900">{currentPoem.poet}</strong> ({currentPoem.poetHi})
              </p>
            </div>

            {/* Recite & Copy Controls */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => (isRecitingAll ? stopReciting() : reciteCompletePoem())}
                className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer shadow-2xs ${
                  isRecitingAll
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-[#5555d9] text-white hover:bg-[#4343c4]'
                }`}
                title="Recite the full poem in natural rhythmic English"
              >
                {isRecitingAll ? (
                  <>
                    <VolumeX className="h-4 w-4" />
                    <span>Stop Reciting</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" />
                    <span>Recite Full Poem (कविता सुनें)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyPoem}
                className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Copy poem text"
              >
                {copiedSuccess ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span className="hidden sm:inline">{copiedSuccess ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* ── 1. ABOUT THE POET (कवि के बारे में) ── */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[#5555d9] text-xs font-black">
                1
              </span>
              <h3>1. About the Poet (कवि के बारे में)</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                  English Explanation:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.aboutPoet.en}
                </p>
              </div>

              <div className="rounded-xl border border-purple-100 bg-purple-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-purple-700 uppercase tracking-wider">
                  हिंदी व्याख्या:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.aboutPoet.hi}
                </p>
              </div>
            </div>
          </div>

          {/* ── 2. CENTRAL IDEA OF THE POEM (कविता का मुख्य विचार) ── */}
          <div className="space-y-3 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-100 text-amber-800 text-xs font-black">
                2
              </span>
              <h3>2. Central Idea of the Poem (कविता का मुख्य विचार)</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                  English Explanation:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.centralIdea.en}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                  हिंदी व्याख्या:
                </span>
                <p className="text-xs sm:text-[13px] text-slate-800 leading-relaxed">
                  {currentPoem.centralIdea.hi}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── 3. POEM TEXT (AUTHENTIC STANZAS DISPLAY) ── */}
        <section className="rounded-2xl border-2 border-indigo-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#5555d9] text-white text-xs font-black">
                3
              </span>
              <h3>3. Poem – {currentPoem.title}</h3>
              <span className="text-xs font-semibold text-slate-500">by {currentPoem.poet}</span>
            </div>

            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
              {currentPoem.stanzas.length} Stanzas · Full Text
            </span>
          </div>

          <div
            className={`grid gap-4 pt-1 ${
              currentPoem.stanzas.length === 2
                ? 'grid-cols-1 md:grid-cols-2'
                : currentPoem.stanzas.length === 3
                ? 'grid-cols-1 md:grid-cols-3'
                : 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5'
            }`}
          >
            {currentPoem.stanzas.map((stanzaLines, sIdx) => {
              const isSpeakingStanza = activeRecitingStanzaIdx === sIdx;
              return (
                <div
                  key={sIdx}
                  className={`rounded-xl border p-4 transition-all space-y-3 ${
                    isSpeakingStanza
                      ? 'border-[#5555d9] bg-indigo-50/60 ring-2 ring-indigo-300'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200/60 pb-1.5">
                    <span className="text-xs font-black text-[#5555d9]">
                      Stanza {sIdx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => (isSpeakingStanza ? stopReciting() : reciteStanza(sIdx))}
                      className="flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold text-slate-600 hover:text-[#5555d9] hover:bg-white transition-all cursor-pointer"
                      title="Listen to this stanza"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{isSpeakingStanza ? 'Stop' : 'Listen'}</span>
                    </button>
                  </div>

                  <div className="space-y-1.5 font-serif text-slate-800 text-sm sm:text-base leading-relaxed pl-2 border-l-2 border-indigo-300">
                    {stanzaLines.map((line, lIdx) => (
                      <p key={lIdx} className="italic tracking-wide">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. STANZA-WISE EXPLANATION (पंक्ति-दर-पंक्ति व्याख्या) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
          <div className="flex items-center gap-2 text-[#202438] font-black text-base border-b border-slate-100 pb-3">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[#5555d9] text-xs font-black">
              4
            </span>
            <h3>4. Stanza-wise Explanation (पंक्ति-दर-पंक्ति व्याख्या)</h3>
          </div>

          <div className="space-y-6">
            {currentPoem.stanzaExplanations.map((item) => (
              <div
                key={item.stanzaNumber}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/70 pb-2">
                  <span className="text-sm font-black text-indigo-700">
                    Stanza {item.stanzaNumber}
                  </span>
                  <div className="text-xs font-serif italic text-slate-600">
                    {item.lines.join(' / ')}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                  {/* English Explanation */}
                  <div className="rounded-lg bg-white p-3.5 border border-slate-200 shadow-2xs space-y-1.5">
                    <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider">
                      English Explanation:
                    </span>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {item.enExplanation}
                    </p>
                  </div>

                  {/* Hindi Explanation */}
                  <div className="rounded-lg bg-white p-3.5 border border-slate-200 shadow-2xs space-y-1.5">
                    <span className="text-[11px] font-bold text-emerald-800 uppercase tracking-wider">
                      हिंदी व्याख्या:
                    </span>
                    <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                      {item.hiExplanation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 5. DIFFICULT WORDS AND HINDI MEANINGS ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-purple-100 text-purple-700 text-xs font-black">
                5
              </span>
              <h3>5. Difficult Words &amp; Hindi Meanings (कठिन शब्द एवं अर्थ)</h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {currentPoem.vocab.length} Words
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3 pt-1">
            {currentPoem.vocab.map((v, vIdx) => (
              <div
                key={vIdx}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:bg-white hover:shadow-2xs transition-all space-y-1"
              >
                <div className="text-xs sm:text-sm font-black text-[#5555d9]">
                  {v.word}
                </div>
                <div className="text-xs text-slate-700 font-medium">
                  {v.hindiMeaning}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── 6. SYMBOLISM (WHERE APPLICABLE - E.G. FIRE AND ICE) ── */}
        {currentPoem.symbolism && (
          <section className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50/60 via-sky-50/60 to-white p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base border-b border-amber-200/60 pb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 text-white text-xs font-black">
                6
              </span>
              <h3>6. Symbolism (प्रतीकात्मक अर्थ)</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
              {currentPoem.symbolism.map((sym, sIdx) => (
                <div
                  key={sIdx}
                  className={`rounded-xl border p-4 bg-white shadow-2xs space-y-3 ${
                    sym.iconType === 'fire' ? 'border-amber-300' : 'border-sky-300'
                  }`}
                >
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    {sym.iconType === 'fire' ? (
                      <Flame className="h-5 w-5 text-amber-500" />
                    ) : (
                      <Snowflake className="h-5 w-5 text-sky-500" />
                    )}
                    <div>
                      <h4 className="font-extrabold text-sm text-[#202438]">
                        {sym.symbolName}
                      </h4>
                      <p className="text-[11px] text-slate-500">{sym.hindiName}</p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {sym.items.map((it, itIdx) => (
                      <div
                        key={itIdx}
                        className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
                      >
                        <span className="font-bold text-slate-900">{it.en}</span>
                        <span className="font-medium text-slate-600">{it.hi}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── 7. POETIC DEVICES (काव्यात्मक विशेषताएँ) ── */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-[#202438] font-black text-base">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 text-xs font-black">
                {currentPoem.symbolism ? 7 : 6}
              </span>
              <h3>
                {currentPoem.symbolism ? '7' : '6'}. Poetic Devices (काव्यात्मक विशेषताएँ)
              </h3>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Exam &amp; Appreciation Notes
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600">
                  <th className="py-2.5 px-3 font-black text-indigo-700 w-36">
                    Poetic Device
                  </th>
                  <th className="py-2.5 px-3 font-black text-slate-800 w-56">
                    Example from Poem
                  </th>
                  <th className="py-2.5 px-3 font-black text-slate-600">
                    Explanation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentPoem.poeticDevices.map((d, dIdx) => (
                  <tr key={dIdx} className="hover:bg-slate-50/60 transition-all">
                    <td className="py-2.5 px-3 font-bold text-[#5555d9] align-top">
                      {d.device}
                    </td>
                    <td className="py-2.5 px-3 font-serif italic text-slate-800 align-top">
                      {d.example}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 leading-relaxed align-top">
                      {d.explanation}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ── FOOTER NAVIGATION & COMPLETION ── */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                <Check className="h-3 w-3" /> Topic Studied: {currentPoem.title}
              </span>
              <span className="text-xs text-slate-500">Module 2 · Rhythm Rain Land</span>
            </div>
            <h4 className="mt-1 text-base font-bold text-[#202438]">
              Finished studying {currentPoem.title}?
            </h4>
            <p className="text-xs text-slate-500">
              You can switch to another poem via the top dropdown or click Save &amp; Exit to record your study progress.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onSaveAndExit && (
              <button
                type="button"
                onClick={onSaveAndExit}
                className="flex items-center gap-1.5 rounded-xl border border-[#e7e9ef] bg-white px-4 py-2.5 text-xs font-bold text-[#202438] hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                title="Mark Poems completed and return to dashboard"
              >
                <CheckCircle2 className="h-4 w-4 text-[#5555d9]" />
                <span>Save &amp; Exit</span>
              </button>
            )}

            {onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                className="flex items-center gap-2 rounded-xl bg-[#5555d9] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#4343c4] shadow-xs transition-all cursor-pointer"
                title="Save progress and advance to next lesson (Rhymes)"
              >
                <span>Next Lesson (Rhymes)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <LessonSaveExitFooter
          lessonTitle={`Poems: ${currentPoem.title}`}
          onSaveAndExit={onSaveAndExit || onBackToDashboard}
          onNextLesson={onNextLesson}
          nextLessonTitle="Rhymes & Muscle Agility"
        />
      </div>
    </div>
  );
}
