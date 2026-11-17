/**
 * shoppingTravelData.ts
 * Curriculum data for:
 * Level A2 Elementary -> Shopping and Travel
 */

export interface ShoppingTravelVocabWord {
  english: string;
  hindi: string;
  category: 'shopping' | 'travel';
}

export interface BilingualSentence {
  english: string;
  hindi: string;
  situation?: string;
}

export interface ConversationTurn {
  id: string;
  speaker: string;
  speakerRole: 'shopkeeper' | 'customer' | 'clerk' | 'passenger';
  speakerHindi: string;
  avatarUrl: string;
  englishText: string;
  hindiText: string;
}

export interface TransportCard {
  id: string;
  nameEn: string;
  nameHi: string;
  sentenceEn: string;
  sentenceHi: string;
  imageUrl: string;
  alt: string;
}

export interface ComparisonItem {
  shopping: {
    en: string;
    hi?: string;
  };
  travel: {
    en: string;
    hi?: string;
  };
}

export interface ShoppingTravelMCQQuestion {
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

export interface SpeakingActivityPrompt {
  id: string;
  title: string;
  roleA: string;
  roleB: string;
  situation: string;
  timeLimitSec: number;
  samplePhrasesA: string[];
  samplePhrasesB: string[];
}

export const SHOPPING_TRAVEL_DATA = {
  header: {
    level: '03_Level_A2_Elementary',
    unitName: 'Shopping_And_Travel',
    displayName: 'Shopping and Travel',
    badge: 'A2 Elementary • Practical Everyday English',
  },

  learningObjectives:
    'By the end of this lesson, students will master essential shopping transactions, price inquiries, discounts, and payment vocabulary, navigate travel scenarios (train, bus, airport, and hotel), distinguish shopping vs travel linguistic structures, and engage in authentic role-play dialogues.',

  video: {
    id: 'st_video_lesson',
    title: 'Shopping & Travel Video Masterclass',
    filename: 'Shopping and Travel final.mp4',
    description:
      'Watch the comprehensive video masterclass covering authentic market negotiations, airport and railway interactions, and practical travel phrases in English.',
    primarySrc: '/videos/Shopping and Travel final.mp4',
    secondarySrc: '/videos/shopping_and_travel_final.mp4',
    fallbackSrc: '/data/video/Shopping and Travel final.mp4',
  },

  part1Shopping: {
    title: 'Part 1: Shopping (खरीदारी करना)',
    definition: {
      title: '1. What is Shopping? (खरीदारी क्या होती है?)',
      english:
        'Shopping means buying things that we need or want, such as clothes, shoes, groceries, food, mobile phones and other items.',
      hindi:
        'Shopping का मतलब है अपनी जरूरत या पसंद की चीजें खरीदना, जैसे कपड़े, जूते, राशन, खाना, मोबाइल और अन्य सामान।',
      examples: [
        { english: 'I am going shopping.', hindi: 'मैं खरीदारी करने जा रहा हूँ।' },
        { english: 'My mother is buying vegetables.', hindi: 'मेरी माँ सब्जियाँ खरीद रही हैं।' },
        { english: 'We need to buy some clothes.', hindi: 'हमें कुछ कपड़े खरीदने हैं।' },
      ],
    },

    vocabulary: [
      { english: 'Shop', hindi: 'दुकान', category: 'shopping' },
      { english: 'Shopping Mall', hindi: 'शॉपिंग मॉल', category: 'shopping' },
      { english: 'Shopkeeper', hindi: 'दुकानदार', category: 'shopping' },
      { english: 'Customer', hindi: 'ग्राहक', category: 'shopping' },
      { english: 'Price', hindi: 'कीमत', category: 'shopping' },
      { english: 'Cost', hindi: 'दाम / लागत', category: 'shopping' },
      { english: 'Discount', hindi: 'छूट', category: 'shopping' },
      { english: 'Bill', hindi: 'बिल', category: 'shopping' },
      { english: 'Cash', hindi: 'नकद पैसा', category: 'shopping' },
      { english: 'Change', hindi: 'खुले पैसे / बाकी पैसे', category: 'shopping' },
      { english: 'Expensive', hindi: 'महँगा', category: 'shopping' },
      { english: 'Cheap', hindi: 'सस्ता', category: 'shopping' },
      { english: 'Affordable', hindi: 'किफायती', category: 'shopping' },
      { english: 'Quality', hindi: 'गुणवत्ता', category: 'shopping' },
      { english: 'Size', hindi: 'नाप / आकार', category: 'shopping' },
      { english: 'Colour', hindi: 'रंग', category: 'shopping' },
      { english: 'Offer', hindi: 'विशेष छूट / ऑफर', category: 'shopping' },
      { english: 'Receipt', hindi: 'रसीद', category: 'shopping' },
      { english: 'Purchase', hindi: 'खरीदना', category: 'shopping' },
      { english: 'Payment', hindi: 'भुगतान', category: 'shopping' },
      { english: 'Return', hindi: 'वापस करना', category: 'shopping' },
      { english: 'Exchange', hindi: 'बदलना', category: 'shopping' },
      { english: 'Bargain', hindi: 'मोलभाव करना', category: 'shopping' },
      { english: 'Available', hindi: 'उपलब्ध', category: 'shopping' },
      { english: 'Out of stock', hindi: 'सामान उपलब्ध नहीं है', category: 'shopping' },
    ] as ShoppingTravelVocabWord[],

    usefulSentences: {
      askingForSomething: [
        { english: 'I want to buy a shirt.', hindi: 'मैं एक शर्ट खरीदना चाहता हूँ।' },
        { english: 'I am looking for shoes.', hindi: 'मैं जूते ढूँढ रहा हूँ।' },
        { english: 'Do you have this in black?', hindi: 'क्या यह काले रंग में उपलब्ध है?' },
        { english: 'Do you have a larger size?', hindi: 'क्या आपके पास बड़ा साइज़ है?' },
        { english: 'Can I see that bag?', hindi: 'क्या मैं वह बैग देख सकता हूँ?' },
        { english: 'Please show me another one.', hindi: 'कृपया मुझे दूसरा दिखाइए।' },
        { english: 'I need a pair of jeans.', hindi: 'मुझे एक जींस चाहिए।' },
        { english: 'Where can I find groceries?', hindi: 'मुझे राशन कहाँ मिलेगा?' },
      ] as BilingualSentence[],

      askingAboutPrice: [
        { english: 'How much is this?', hindi: 'यह कितने का है?' },
        { english: 'What is the price of this shirt?', hindi: 'इस शर्ट की कीमत क्या है?' },
        { english: 'Is there any discount?', hindi: 'क्या कोई छूट है?' },
        { english: 'Can you reduce the price?', hindi: 'क्या आप कीमत कम कर सकते हैं?' },
        { english: 'This is too expensive.', hindi: 'यह बहुत महँगा है।' },
        { english: 'Can you give me a better price?', hindi: 'क्या आप मुझे थोड़ा अच्छा दाम दे सकते हैं?' },
        { english: 'Is this the final price?', hindi: 'क्या यह अंतिम कीमत है?' },
        { english: 'Do you have any special offers?', hindi: 'क्या आपके पास कोई विशेष ऑफर है?' },
      ] as BilingualSentence[],

      duringPayment: [
        { english: 'I will pay by cash.', hindi: 'मैं नकद भुगतान करूँगा।' },
        { english: 'Can I pay by card?', hindi: 'क्या मैं कार्ड से भुगतान कर सकता हूँ?' },
        { english: 'Do you accept UPI?', hindi: 'क्या आप UPI स्वीकार करते हैं?' },
        { english: 'Please give me the bill.', hindi: 'कृपया मुझे बिल दीजिए।' },
        { english: 'Please pack this item.', hindi: 'कृपया इस सामान को पैक कर दीजिए।' },
        { english: 'Keep the change.', hindi: 'बाकी पैसे रख लीजिए।' },
        { english: 'Here is your payment.', hindi: 'यह लीजिए आपका भुगतान।' },
        { english: 'Thank you for your help.', hindi: 'आपकी मदद के लिए धन्यवाद।' },
      ] as BilingualSentence[],

      returningOrExchanging: [
        { english: 'I want to return this item.', hindi: 'मैं यह सामान वापस करना चाहता हूँ।' },
        { english: 'I want to exchange this shirt.', hindi: 'मैं यह शर्ट बदलना चाहता हूँ।' },
        { english: 'This size is too small.', hindi: 'यह साइज़ बहुत छोटा है।' },
        { english: 'This product is damaged.', hindi: 'यह सामान खराब है।' },
        { english: 'Can I get a refund?', hindi: 'क्या मुझे पैसे वापस मिल सकते हैं?' },
        { english: 'Do you have a replacement?', hindi: 'क्या आपके पास दूसरा सामान है?' },
      ] as BilingualSentence[],
    },

    conversation: {
      title: '4. Shopping Conversation (दुकान पर बातचीत)',
      situation: 'A customer wants to buy a shirt at a clothing store.',
      turns: [
        {
          id: 'sc_1',
          speaker: 'Shopkeeper',
          speakerRole: 'shopkeeper',
          speakerHindi: 'दुकानदार',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/B1dCab7YBmzPzFN-PQTuzur6U0pqLhEfWlFJbJgR53xmyIUU7P7m6qnYP-LlSrGjAucF6fjxUS-7kJDFAaTFSp9qXArdEbxWpUCOQJjD9kZ4gM1gE10WSlldzUdF6PQjXvP_hHO6Qg5KNiFqPkbyQqiXKSK8Uf_lUpSNT5iAL0U?purpose=inline',
          englishText: 'Good morning! How can I help you?',
          hindiText: 'सुप्रभात! मैं आपकी क्या मदद कर सकता हूँ?',
        },
        {
          id: 'sc_2',
          speaker: 'Customer',
          speakerRole: 'customer',
          speakerHindi: 'ग्राहक',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/hcdSu3KrkwqeyMGhF6PcF-XN57vU3CnsgzG75Uzya6A0OcS5PU0md95MVeslsxlc9q4iu2TJmHBGk7014_l-RxSC1JRdfTwTaGA8I2oksEp_9d49o7A8dMrEi3XPZ0Ib4x1nBAduY1OyxR88Ctcs2yzvGkbF2oUreT7i8SafXjwayywraDh92kaQusOKItd_?purpose=inline',
          englishText: 'I want to buy a shirt.',
          hindiText: 'मैं एक शर्ट खरीदना चाहता हूँ।',
        },
        {
          id: 'sc_3',
          speaker: 'Shopkeeper',
          speakerRole: 'shopkeeper',
          speakerHindi: 'दुकानदार',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/B1dCab7YBmzPzFN-PQTuzur6U0pqLhEfWlFJbJgR53xmyIUU7P7m6qnYP-LlSrGjAucF6fjxUS-7kJDFAaTFSp9qXArdEbxWpUCOQJjD9kZ4gM1gE10WSlldzUdF6PQjXvP_hHO6Qg5KNiFqPkbyQqiXKSK8Uf_lUpSNT5iAL0U?purpose=inline',
          englishText: 'What colour do you prefer?',
          hindiText: 'आपको कौन-सा रंग पसंद है?',
        },
        {
          id: 'sc_4',
          speaker: 'Customer',
          speakerRole: 'customer',
          speakerHindi: 'ग्राहक',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/hcdSu3KrkwqeyMGhF6PcF-XN57vU3CnsgzG75Uzya6A0OcS5PU0md95MVeslsxlc9q4iu2TJmHBGk7014_l-RxSC1JRdfTwTaGA8I2oksEp_9d49o7A8dMrEi3XPZ0Ib4x1nBAduY1OyxR88Ctcs2yzvGkbF2oUreT7i8SafXjwayywraDh92kaQusOKItd_?purpose=inline',
          englishText: 'I prefer blue. Do you have a medium size?',
          hindiText: 'मुझे नीला रंग पसंद है। क्या आपके पास मीडियम साइज़ है?',
        },
        {
          id: 'sc_5',
          speaker: 'Shopkeeper',
          speakerRole: 'shopkeeper',
          speakerHindi: 'दुकानदार',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/B1dCab7YBmzPzFN-PQTuzur6U0pqLhEfWlFJbJgR53xmyIUU7P7m6qnYP-LlSrGjAucF6fjxUS-7kJDFAaTFSp9qXArdEbxWpUCOQJjD9kZ4gM1gE10WSlldzUdF6PQjXvP_hHO6Qg5KNiFqPkbyQqiXKSK8Uf_lUpSNT5iAL0U?purpose=inline',
          englishText: 'Yes, here it is. It costs ₹800.',
          hindiText: 'जी हाँ, यह लीजिए। इसकी कीमत ₹800 है।',
        },
        {
          id: 'sc_6',
          speaker: 'Customer',
          speakerRole: 'customer',
          speakerHindi: 'ग्राहक',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/hcdSu3KrkwqeyMGhF6PcF-XN57vU3CnsgzG75Uzya6A0OcS5PU0md95MVeslsxlc9q4iu2TJmHBGk7014_l-RxSC1JRdfTwTaGA8I2oksEp_9d49o7A8dMrEi3XPZ0Ib4x1nBAduY1OyxR88Ctcs2yzvGkbF2oUreT7i8SafXjwayywraDh92kaQusOKItd_?purpose=inline',
          englishText: 'Can you give me a discount?',
          hindiText: 'क्या आप मुझे कुछ छूट दे सकते हैं?',
        },
        {
          id: 'sc_7',
          speaker: 'Shopkeeper',
          speakerRole: 'shopkeeper',
          speakerHindi: 'दुकानदार',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/B1dCab7YBmzPzFN-PQTuzur6U0pqLhEfWlFJbJgR53xmyIUU7P7m6qnYP-LlSrGjAucF6fjxUS-7kJDFAaTFSp9qXArdEbxWpUCOQJjD9kZ4gM1gE10WSlldzUdF6PQjXvP_hHO6Qg5KNiFqPkbyQqiXKSK8Uf_lUpSNT5iAL0U?purpose=inline',
          englishText: 'Sure! I can give you a 10% discount.',
          hindiText: 'ज़रूर! मैं आपको 10% की छूट दे सकता हूँ।',
        },
        {
          id: 'sc_8',
          speaker: 'Customer',
          speakerRole: 'customer',
          speakerHindi: 'ग्राहक',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/hcdSu3KrkwqeyMGhF6PcF-XN57vU3CnsgzG75Uzya6A0OcS5PU0md95MVeslsxlc9q4iu2TJmHBGk7014_l-RxSC1JRdfTwTaGA8I2oksEp_9d49o7A8dMrEi3XPZ0Ib4x1nBAduY1OyxR88Ctcs2yzvGkbF2oUreT7i8SafXjwayywraDh92kaQusOKItd_?purpose=inline',
          englishText: 'Great! I will take it.',
          hindiText: 'बढ़िया! मैं इसे खरीदूँगा।',
        },
      ] as ConversationTurn[],
    },

    dailySituations: {
      grocery: [
        { english: 'I need one kilogram of rice.', hindi: 'मुझे एक किलो चावल चाहिए।' },
        { english: 'Give me half a kilogram of sugar.', hindi: 'मुझे आधा किलो चीनी दीजिए।' },
        { english: 'Are these vegetables fresh?', hindi: 'क्या ये सब्जियाँ ताज़ी हैं?' },
        { english: 'How much do these apples cost?', hindi: 'इन सेबों की कीमत कितनी है?' },
        { english: 'Please give me a paper bag.', hindi: 'कृपया मुझे एक कागज़ का बैग दीजिए।' },
      ] as BilingualSentence[],

      shoes: [
        { english: 'I need sports shoes.', hindi: 'मुझे स्पोर्ट्स शूज़ चाहिए।' },
        { english: 'Can I try these shoes?', hindi: 'क्या मैं ये जूते पहनकर देख सकता हूँ?' },
        { english: 'These shoes are comfortable.', hindi: 'ये जूते आरामदायक हैं।' },
        { english: 'Do you have size 9?', hindi: 'क्या आपके पास साइज़ 9 है?' },
        { english: 'I like this pair.', hindi: 'मुझे यह जोड़ी पसंद है।' },
      ] as BilingualSentence[],

      mall: [
        { english: 'Where is the food court?', hindi: 'फूड कोर्ट कहाँ है?' },
        { english: 'Where is the billing counter?', hindi: 'बिलिंग काउंटर कहाँ है?' },
        { english: 'Is there a lift here?', hindi: 'क्या यहाँ लिफ्ट है?' },
        { english: "Where is the men's clothing section?", hindi: 'पुरुषों के कपड़ों का सेक्शन कहाँ है?' },
        { english: 'Is there a sale going on?', hindi: 'क्या यहाँ सेल चल रही है?' },
      ] as BilingualSentence[],
    },
  },

  part2Travel: {
    title: 'Part 2: Travel (यात्रा करना)',
    definition: {
      title: '1. What is Travel? (यात्रा क्या होती है?)',
      english:
        'Travel means going from one place to another for work, education, holidays, business or personal reasons.',
      hindi:
        'Travel का मतलब है काम, पढ़ाई, छुट्टियों, व्यापार या निजी कारणों से एक जगह से दूसरी जगह जाना।',
      examples: [
        { english: 'I love travelling.', hindi: 'मुझे यात्रा करना पसंद है।' },
        { english: 'We are travelling to Delhi.', hindi: 'हम दिल्ली जा रहे हैं।' },
        { english: 'She travels by train.', hindi: 'वह ट्रेन से यात्रा करती है।' },
        { english: 'They went to Jaipur last week.', hindi: 'वे पिछले सप्ताह जयपुर गए थे।' },
      ],
    },

    typesOfTransport: [
      {
        id: 'trans_train',
        nameEn: 'Train',
        nameHi: 'रेलगाड़ी',
        sentenceEn: 'I travel by train.',
        sentenceHi: 'मैं ट्रेन से यात्रा करता हूँ।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/CmfgBqysRbPlQPNRqLLqDdyyaow3g4zhikDvo6y2o7EgxUODZMKsCu6g_PIOohG1RQXBjUQVahzBlMqFluDjzkkAMAbDiNkBG4M899naUNGZmlhtdHbl6TxAyerKoT7EcUWS8zF3cqbb7wc9RZsn1POZS_iWGAVLh2chBJaG1BA?purpose=inline',
        alt: 'Indian passenger train at platform',
      },
      {
        id: 'trans_bus',
        nameEn: 'Bus',
        nameHi: 'बस',
        sentenceEn: 'I go by bus.',
        sentenceHi: 'मैं बस से जाता हूँ।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/ILjk6mlHOm0LzjCB0JdO82_x4zdWtolTMAnOARKf5iFqP7XViIFA7tXbdMx6PHMV1DjAvWP7dzWYLCSSSPvDpeEU9ZA2NAoyHhnk3-EmY8YinlanrMyjtAy2pwNPoGH0au5i23iKHxyK6BJeGFWoGlpjx9NklwLOhrfRiSFGxnU?purpose=inline',
        alt: 'Modern intercity AC passenger bus',
      },
      {
        id: 'trans_airplane',
        nameEn: 'Airplane',
        nameHi: 'हवाई जहाज',
        sentenceEn: 'I travel by airplane.',
        sentenceHi: 'मैं हवाई जहाज से यात्रा करता हूँ।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/Xq3bGUaVxUFQqHDQ4K3mx2buGMKRDXmrv8HOZN3SpFNb_c4MJpEajfGUuveJnNrt53fJDEW_An-9_G2cpta82ya88IJbVijimJQe_Y5B5zxSt47EP4_yB4VxqRkJbyu2RGt5cQZCF2reIc-my6P5lyOu00fhj7YxKgTSnUvytK7e-fm2g6hRg_5Uhk07exaP?purpose=inline',
        alt: 'Passenger jet airplane flying high above clouds',
      },
      {
        id: 'trans_taxi',
        nameEn: 'Taxi',
        nameHi: 'टैक्सी',
        sentenceEn: 'I booked a taxi.',
        sentenceHi: 'मैंने टैक्सी बुक की।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/DGipG4okAMNxvAgKPsgdnf3EVmnFZcrTclPjneuoeEW8mjv5s5rQFg3HVJxskdHU0dG4o6u1kU5o4KUKY72cN0pMzRdvg8SfePqifQXviNhizFwdP645wpjhlrWA2FupII6c7i5z1qocY_rsf8Q5xKxOcS9nIx6HhDVbi_zjY-g?purpose=inline',
        alt: 'City cab taxi ready for booking',
      },
      {
        id: 'trans_motorcycle',
        nameEn: 'Motorcycle',
        nameHi: 'मोटरसाइकिल',
        sentenceEn: 'He rides a motorcycle.',
        sentenceHi: 'वह मोटरसाइकिल चलाता है।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/3PDpsksEPPs9WDaBe-1KnSY0Gzxr-jH2cbMmX3SSNMxCu0I3kV87RBF80MGeaFQnhOgcvgZJzTW0bck89oe_p774Zubt-4zU9ndb04jp2IuAGsJHEf9IiAJ8DGkO0g6tzag8-JvusqnOiYaZQMTXgRhWgy_N-ODyH4_cmIqIRLE?purpose=inline',
        alt: 'Commuter motorcycle navigating Indian roads',
      },
      {
        id: 'trans_metro',
        nameEn: 'Metro',
        nameHi: 'मेट्रो',
        sentenceEn: 'I take the metro.',
        sentenceHi: 'मैं मेट्रो से जाता हूँ।',
        imageUrl:
          'https://images.openai.com/static-rsc-4/vv-sI0z0WovWwK4u0W-n8x8zfwWqEzoGnTIKp7bhfl7q1lzGH6tBETihlnRjEp_r1KVYiwoEnFO3oVjlE2DZNuUVwqPE-tcE1aFUFbjUyZ9kTb8KvxtrmMPNuaBab_FvRDA_nj3LrmM4s2RNv7PPwOwYgeqDxF6Xo3Qf-54vFZA?purpose=inline',
        alt: 'Modern rapid metro train transit system',
      },
    ] as TransportCard[],

    vocabulary: [
      { english: 'Journey', hindi: 'सफर', category: 'travel' },
      { english: 'Travel', hindi: 'यात्रा करना', category: 'travel' },
      { english: 'Trip', hindi: 'छोटी यात्रा / भ्रमण', category: 'travel' },
      { english: 'Destination', hindi: 'गंतव्य', category: 'travel' },
      { english: 'Passenger', hindi: 'यात्री', category: 'travel' },
      { english: 'Tourist', hindi: 'पर्यटक', category: 'travel' },
      { english: 'Ticket', hindi: 'टिकट', category: 'travel' },
      { english: 'Reservation', hindi: 'आरक्षण', category: 'travel' },
      { english: 'Booking', hindi: 'बुकिंग', category: 'travel' },
      { english: 'Platform', hindi: 'प्लेटफॉर्म', category: 'travel' },
      { english: 'Railway Station', hindi: 'रेलवे स्टेशन', category: 'travel' },
      { english: 'Airport', hindi: 'हवाई अड्डा', category: 'travel' },
      { english: 'Bus Stop', hindi: 'बस स्टॉप', category: 'travel' },
      { english: 'Departure', hindi: 'प्रस्थान', category: 'travel' },
      { english: 'Arrival', hindi: 'आगमन', category: 'travel' },
      { english: 'Luggage', hindi: 'सामान', category: 'travel' },
      { english: 'Baggage', hindi: 'यात्रा का सामान', category: 'travel' },
      { english: 'Suitcase', hindi: 'सूटकेस', category: 'travel' },
      { english: 'Passport', hindi: 'पासपोर्ट', category: 'travel' },
      { english: 'Boarding Pass', hindi: 'बोर्डिंग पास', category: 'travel' },
      { english: 'Seat', hindi: 'सीट', category: 'travel' },
      { english: 'Delay', hindi: 'देरी', category: 'travel' },
      { english: 'Cancel', hindi: 'रद्द करना', category: 'travel' },
      { english: 'Route', hindi: 'रास्ता / मार्ग', category: 'travel' },
      { english: 'Map', hindi: 'नक्शा', category: 'travel' },
      { english: 'Fare', hindi: 'किराया', category: 'travel' },
      { english: 'Accommodation', hindi: 'रहने की व्यवस्था', category: 'travel' },
      { english: 'Hotel', hindi: 'होटल', category: 'travel' },
      { english: 'Sightseeing', hindi: 'दर्शनीय स्थलों की यात्रा', category: 'travel' },
      { english: 'Guide', hindi: 'मार्गदर्शक', category: 'travel' },
      { english: 'Direction', hindi: 'दिशा', category: 'travel' },
    ] as ShoppingTravelVocabWord[],

    usefulSentences: {
      directions: [
        { english: 'Where is the railway station?', hindi: 'रेलवे स्टेशन कहाँ है?' },
        { english: 'How can I reach the airport?', hindi: 'मैं हवाई अड्डे तक कैसे पहुँच सकता हूँ?' },
        { english: 'Is this the right way?', hindi: 'क्या यह सही रास्ता है?' },
        { english: 'How far is the bus stop?', hindi: 'बस स्टॉप कितनी दूर है?' },
        { english: 'Can you show me the way?', hindi: 'क्या आप मुझे रास्ता बता सकते हैं?' },
        { english: 'Turn left.', hindi: 'बाएँ मुड़ें।' },
        { english: 'Turn right.', hindi: 'दाएँ मुड़ें।' },
        { english: 'Go straight.', hindi: 'सीधे जाएँ।' },
        { english: 'Take the first left.', hindi: 'पहले बाएँ मुड़ें।' },
        { english: 'It is near the market.', hindi: 'यह बाजार के पास है।' },
        { english: 'It is opposite the hospital.', hindi: 'यह अस्पताल के सामने है।' },
        { english: 'It is next to the bank.', hindi: 'यह बैंक के बगल में है।' },
      ] as BilingualSentence[],

      railway: [
        { english: 'I want a ticket to Delhi.', hindi: 'मुझे दिल्ली का टिकट चाहिए।' },
        { english: 'Which platform does the train leave from?', hindi: 'ट्रेन किस प्लेटफॉर्म से जाएगी?' },
        { english: 'What time does the train arrive?', hindi: 'ट्रेन कितने बजे आएगी?' },
        { english: 'Is the train on time?', hindi: 'क्या ट्रेन समय पर है?' },
        { english: 'Is there any delay?', hindi: 'क्या कोई देरी है?' },
        { english: 'Where is the reservation counter?', hindi: 'आरक्षण काउंटर कहाँ है?' },
        { english: 'Is this seat available?', hindi: 'क्या यह सीट खाली है?' },
        { english: 'I have booked my ticket online.', hindi: 'मैंने अपना टिकट ऑनलाइन बुक किया है।' },
      ] as BilingualSentence[],

      airport: [
        { english: 'Where is the check-in counter?', hindi: 'चेक-इन काउंटर कहाँ है?' },
        { english: 'Here is my passport.', hindi: 'यह मेरा पासपोर्ट है।' },
        { english: 'Where is the boarding gate?', hindi: 'बोर्डिंग गेट कहाँ है?' },
        { english: 'What time is my flight?', hindi: 'मेरी फ्लाइट कितने बजे है?' },
        { english: 'Is my flight delayed?', hindi: 'क्या मेरी फ्लाइट में देरी है?' },
        { english: 'Where can I collect my luggage?', hindi: 'मैं अपना सामान कहाँ से ले सकता हूँ?' },
        { english: 'Can I have a window seat?', hindi: 'क्या मुझे खिड़की वाली सीट मिल सकती है?' },
        { english: 'This is my boarding pass.', hindi: 'यह मेरा बोर्डिंग पास है।' },
      ] as BilingualSentence[],

      hotel: [
        { english: 'I need a room for two people.', hindi: 'मुझे दो लोगों के लिए एक कमरा चाहिए।' },
        { english: 'Do you have any available rooms?', hindi: 'क्या आपके पास कोई कमरा खाली है?' },
        { english: 'What is the room rent?', hindi: 'कमरे का किराया कितना है?' },
        { english: 'I have a reservation.', hindi: 'मेरा आरक्षण है।' },
        { english: 'I want to check in.', hindi: 'मैं चेक-इन करना चाहता हूँ।' },
        { english: 'What time is check-out?', hindi: 'चेक-आउट का समय क्या है?' },
        { english: 'Is breakfast included?', hindi: 'क्या नाश्ता शामिल है?' },
        { english: 'Can I get an extra towel?', hindi: 'क्या मुझे एक अतिरिक्त तौलिया मिल सकता है?' },
      ] as BilingualSentence[],
    },

    conversation: {
      title: '5. Travel Conversation (यात्रा के दौरान बातचीत)',
      situation: 'A passenger wants to book a train ticket to Delhi.',
      turns: [
        {
          id: 'tc_1',
          speaker: 'Ticket Clerk',
          speakerRole: 'clerk',
          speakerHindi: 'टिकट कर्मचारी',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/uZFiJjD9b1LaBPBoJDdSpWW3qCW50ClreLqUBDb62fAmXfSlyMgMhJpX6atKPVz7E3Vjl_nhfeMPH7ckeF3YBxUfUSogCZlHBPQmM0ebImdfrYX8EpTl6Z9WdRgfhqMA0YJqF11FWT8yh4wZkz9qzRjW8pp4GWKu8LyD9EO81Xg?purpose=inline',
          englishText: 'Good morning! Where do you want to go?',
          hindiText: 'सुप्रभात! आप कहाँ जाना चाहते हैं?',
        },
        {
          id: 'tc_2',
          speaker: 'Passenger',
          speakerRole: 'passenger',
          speakerHindi: 'यात्री',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/ZmNwVZg-Vtgi5Suea2FO4wUULafddOcUlmeEwrolpmdXIFKiZ6Au3kCdBpKFc-_-HEDo1EynFQ9oclHIvovKlLxn9UbzPiS5gGjtjgheEfPIQAUri6USNVh4ZmZecZ2Mh8KmI5OtZVxvVCkAycpRXsf41oLPrJylx0i-5g7yPf4?purpose=inline',
          englishText: 'I want to go to Delhi.',
          hindiText: 'मैं दिल्ली जाना चाहता हूँ।',
        },
        {
          id: 'tc_3',
          speaker: 'Ticket Clerk',
          speakerRole: 'clerk',
          speakerHindi: 'टिकट कर्मचारी',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/uZFiJjD9b1LaBPBoJDdSpWW3qCW50ClreLqUBDb62fAmXfSlyMgMhJpX6atKPVz7E3Vjl_nhfeMPH7ckeF3YBxUfUSogCZlHBPQmM0ebImdfrYX8EpTl6Z9WdRgfhqMA0YJqF11FWT8yh4wZkz9qzRjW8pp4GWKu8LyD9EO81Xg?purpose=inline',
          englishText: 'When do you want to travel?',
          hindiText: 'आप कब यात्रा करना चाहते हैं?',
        },
        {
          id: 'tc_4',
          speaker: 'Passenger',
          speakerRole: 'passenger',
          speakerHindi: 'यात्री',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/ZmNwVZg-Vtgi5Suea2FO4wUULafddOcUlmeEwrolpmdXIFKiZ6Au3kCdBpKFc-_-HEDo1EynFQ9oclHIvovKlLxn9UbzPiS5gGjtjgheEfPIQAUri6USNVh4ZmZecZ2Mh8KmI5OtZVxvVCkAycpRXsf41oLPrJylx0i-5g7yPf4?purpose=inline',
          englishText: 'I want to travel tomorrow morning.',
          hindiText: 'मैं कल सुबह यात्रा करना चाहता हूँ।',
        },
        {
          id: 'tc_5',
          speaker: 'Ticket Clerk',
          speakerRole: 'clerk',
          speakerHindi: 'टिकट कर्मचारी',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/uZFiJjD9b1LaBPBoJDdSpWW3qCW50ClreLqUBDb62fAmXfSlyMgMhJpX6atKPVz7E3Vjl_nhfeMPH7ckeF3YBxUfUSogCZlHBPQmM0ebImdfrYX8EpTl6Z9WdRgfhqMA0YJqF11FWT8yh4wZkz9qzRjW8pp4GWKu8LyD9EO81Xg?purpose=inline',
          englishText: 'Do you want a sleeper or an AC ticket?',
          hindiText: 'क्या आपको स्लीपर या एसी टिकट चाहिए?',
        },
        {
          id: 'tc_6',
          speaker: 'Passenger',
          speakerRole: 'passenger',
          speakerHindi: 'यात्री',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/ZmNwVZg-Vtgi5Suea2FO4wUULafddOcUlmeEwrolpmdXIFKiZ6Au3kCdBpKFc-_-HEDo1EynFQ9oclHIvovKlLxn9UbzPiS5gGjtjgheEfPIQAUri6USNVh4ZmZecZ2Mh8KmI5OtZVxvVCkAycpRXsf41oLPrJylx0i-5g7yPf4?purpose=inline',
          englishText: 'I would like an AC ticket, please.',
          hindiText: 'मुझे एसी टिकट चाहिए।',
        },
        {
          id: 'tc_7',
          speaker: 'Ticket Clerk',
          speakerRole: 'clerk',
          speakerHindi: 'टिकट कर्मचारी',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/uZFiJjD9b1LaBPBoJDdSpWW3qCW50ClreLqUBDb62fAmXfSlyMgMhJpX6atKPVz7E3Vjl_nhfeMPH7ckeF3YBxUfUSogCZlHBPQmM0ebImdfrYX8EpTl6Z9WdRgfhqMA0YJqF11FWT8yh4wZkz9qzRjW8pp4GWKu8LyD9EO81Xg?purpose=inline',
          englishText: 'Certainly. Here is your ticket.',
          hindiText: 'बिल्कुल। यह लीजिए आपका टिकट।',
        },
        {
          id: 'tc_8',
          speaker: 'Passenger',
          speakerRole: 'passenger',
          speakerHindi: 'यात्री',
          avatarUrl:
            'https://images.openai.com/static-rsc-4/ZmNwVZg-Vtgi5Suea2FO4wUULafddOcUlmeEwrolpmdXIFKiZ6Au3kCdBpKFc-_-HEDo1EynFQ9oclHIvovKlLxn9UbzPiS5gGjtjgheEfPIQAUri6USNVh4ZmZecZ2Mh8KmI5OtZVxvVCkAycpRXsf41oLPrJylx0i-5g7yPf4?purpose=inline',
          englishText: 'Thank you very much.',
          hindiText: 'आपका बहुत-बहुत धन्यवाद।',
        },
      ] as ConversationTurn[],
    },

    dailySituations: {
      bus: [
        { english: 'Where can I get a bus ticket?', hindi: 'मुझे बस का टिकट कहाँ मिलेगा?' },
        { english: 'Does this bus go to Dehradun?', hindi: 'क्या यह बस देहरादून जाती है?' },
        { english: 'How much is the bus fare?', hindi: 'बस का किराया कितना है?' },
        { english: 'When will the bus arrive?', hindi: 'बस कब आएगी?' },
        { english: 'Please tell me when we reach the stop.', hindi: 'जब हम स्टॉप पर पहुँचें तो कृपया मुझे बता दीजिए।' },
      ] as BilingualSentence[],

      whileTravelling: [
        { english: 'Please stop the car here.', hindi: 'कृपया गाड़ी यहाँ रोक दीजिए।' },
        { english: 'I feel tired.', hindi: 'मैं थका हुआ महसूस कर रहा हूँ।' },
        { english: 'I need some water.', hindi: 'मुझे थोड़ा पानी चाहिए।' },
        { english: 'How long will it take to reach there?', hindi: 'वहाँ पहुँचने में कितना समय लगेगा?' },
        { english: 'Can we take a short break?', hindi: 'क्या हम थोड़ा ब्रेक ले सकते हैं?' },
        { english: 'The road is very crowded.', hindi: 'सड़क पर बहुत भीड़ है।' },
        { english: 'I enjoyed the journey.', hindi: 'मुझे सफर का आनंद आया।' },
      ] as BilingualSentence[],

      holiday: [
        { english: 'This place is amazing.', hindi: 'यह जगह अद्भुत है।' },
        { english: 'I want to visit the museum.', hindi: 'मैं संग्रहालय देखना चाहता हूँ।' },
        { english: "Let's take some photographs.", hindi: 'चलो कुछ तस्वीरें लेते हैं।' },
        { english: 'The weather is pleasant.', hindi: 'मौसम सुहावना है।' },
        { english: 'I want to explore the city.', hindi: 'मैं शहर घूमना चाहता हूँ।' },
        { english: 'This is my first visit here.', hindi: 'यह मेरी यहाँ पहली यात्रा है।' },
      ] as BilingualSentence[],
    },
  },

  part3Difference: {
    title: 'Part 3: Important Difference – Shopping vs Travel',
    subtitle: 'Notice how question patterns change between commercial buying and transit booking:',
    comparisons: [
      {
        shopping: { en: 'How much is this?' },
        travel: { en: 'How much is the ticket?' },
      },
      {
        shopping: { en: 'Can I see this?' },
        travel: { en: 'Can you show me the way?' },
      },
      {
        shopping: { en: 'Is there any discount?' },
        travel: { en: 'Is there any delay?' },
      },
      {
        shopping: { en: 'I want to buy this.' },
        travel: { en: 'I want to book a ticket.' },
      },
      {
        shopping: { en: 'Please give me the bill.' },
        travel: { en: 'Please give me my ticket.' },
      },
      {
        shopping: { en: 'Where is the billing counter?' },
        travel: { en: 'Where is the boarding gate?' },
      },
    ] as ComparisonItem[],
  },

  part4Quiz: {
    title: 'Part 4: Practice Exercise – 10 MCQs (10 Marks)',
    subtitle: 'Beginner Level • Choose the correct answer. Each question carries 1 mark.',
    totalQuestions: 10,
    totalMarks: 10,
    passingScore: 6,
    questions: [
      {
        id: 1,
        question: "What is the meaning of 'Discount'?",
        options: {
          A: 'कीमत',
          B: 'छूट',
          C: 'रसीद',
          D: 'किराया',
        },
        correctAnswer: 'B',
        explanation: "'Discount' का हिंदी अर्थ 'छूट' (a reduction in the usual price) होता है।",
      },
      {
        id: 2,
        question: 'How do you ask the price of an item?',
        options: {
          A: 'Where are you going?',
          B: 'How much is this?',
          C: 'What is your name?',
          D: 'When will you arrive?',
        },
        correctAnswer: 'B',
        explanation: "'How much is this?' is the standard and polite way to inquire about the price of an item.",
      },
      {
        id: 3,
        question: "What is the meaning of 'Customer'?",
        options: {
          A: 'दुकानदार',
          B: 'यात्री',
          C: 'ग्राहक',
          D: 'शिक्षक',
        },
        correctAnswer: 'C',
        explanation: "'Customer' means 'ग्राहक' (a person who buys goods or services from a shop).",
      },
      {
        id: 4,
        question: 'Which sentence is correct when buying shoes?',
        options: {
          A: 'I want to buy shoes.',
          B: 'I want buy shoes.',
          C: 'I buying shoes.',
          D: 'I boughting shoes.',
        },
        correctAnswer: 'A',
        explanation: "The verb 'want' is followed by the infinitive 'to buy': 'I want to buy shoes.'",
      },
      {
        id: 5,
        question: "What does 'Expensive' mean?",
        options: {
          A: 'सस्ता',
          B: 'महँगा',
          C: 'खाली',
          D: 'सुंदर',
        },
        correctAnswer: 'B',
        explanation: "'Expensive' means costing a lot of money (महँगा). The opposite is 'Cheap' (सस्ता).",
      },
      {
        id: 6,
        question: "What is the Hindi meaning of 'Destination'?",
        options: {
          A: 'टिकट',
          B: 'यात्री',
          C: 'गंतव्य',
          D: 'प्लेटफॉर्म',
        },
        correctAnswer: 'C',
        explanation: "'Destination' का अर्थ 'गंतव्य' (the place to which someone is travelling) होता है।",
      },
      {
        id: 7,
        question: 'Where do passengers board a train?',
        options: {
          A: 'Shopping mall',
          B: 'Railway platform',
          C: 'Grocery shop',
          D: 'Hotel room',
        },
        correctAnswer: 'B',
        explanation: 'Passengers board and disembark trains at the railway platform.',
      },
      {
        id: 8,
        question: "What does 'Luggage' mean?",
        options: {
          A: 'टिकट',
          B: 'यात्रा का सामान',
          C: 'रास्ता',
          D: 'किराया',
        },
        correctAnswer: 'B',
        explanation: "'Luggage' (या 'Baggage') refers to bags, suitcases, and personal belongings packed for travel.",
      },
      {
        id: 9,
        question: 'How do you ask for directions?',
        options: {
          A: 'How much is this?',
          B: 'Can I pay by card?',
          C: 'Can you show me the way?',
          D: 'Do you have this size?',
        },
        correctAnswer: 'C',
        explanation: "'Can you show me the way?' is the natural sentence used to ask someone for directions.",
      },
      {
        id: 10,
        question: "What does 'The flight is delayed' mean?",
        options: {
          A: 'फ्लाइट समय पर है।',
          B: 'फ्लाइट रद्द हो गई है।',
          C: 'फ्लाइट में देरी है।',
          D: 'फ्लाइट पहुँच गई है।',
        },
        correctAnswer: 'C',
        explanation: "'Delayed' means happening later than scheduled: 'फ्लाइट में देरी है।'",
      },
    ] as ShoppingTravelMCQQuestion[],
  },

  part5SpeakingLab: {
    title: 'Part 5: Speaking Activity – English Language Lab',
    subtitle: 'Interactive Audio Roleplay and Extempore Drills for Classroom & Self-Practice',
    activities: [
      {
        id: 'spk_act1',
        title: 'Activity 1: Role Play – Shopping (दुकान पर बातचीत)',
        roleA: 'Student A: Shopkeeper (दुकानदार)',
        roleB: 'Student B: Customer (ग्राहक)',
        situation: 'Customer wants to purchase a pair of sports shoes. Discuss sizes, price, and payment.',
        timeLimitSec: 120, // 2 minutes
        samplePhrasesA: [
          'Hello! How can I help you today?',
          'What size do you wear?',
          'These shoes cost ₹1,200. We have a 15% discount today.',
          'Would you like to pay by card or cash?',
        ],
        samplePhrasesB: [
          'I am looking for a pair of running shoes.',
          'Do you have size 8 or 9?',
          'Can I try them on?',
          'Can you give me a better discount?',
          'I will pay via UPI, please.',
        ],
      },
      {
        id: 'spk_act2',
        title: 'Activity 2: Role Play – Travel (टिकट बुकिंग बातचीत)',
        roleA: 'Student A: Ticket Counter Employee (टिकट कर्मचारी)',
        roleB: 'Student B: Passenger (यात्री)',
        situation: 'Passenger wants to book a train ticket from New Delhi to Jaipur for next Friday.',
        timeLimitSec: 120, // 2 minutes
        samplePhrasesA: [
          'Good morning! Where would you like to travel?',
          'On which date do you plan to journey?',
          'Would you prefer an AC 3-Tier or Sleeper class?',
          'The fare comes to ₹650. Here is your reservation receipt.',
        ],
        samplePhrasesB: [
          'I need two tickets to Jaipur, please.',
          'Next Friday morning, around 7 AM.',
          'AC chair car or 3-Tier would be great.',
          'Which platform will the train arrive at?',
        ],
      },
    ] as SpeakingActivityPrompt[],

    extemporeTopics: [
      'My last shopping experience.',
      'My favourite shopping mall.',
      'My dream travel destination.',
      'My last journey.',
      'Why do I like travelling?',
    ],
  },
};

