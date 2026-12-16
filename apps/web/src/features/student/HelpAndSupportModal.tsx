import { useState, useEffect } from 'react';
import {
  X,
  BookOpen,
  Sparkles,
  Lock,
  Bell,
  Clock,
  Volume2,
  CheckCircle2,
  Search,
  Flame,
  GraduationCap,
  ShieldCheck,
  Video,
  FileText,
  RotateCcw,
  Languages,
} from 'lucide-react';

interface HelpAndSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type HelpTab = 'syllabus' | 'rules' | 'faq';
type Language = 'en' | 'hi';

interface SyllabusSummary {
  number: string;
  id: string;
  title: string;
  cefr: string;
  tagline: string;
  description: string;
  modules: string[];
}

const ALL_11_SYLLABUS_DATA_EN: SyllabusSummary[] = [
  {
    number: '01',
    id: 'pre_a1',
    title: 'Pre-A1 Placement Diagnostic',
    cefr: 'Pre-A1',
    tagline: 'Foundational baseline assessment & bilingual reading',
    description:
      'Designed for absolute beginners to evaluate baseline English skills through familiar fables and parallel bilingual translations.',
    modules: [
      '5 Bilingual Moral Stories: The Tortoise & the Hare, The Lion & the Mouse, The Thirsty Crow, The Boy Who Cried Wolf, and King Midas.',
      'Parallel English-Hindi sentence translations and vocabulary flashcards.',
      '60 Progressive Bilingual Sentences spanning 5 graded difficulty levels.',
      'Comprehension quizzes assessing literal understanding and core vocabulary.',
    ],
  },
  {
    number: '02',
    id: '01_a1_foundation',
    title: 'A1 Foundation',
    cefr: 'CEFR A1',
    tagline: 'Phonics, basic grammar, first words & everyday sentences',
    description:
      'Builds essential English literacy from sound-letter mapping to forming complete everyday sentences and initial conversations.',
    modules: [
      'Alphabet & Basic Sounds: Uppercase & lowercase recognition, letter names & sounds, vowels vs consonants, and phonics blending.',
      'Phonics & First Words: Simple word reading, picture-word matching, and listening practice.',
      'Everyday Vocabulary: Colors, objects, family, food, common places, and polite expressions.',
      'Building First Sentences: Subject pronouns (I, You, He, She, It, We, They), Am/Is/Are, This/That/These/Those, and Articles (A, An, The).',
      'Questions & Answers: What/Who/Where questions, Yes/No question structures, and asking for information.',
      'First Conversations: Self introduction, greetings, everyday dialogues, listening to simple spoken English with video masterclasses and quizzes.',
    ],
  },
  {
    number: '03',
    id: '02_a2_elementary',
    title: 'A2 Elementary',
    cefr: 'CEFR A2',
    tagline: 'Everyday communication, routine interactions & descriptive English',
    description:
      'Expands vocabulary and grammatical structures to handle routine social interactions, daily narratives, and descriptive sentences.',
    modules: [
      'Daily Routines: Describing morning-to-night schedules and habits.',
      'Describing People & Places: Physical appearance, character traits, and neighborhood landmarks.',
      'Shopping & Travel: Asking prices, directions, ordering food, and travel inquiries.',
      'Elementary Grammar: Verb forms, past simple tense, and prepositions of place.',
    ],
  },
  {
    number: '04',
    id: '03_b1_intermediate',
    title: 'B1 Intermediate',
    cefr: 'CEFR B1',
    tagline: 'Connected speech rhythm, paragraph development & essay writing',
    description:
      'Bridges beginner skills into independent communication, developing structured writing, speech rhythm, and deeper reading analysis.',
    modules: [
      'Stress & Rhythm: Word stress patterns, weak forms, and sentence cadence.',
      'Paragraph & Essay Writing: Topic sentences, supporting arguments, and concluding remarks.',
      'Narrating Personal Experiences: Chronological storytelling and past continuous/perfect usage.',
      'Reading Comprehension: Multi-paragraph analytical articles with inference-based questions.',
    ],
  },
  {
    number: '05',
    id: '04_b2_upper_intermediate',
    title: 'B2 Upper Intermediate',
    cefr: 'CEFR B2',
    tagline: 'Advanced grammar, authentic listening, critical reading & debates',
    description:
      'Prepares students for professional and academic contexts requiring nuanced argumentation, formal correspondence, and natural listening.',
    modules: [
      'Modal Verbs & Syntax: Nuances of obligation, deduction, permission, and conditionals.',
      'Authentic Listening: Multi-accent English audio at natural native speaking velocity.',
      'Critical Reading: Analyzing author tone, bias, rhetoric, and implicit meaning.',
      'Formal Writing: Professional business emails, complaint letters, and discursive essays.',
      'Connected Speech: Elision, assimilation, and linking sounds in spoken English.',
      'Debates & Discussions: Presenting opinions, counter-arguments, and structured rebuttals.',
    ],
  },
  {
    number: '06',
    id: '05_c1_advanced',
    title: 'C1 Advanced',
    cefr: 'CEFR C1',
    tagline: 'Professional executive fluency, proposals & complex discourse',
    description:
      'Polishes high-level professional communication, strategic negotiation, advanced technical vocabulary, and executive presentations.',
    modules: [
      'Professional Communication: Workplace memos, executive summaries, and cross-cultural etiquette.',
      'Advanced Vocabulary: Idiomatic expressions, phrasal verbs, and context-specific collocations.',
      'Advanced Listening & Reading: Dense academic lectures and analytical industry texts.',
      'Reports & Proposals: Structured formal reports, problem-solution frameworks, and recommendations.',
      'Negotiation & Debate: High-stakes bargaining, persuasion techniques, and diplomatic discourse.',
      'Intonation: Pitch variation, attitude markers, and rhetorical emphasis in public speaking.',
    ],
  },
  {
    number: '07',
    id: '06_pronunciation_lab',
    title: 'Pronunciation Lab',
    cefr: 'All Levels',
    tagline: 'Phonetic precision, IPA alphabet & accent neutralization',
    description:
      'Focused acoustic and speech training laboratory targeting clear, intelligible pronunciation and accent refinement.',
    modules: [
      'IPA Phonemic Alphabet: Interactive chart of 44 English vowel and consonant sounds.',
      'Minimal Pairs: Distinguishing commonly confused sound pairs (e.g., ship vs sheep, bat vs bet).',
      'Word & Phrasal Stress: Primary and secondary syllable stress markings and intonation shifts.',
      'Back-Chaining Drills: Segment-by-segment vocal repetition for difficult multi-syllable phrases.',
    ],
  },
  {
    number: '08',
    id: '07_rhythm_rain_land',
    title: 'Rhythm Rain Land',
    cefr: 'All Levels',
    tagline: 'Oral fluency, expressive recitation, poems & rhythm texts',
    description:
      'Immersive spoken language environment using rhythm, meter, humor, and poetic structures to build vocal confidence and fluid delivery.',
    modules: [
      'Spoken Dialogues & Everyday Skits: Conversational turn-taking and situational humor.',
      '48 Rhythmic Texts: Graded tongue-twisters, limericks, short rhymes, and motivational quotations.',
      'Listen & Repeat Audio Drills: Audio-modeled vocal imitation with offline playback.',
      'Video Lessons: Expressive body language, pausing, and voice projection tutorials.',
    ],
  },
  {
    number: '09',
    id: '09_reading_and_listening_lab',
    title: 'Reading & Listening Lab',
    cefr: 'A1 – B2',
    tagline: 'Reading speed (WPM) & multi-speaker auditory comprehension',
    description:
      'Dual-track comprehension laboratory designed to measure reading velocity and test acute listening memory under timed conditions.',
    modules: [
      'Read Up Speed Up: Real-time Words-Per-Minute (WPM) speedometer tracking reading pace across 4 difficulty levels.',
      'Active Listening Track 1: Listen & Choose with Rohan audio model.',
      'Active Listening Track 2: Listen & Fill in Blanks with Priya audio model.',
      'Active Listening Track 3: Listen, Remember & Retell comprehensive memory passages.',
    ],
  },
  {
    number: '10',
    id: '10_grammar_and_test_bank',
    title: 'Grammar & Test Bank',
    cefr: 'Diagnostic',
    tagline: 'Tense quizzes, question banks & assessment tasks',
    description:
      'Comprehensive testing repository containing diagnostic assessments, speaking evaluations, and writing tasks.',
    modules: [
      'Tense-Wise Quizzes: 50 diagnostic MCQs spanning all 12 English tenses with instant explanations.',
      'Vocabulary Question Bank: Word-definition, synonym, and antonym assessment modules.',
      'Listening & Reading Question Banks: Standardized objective testing papers.',
      'Speaking & Writing Tasks: Structured prompts with rubric evaluation and model answers.',
      'Attempt History: Chronological archive of submitted tasks with rubric breakdowns.',
    ],
  },
  {
    number: '11',
    id: '13_scores_and_progress',
    title: 'Scores & Progress',
    cefr: 'Audit & Gradebook',
    tagline: 'Live attempt history, dual durations & verified test records',
    description:
      'Central gradebook and performance dashboard displaying verified assessment attempts, time spent, skill benchmarks, and teacher notes.',
    modules: [
      'Live Attempt History: Every completed test logged with date, score, percentage, and grade band.',
      'Dual Time Durations: 1st time (lesson study time) and 2nd time (test question solving time).',
      'Skill Benchmarks: Real-time mastery meters across Grammar, Vocabulary, Listening, Reading, and Writing.',
      'Item-by-Item Diagnostics: Expandable question breakdown with your answer vs correct answer.',
      'Review Topic & Retake Assessment: Direct 1-click shortcuts to revisit lesson material or retake quizzes.',
    ],
  },
];

const ALL_11_SYLLABUS_DATA_HI: SyllabusSummary[] = [
  {
    number: '01',
    id: 'pre_a1',
    title: 'Pre-A1 प्लेसमेंट डायग्नोस्टिक (Pre-A1 Placement Diagnostic)',
    cefr: 'Pre-A1 स्तर',
    tagline: 'बुनियादी क्षमता की जांच एवं द्विभाषी कहानी पठन',
    description:
      'बिल्कुल शुरुआती छात्रों के लिए परिचित नीति कथाओं और समानांतर हिंदी अनुवादों के माध्यम से बुनियादी अंग्रेजी का मूल्यांकन।',
    modules: [
      '5 द्विभाषी नीति कथाएँ: कछुआ और खरगोश, शेर और चूहा, प्यासा कौआ, झूठा चरवाहा और भेड़िया, तथा राजा मिडास।',
      'प्रत्येक पैराग्राफ का समानांतर अंग्रेजी-हिंदी अनुवाद और ऑडियो उच्चारण वाले शब्दावली फ्लैशकार्ड।',
      '5 स्तरों में विभाजित 60 क्रमिक द्विभाषी वाक्य (सरल से उन्नत)।',
      'कहानियों की समझ और बुनियादी शब्दों की जांच करने वाली बहुविकल्पीय क्विज़।',
    ],
  },
  {
    number: '02',
    id: '01_a1_foundation',
    title: 'A1 फाउंडेशन (A1 Foundation)',
    cefr: 'A1 स्तर',
    tagline: 'अक्षरों की आवाजें (फ़ोनिक्स), बुनियादी व्याकरण, प्रथम शब्द और दैनिक वाक्य',
    description:
      'अक्षरों और ध्वनियों की सही पहचान से लेकर दैनिक जीवन में पूरे वाक्य बोलने और शुरुआती बातचीत की मजबूत नींव तैयार करता है।',
    modules: [
      'वर्णमाला व बुनियादी ध्वनियां: बड़े (A-Z) और छोटे (a-z) अक्षर, ध्वनियों की पहचान, स्वर (Vowels) व व्यंजन (Consonants), और अक्षरों को मिलाकर पढ़ना (Phonics Blending)।',
      'फ़ोनिक्स और पहले शब्द: सरल शब्द पढ़ना, चित्र-शब्द मिलान, और सुनकर अभ्यास करना।',
      'दैनिक शब्दावली: रंग, दैनिक वस्तुएं, परिवार, भोजन, सामान्य स्थान और विनम्र शिष्टाचार।',
      'पहले वाक्य बनाना: Subject Pronouns (I, You, He, She, It, We, They), Am/Is/Are, This/That/These/Those, और Articles (A, An, The)।',
      'प्रश्न और उत्तर: What/Who/Where वाले प्रश्न, Yes/No वाले प्रश्न, और जानकारी मांगना।',
      'पहली बातचीत: आत्म-परिचय, अभिवादन और विदाई, दैनिक संवाद, और वीडियो मास्टरक्लास व क्विज़ के साथ सरल अंग्रेजी सुनना।',
    ],
  },
  {
    number: '03',
    id: '02_a2_elementary',
    title: 'A2 एलीमेंट्री (A2 Elementary)',
    cefr: 'A2 स्तर',
    tagline: 'दैनिक संवाद, सामान्य बातचीत और वर्णनात्मक अंग्रेजी',
    description:
      'रोजमर्रा की सामाजिक बातचीत, दिनचर्या के वर्णन और व्यावहारिक संवादों को धाराप्रवाह रूप से व्यक्त करने का अभ्यास।',
    modules: [
      'दैनिक दिनचर्या: सुबह से रात तक के कार्यक्रम, आदतों और दिनचर्या का सटीक अंग्रेजी वर्णन।',
      'लोगों और स्थानों का वर्णन: शारीरिक रूप-रंग, स्वभाव, और आसपास के प्रमुख स्थानों की जानकारी।',
      'खरीदारी और यात्रा: कीमतें पूछना, रास्ते पूछना, खाना ऑर्डर करना, और यात्रा से जुड़ी बातचीत।',
      'प्रारंभिक व्याकरण: क्रिया के रूप (Verb forms), भूतकाल (Past simple), और स्थान सूचक पूर्वसर्ग (Prepositions of place)।',
    ],
  },
  {
    number: '04',
    id: '03_b1_intermediate',
    title: 'B1 इंटरमीडिएट (B1 Intermediate)',
    cefr: 'B1 स्तर',
    tagline: 'धाराप्रवाह लय, पैराग्राफ निर्माण और निबंध लेखन',
    description:
      'बुनियादी स्तर से आगे बढ़कर स्वतंत्र संचार, व्यवस्थित लेखन, स्वाभाविक भाषण लय और गहरे अर्थ समझने का कौशल विकसित करता है।',
    modules: [
      'बलाघात और लय (Stress & Rhythm): शब्दों और वाक्यों में सही लय, उतार-चढ़ाव और कमजोर ध्वनियां।',
      'पैराग्राफ और निबंध लेखन: मुख्य विषय वाक्य (Topic sentences), तार्किक बिंदु और निष्कर्ष लिखना।',
      'व्यक्तिगत अनुभवों का वर्णन: कालक्रम से कहानी सुनाना तथा Past Continuous/Perfect का सटीक प्रयोग।',
      'विश्लेषणात्मक पठन (Reading Comprehension): बहु-पैराग्राफ लेख और निष्कर्ष पर आधारित प्रश्न।',
    ],
  },
  {
    number: '05',
    id: '04_b2_upper_intermediate',
    title: 'B2 अपर इंटरमीडिएट (B2 Upper Intermediate)',
    cefr: 'B2 स्तर',
    tagline: 'उन्नत व्याकरण, स्वाभाविक श्रवण, आलोचनात्मक पठन और वाद-विवाद',
    description:
      'पेशेवर और शैक्षणिक माहौल में तर्कपूर्ण बातचीत, औपचारिक पत्राचार और देशी वक्ताओं की गति से अंग्रेजी समझने की पूरी तैयारी।',
    modules: [
      'मोडल क्रियाएं और वाक्य संरचना: दायित्व, अनुमान, अनुमति और शर्तों (Conditionals) के सूक्ष्म नियम।',
      'स्वाभाविक श्रवण (Authentic Listening): प्राकृतिक देशी गति में विभिन्न लहजों (Accents) की अंग्रेजी सुनना।',
      'आलोचनात्मक पठन (Critical Reading): लेखक का लहजा, पूर्वाग्रह और छिपे हुए अर्थ का विश्लेषण।',
      'औपचारिक लेखन: व्यावसायिक ईमेल, शिकायत पत्र और औपचारिक निबंध।',
      'कनेक्टेड स्पीच: बोलते समय ध्वनियों का आपस में जुड़ना (Linking) और लोप होना (Elision)।',
      'वाद-विवाद और चर्चा: अपने विचार रखना, विरोधी तर्कों का उत्तर देना और औपचारिक बहस।',
    ],
  },
  {
    number: '06',
    id: '05_c1_advanced',
    title: 'C1 एडवांस्ड (C1 Advanced)',
    cefr: 'C1 स्तर',
    tagline: 'उच्च व्यावसायिक दक्षता, रणनीतिक प्रस्ताव और जटिल विचार-विमर्श',
    description:
      'उच्च-स्तरीय कार्यस्थल संचार, रणनीतिक बातचीत, उन्नत तकनीकी शब्दावली और कार्यकारी प्रस्तुतियों में पूर्ण दक्षता।',
    modules: [
      'व्यावसायिक संचार: कार्यस्थल ज्ञापन (Memos), कार्यकारी सारांश और क्रॉस-सांस्कृतिक शिष्टाचार।',
      'उन्नत शब्दावली: मुहावरेदार अभिव्यक्तियां, Phrasal Verbs और संदर्भ-विशिष्ट शब्द-युग्म (Collocations)।',
      'उन्नत श्रवण और पठन: गहन शैक्षणिक व्याख्यान और विश्लेषणात्मक उद्योग रिपोर्ट।',
      'रिपोर्ट और प्रस्ताव: संरचित औपचारिक रिपोर्ट, समस्या-समाधान रूपरेखा और अनुशंसाएं।',
      'बातचीत और बहस (Negotiation & Debate): उच्च-दांव बातचीत, अनुनय तकनीक और कूटनीतिक संवाद।',
      'स्वर नियंत्रण (Intonation): भाषण में स्वर का उतार-चढ़ाव, मनोभाव और प्रभावी जोर देना।',
    ],
  },
  {
    number: '07',
    id: '06_pronunciation_lab',
    title: 'प्रोनंसीएशन लैब (Pronunciation Lab - उच्चारण प्रयोगशाला)',
    cefr: 'सभी स्तर',
    tagline: 'ध्वन्यात्मक शुद्धता, IPA वर्णमाला और उच्चारण सुधार',
    description:
      'स्पष्ट, समझने योग्य उच्चारण और लहजे को सुधारने के लिए विशेष ध्वनिक और भाषण प्रशिक्षण।',
    modules: [
      'IPA ध्वन्यात्मक वर्णमाला: 44 अंग्रेजी ध्वनियों (स्वर और व्यंजन) का इंटरैक्टिव चार्ट।',
      'न्यूनतम ध्वनि जोड़े (Minimal Pairs): मिलते-जुलते भ्रमित करने वाले शब्दों का अंतर (जैसे ship/sheep, bat/bet)।',
      'शब्द और वाक्यांश बलाघात: प्राथमिक और माध्यमिक अक्षरों पर जोर (Stress) और स्वर में बदलाव।',
      'बैक-चेनिंग अभ्यास: कठिन बहु-अक्षरीय शब्दों और वाक्यांशों को पीछे से टुकड़ों में बोलकर सीखना।',
    ],
  },
  {
    number: '08',
    id: '07_rhythm_rain_land',
    title: 'रिदम रेन लैंड (Rhythm Rain Land - लय और मौखिक अभिव्यक्ति)',
    cefr: 'सभी स्तर',
    tagline: 'मौखिक प्रवाह, हास्य-व्यंग्य, कविताएं और लयबद्ध पाठ',
    description:
      'लय, मीटर, हास्य और काव्यात्मक संरचनाओं के माध्यम से आत्मविश्वास और स्वाभाविक मौखिक अभिव्यक्ति का विकास।',
    modules: [
      'संवाद और दैनिक नाटक: स्थितिजन्य बातचीत और हास्य प्रहसन।',
      '48 लयबद्ध पाठ: कठिन उच्चारण वाले टंग-ट्विस्टर, लिमरिक्स, छोटी कविताएं और प्रेरक विचार।',
      'सुनो और दोहराओ (Listen & Repeat): ऑडियो सुनकर उसी लय और आवाज में बोलने का अभ्यास।',
      'वीडियो पाठ: चेहरे के हाव-भाव, सही विराम (Pausing) और आवाज के प्रभाव से जुड़े ट्यूटोरियल।',
    ],
  },
  {
    number: '09',
    id: '09_reading_and_listening_lab',
    title: 'रीडिंग एंड लिसनिंग लैब (Reading & Listening Lab - पढ़ने और सुनने की गति)',
    cefr: 'A1 – B2 स्तर',
    tagline: 'पठन गति (WPM) और बहु-आवाज़ श्रवण समझ',
    description:
      'पढ़ने की गति मापने और समयबद्ध परिस्थितियों में सुनकर याद रखने की क्षमता का परीक्षण करने वाली प्रयोगशाला।',
    modules: [
      'Read Up Speed Up: 4 स्तरों पर आपकी पढ़ने की गति (Words-Per-Minute - WPM) मापने वाला लाइव स्पीडोमीटर।',
      'सक्रिय श्रवण 1: रोहन की आवाज़ में सुनो और सही विकल्प चुनो (Listen & Choose)।',
      'सक्रिय श्रवण 2: प्रिया की आवाज़ में सुनो और रिक्त स्थान भरो (Listen & Fill Blanks)।',
      'सक्रिय श्रवण 3: सुनो, याद रखो और अपने शब्दों में सुनाओ (Listen, Remember & Retell)।',
    ],
  },
  {
    number: '10',
    id: '10_grammar_and_test_bank',
    title: 'ग्रामर एंड टेस्ट बैंक (Grammar & Test Bank - व्याकरण और प्रश्न बैंक)',
    cefr: 'डायग्नोस्टिक',
    tagline: 'काल-वार क्विज़, प्रश्न बैंक और मूल्यांकन कार्य',
    description:
      'व्यापक परीक्षण संग्रह जिसमें काल-आधारित प्रश्नोत्तरी, शब्दावली बैंक और वाक व लेखन मूल्यांकन कार्य हैं।',
    modules: [
      'काल-वार क्विज़: सभी 12 अंग्रेजी कालों (Tenses) पर 50 डायग्नोस्टिक बहुविकल्पीय प्रश्न और तुरंत व्याख्या।',
      'शब्दावली प्रश्न बैंक: शब्द-अर्थ, पर्यायवाची (Synonyms) और विलोम (Antonyms) आधारित परीक्षण।',
      'श्रवण एवं पठन प्रश्न बैंक: मानकीकृत वस्तुनिष्ठ प्रश्न पत्र।',
      'वाक एवं लेखन कार्य: संरचित विषय, मूल्यांकन रूब्रिक और आदर्श मॉडल उत्तर।',
      'प्रयास इतिहास: जमा किए गए सभी कार्यों, रूब्रिक अंकों और ऑडियो का विस्तृत संग्रह।',
    ],
  },
  {
    number: '11',
    id: '13_scores_and_progress',
    title: 'स्कोर्स एंड प्रोग्रेस (Scores & Progress - अंक और प्रगति रिपोर्ट)',
    cefr: 'ऑडिट एवं ग्रेडबुक',
    tagline: 'लाइव प्रयास इतिहास, दोहरी समय अवधि और सत्यापित परीक्षा रिकॉर्ड',
    description:
      'छात्र का व्यक्तिगत ग्रेडबुक जहां हर परीक्षा के अंक, बिताया गया समय, कौशल मापक और शिक्षक की टिप्पणियां दर्ज होती हैं।',
    modules: [
      'लाइव प्रयास इतिहास: हर पूर्ण परीक्षण की तारीख, प्राप्तांक, प्रतिशत और ग्रेड (A/B/C/D)।',
      'दोहरी समय अवधि (Dual Durations): 1st समय (पाठ अध्ययन में बिताया समय) और 2nd समय (प्रश्न हल करने में लगा समय)।',
      'कौशल मापक: ग्रामर, वोकैबुलरी, लिसनिंग, रीडिंग और राइटिंग में वास्तविक समय की प्रगति।',
      'प्रश्न-वार विवरण: आपने क्या उत्तर दिया और सही उत्तर क्या था, इसका पूरा विश्लेषण।',
      'विषय दोहराएं और पुनः टेस्ट दें: पाठ को दोबारा पढ़ने (Review Topic) या क्विज़ दोबारा हल करने (Retake Assessment) के आसान बटन।',
    ],
  },
];

export const QuestionIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 32 32" {...props}>
    <path fill="currentColor" d="M16 4c-4.328 0-8 3.055-8 7v3h6v-3c0-.148.09-.363.438-.594c.347-.23.914-.406 1.562-.406c.652 0 1.219.176 1.563.406s.437.43.437.594c0 .578-.188.98-.563 1.438s-.957.93-1.593 1.468C14.566 14.988 13 16.496 13 19v1h6v-1c0-.34.125-.578.5-.969c.375-.39.996-.851 1.656-1.406C22.476 15.515 24 13.816 24 11c0-3.91-3.664-7-8-7m0 2c3.395 0 6 2.367 6 5c0 2.145-.977 3.102-2.156 4.094c-.59.496-1.219.98-1.782 1.562c-.347.36-.617.828-.812 1.344h-1.938c.313-1.012.922-1.781 1.844-2.563c.614-.515 1.282-1.054 1.844-1.75c.563-.695 1-1.605 1-2.687c0-.96-.57-1.758-1.313-2.25C17.945 8.258 17.005 8 16 8c-1.008 0-1.95.258-2.688.75C12.575 9.242 12 10.043 12 11v1h-2v-1c0-2.684 2.598-5 6-5m-3 16v6h6v-6zm2 2h2v2h-2z"/>
  </svg>
);

export function HelpAndSupportModal({ isOpen, onClose }: HelpAndSupportModalProps) {
  const [activeTab, setActiveTab] = useState<HelpTab>('syllabus');
  const [language, setLanguage] = useState<Language>('en');

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const syllabusData = language === 'hi' ? ALL_11_SYLLABUS_DATA_HI : ALL_11_SYLLABUS_DATA_EN;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
      <div className="relative w-full max-w-4xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-student-canvas px-6 py-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-student-primary text-white">
              <QuestionIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                {language === 'hi' ? 'सहायता और शिक्षण मार्गदर्शिका' : 'Help & Learning Support'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi'
                  ? 'सभी 11 पाठ्यक्रम, लॉकिंग नियम, सूचनाएं एवं मुख्य विशेषताएं'
                  : 'Syllabus contents, lock progression rules & laboratory features'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Toggle Switch (English / हिन्दी) */}
            <div className="flex items-center rounded-full border border-slate-300 bg-slate-100 p-0.5 text-xs font-semibold shadow-card">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-full px-3 py-1 transition-all ${
                  language === 'en'
                    ? 'bg-white text-student-primary shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="Switch to English"
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`rounded-full px-3 py-1 transition-all flex items-center gap-1 ${
                  language === 'hi'
                    ? 'bg-student-primary text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                aria-label="हिन्दी संस्करण चुनें"
              >
                <Languages className="h-3 w-3" />
                <span>हिन्दी (Hindi)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition-colors"
              aria-label="Close help modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="flex border-b border-slate-200 bg-white px-6 shrink-0 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('syllabus')}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'syllabus'
                ? 'border-student-primary text-student-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>
              {language === 'hi' ? 'सभी 11 पाठ्यक्रम क्षेत्र' : 'All 11 Syllabus Spaces'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rules')}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'rules'
                ? 'border-student-primary text-student-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>
              {language === 'hi'
                ? 'नियम व विशेषताएं (Lock, Alerts, Timers)'
                : 'Rules & Features (Lock, Alerts, Timers)'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`border-b-2 py-3 px-3 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === 'faq'
                ? 'border-student-primary text-student-primary'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <QuestionIcon className="h-4 w-4" />
            <span>
              {language === 'hi' ? 'छात्र गाइड और सवाल' : 'Student Guide & FAQs'}
            </span>
          </button>
        </div>

        {/* Scrollable content body */}
        <div className="flex-1 overflow-y-auto p-6 text-sm text-slate-700 space-y-6">
          {/* TAB 1: ALL 11 SYLLABUS SPACES */}
          {activeTab === 'syllabus' && (
            <div className="space-y-6">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-sm font-bold text-slate-900">
                  {language === 'hi'
                    ? 'सम्पूर्ण पाठ्यक्रम मार्गदर्शिका (11 क्षेत्र)'
                    : 'Comprehensive Syllabus Guide (11 Spaces)'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {language === 'hi'
                    ? 'हर क्षेत्र बुनियादी फ़ोनिक्स से लेकर उच्च व्यावसायिक संवाद तक विशिष्ट भाषा कौशलों को सिखाता है।'
                    : 'Every space targets specific language competencies from foundational phonics to executive communication.'}
                </p>
              </div>

              <div className="divide-y divide-slate-100 space-y-4">
                {syllabusData.map((item) => (
                  <article key={item.id} className="pt-4 first:pt-0 space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-student-primary">
                          {item.number}
                        </span>
                        <h4 className="text-sm font-bold text-slate-900">
                          {item.title}
                        </h4>
                      </div>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                        {item.cefr}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {item.description}
                    </p>

                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 pl-1">
                      {item.modules.map((mod, mIdx) => (
                        <li key={mIdx} className="leading-snug">
                          {mod}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: RULES & FEATURES */}
          {activeTab === 'rules' && (
            language === 'hi' ? (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    सिस्टम के नियम और मुख्य विशेषताएं
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    समझें कि पाठ अनलॉक कैसे होते हैं, सूचनाएं कैसे मिलती हैं, टाइमर और ऑफ़लाइन सुविधाएं कैसे काम करती हैं।
                  </p>
                </div>

                {/* 1. Lock System in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Lock className="h-4 w-4 text-amber-600" />
                    <h4>1. क्रमिक लॉकिंग प्रणाली (Progressive Lock System)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>क्रमिक पाठ अनलॉक (Sequential Progression):</strong> गाइडेड मॉड्यूल्स (जैसे Level A1 Foundation) में पाठ एक के बाद एक क्रम से खुलते हैं। पिछले पाठ का अध्ययन पूरा करने पर ही अगला पाठ अपने आप अनलॉक होता है।
                    </li>
                    <li>
                      <strong>पाठ को पूरा (Done) करना:</strong> किसी पाठ का अध्ययन पूरा करने के बाद <em>Save &amp; Exit (मार्क डन)</em> दबाने या क्विज़ पास करने पर वह पाठ <strong>Done</strong> चिन्हित हो जाता है।
                    </li>
                    <li>
                      <strong>पुनः प्रयास (Re-attempt):</strong> पाठ पूरा होने के बाद डैशबोर्ड का बटन नीले रंग के <strong>Re-attempt</strong> बटन में बदल जाता है। आप अपना पिछला सर्वश्रेष्ठ स्कोर खोए बिना कभी भी रिवीजन या पुनः टेस्ट दे सकते हैं।
                    </li>
                    <li>
                      <strong>डायग्नोस्टिक प्रवेश परीक्षा:</strong> बहु-विषयक परीक्षाएं आपकी वर्तमान क्षमता आंककर सही अध्ययन मार्ग तय करती हैं।
                    </li>
                  </ul>
                </section>

                {/* 2. Notifications & Teacher Assignments in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Bell className="h-4 w-4 text-student-primary" />
                    <h4>2. शिक्षक असाइनमेंट सूचनाएं (Real-Time Teacher Assignment Alerts)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>नोटिफिकेशन घंटी:</strong> हेडर में स्थित घंटी (🔔) पर शिक्षक द्वारा भेजे गए वोकैबुलरी, राइटिंग या लिसनिंग टेस्ट का नया नोटिफिकेशन और संख्या दिखाई देती है।
                    </li>
                    <li>
                      <strong>1-क्लिक में शुरू:</strong> किसी भी असाइनमेंट पर क्लिक करके आप उसकी अंतिम तिथि देखकर सीधे एक क्लिक में टेस्ट शुरू कर सकते हैं।
                    </li>
                    <li>
                      <strong>स्वचालित शिक्षक सिंक:</strong> आपके द्वारा सबमिट किया गया कोई भी असाइनमेंट तुरंत शिक्षक के केंद्रीय ग्रेडबुक में अपडेट हो जाता है।
                    </li>
                  </ul>
                </section>

                {/* 3. Dual Time Duration in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Clock className="h-4 w-4 text-emerald-600" />
                    <h4>3. दोहरी समय अवधि मापन (Dual Time Duration Tracking)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>पाठ अध्ययन अवधि (📖 Lesson Time):</strong> जैसे ही आप <em>Start lesson</em> दबाते हैं, टाइमर चालू हो जाता है और जब आप <em>Save &amp; Quit</em> दबाते हैं, तब तक का पूरा पढ़ाई का समय रिकॉर्ड होता है।
                    </li>
                    <li>
                      <strong>परीक्षा हल अवधि (⏱️ Test Time):</strong> केवल क्विज़ या टेस्ट के प्रश्नों को हल करने में बिताया गया वास्तविक समय।
                    </li>
                    <li>
                      <strong>दोनों समय का प्रदर्शन:</strong> दोनों समय आपके स्कोर्स और प्रोग्रेस रिपोर्ट कार्ड में अगल-बगल स्पष्ट दर्ज होते हैं।
                    </li>
                  </ul>
                </section>

                {/* 4. Save & Exit Buttons in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    <h4>4. सेव एंड एग्जिट (Save &amp; Exit / मार्क डन) कार्यप्रणाली</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    प्रत्येक पाठ के ऊपरी स्टिकी बार और नीचे फुटर में <strong>Save &amp; Exit (मार्क डन)</strong> बटन होता है। इसे दबाते ही आपका बिताया हुआ समय सुरक्षित होता है, पाठ समाप्त माना जाता है और आप डैशबोर्ड पर आ जाते हैं।
                  </p>
                </section>

                {/* 5. Offline Speech & Masterclasses in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Volume2 className="h-4 w-4 text-student-primary" />
                    <h4>5. 100% ऑफ़लाइन आवाज़ और वीडियो मास्टरक्लास</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>इंटरनेट की कोई आवश्यकता नहीं:</strong> सभी अंग्रेजी उच्चारण और हिंदी अनुवाद स्थानीय ऑफ़लाइन इंजन से बोले जाते हैं।
                    </li>
                    <li>
                      <strong>वीडियो मास्टरक्लास:</strong> वीडियो मास्टरक्लास में गति नियंत्रण (0.75×, 1×, 1.25×, 1.5×), 4 मुख्य शिक्षण बिंदु और संवाद अभ्यास उपलब्ध हैं।
                    </li>
                  </ul>
                </section>

                {/* 6. Built-in Offline Dictionary in Hindi */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Search className="h-4 w-4 text-student-primary" />
                    <h4>6. त्वरित ऑफ़लाइन शब्दकोश (Ctrl+K)</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    पढ़ते समय किसी भी शब्द का अर्थ, उच्चारण और हिंदी अनुवाद देखने के लिए <strong>Ctrl+K</strong> दबाएं या डिक्शनरी आइकन पर क्लिक करें। इसके लिए पाठ से बाहर जाने की आवश्यकता नहीं होती।
                  </p>
                </section>

                {/* 7. Daily Study Streak in Hindi */}
                <section className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <h4>7. दैनिक अभ्यास स्ट्रीक (Daily Study Streak)</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    शीर्ष बार में आग (🔥) का बैज यह दर्शाता है कि आप लगातार कितने दिनों से लैब में आकर अभ्यास कर रहे हैं। नियमित 15 मिनट का दैनिक अभ्यास भाषा सीखने में बहुत तेज़ी लाता है।
                  </p>
                </section>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    System Rules &amp; Core Lab Features
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Understand how progression, notifications, timers, scoring, and offline features work.
                  </p>
                </div>

                {/* 1. Lock System */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Lock className="h-4 w-4 text-amber-600" />
                    <h4>1. Progressive Lock System (क्रमिक लॉकिंग नियम)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>Sequential Lesson Progression:</strong> In guided courses (e.g. Level A1 Foundation), units and lessons unlock sequentially. Completing the preceding lesson unlocks the next topic automatically.
                    </li>
                    <li>
                      <strong>Marking Lessons Done:</strong> Completing a study lesson and clicking <em>Save &amp; Exit (मार्क डन)</em> or passing an assessment marks that lesson as <strong>Done</strong>.
                    </li>
                    <li>
                      <strong>Re-attempting Lessons:</strong> Once a lesson is completed, the dashboard button turns into a blue <strong>Re-attempt</strong> button. You can retake any lesson or quiz anytime to revise concepts without losing your best score.
                    </li>
                    <li>
                      <strong>Diagnostic Assessments:</strong> Multi-topic diagnostics evaluate your baseline ability to personalize recommendations.
                    </li>
                  </ul>
                </section>

                {/* 2. Notifications & Teacher Assignments */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Bell className="h-4 w-4 text-student-primary" />
                    <h4>2. Real-Time Teacher Assignment Alerts (सूचनाएं और असाइनमेंट)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>Notification Bell:</strong> Located in the top header. Whenever your instructor assigns a new Vocabulary Test, Writing Task, or Listening Exam, a blue badge indicates the unseen count.
                    </li>
                    <li>
                      <strong>1-Click Start:</strong> Clicking any notification item opens the test details, due date, and a direct button to start solving the assignment.
                    </li>
                    <li>
                      <strong>Automatic Teacher Sync:</strong> All completed assignment scores sync directly to your instructor&apos;s gradebook in real time.
                    </li>
                  </ul>
                </section>

                {/* 3. Dual Time Duration */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Clock className="h-4 w-4 text-emerald-600" />
                    <h4>3. Dual Time Duration Tracking (दोहरा समय मापन)</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>Lesson Duration (📖 Lesson Time):</strong> Measures the total time spent studying lesson concepts. The timer starts when you click <em>Start lesson</em> and stops when you click <em>Save &amp; Quit</em>.
                    </li>
                    <li>
                      <strong>Assessment Duration (⏱️ Test Time):</strong> Measures the exact time you spend solving questions inside the assessment quiz.
                    </li>
                    <li>
                      <strong>Dual Metric Display:</strong> Both time figures are saved with your attempt record and displayed side-by-side in your Scores &amp; Progress report card.
                    </li>
                  </ul>
                </section>

                {/* 4. Save & Exit Buttons */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    <h4>4. Save &amp; Exit (मार्क डन) Workflow</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Every lesson features a persistent <strong>Save &amp; Exit</strong> button in both the sticky top bar and bottom footer. Clicking it calculates your total elapsed study time, registers the unit as finished, and safely returns you to the dashboard.
                  </p>
                </section>

                {/* 5. Offline Speech & Masterclasses */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Volume2 className="h-4 w-4 text-student-primary" />
                    <h4>5. 100% Offline Speech Synthesis &amp; Masterclasses</h4>
                  </div>
                  <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-600 pl-1 leading-relaxed">
                    <li>
                      <strong>Zero Internet Required:</strong> All audio pronunciations (English voice models and Hindi translations) run locally offline using browser speech synthesis.
                    </li>
                    <li>
                      <strong>Offline Video Masterclasses:</strong> Video lessons feature adjustable speed controls (0.75×, 1×, 1.25×, 1.5×), 4 key takeaway pillars, and dialogue practice.
                    </li>
                  </ul>
                </section>

                {/* 6. Built-in Offline Dictionary */}
                <section className="space-y-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Search className="h-4 w-4 text-student-primary" />
                    <h4>6. Instant Offline Dictionary (Ctrl+K)</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Press <strong>Ctrl+K</strong> or click the dictionary icon anytime to search 50,000+ English words with phonetic spellings, parts of speech, usage examples, and parallel Hindi meanings without exiting your current lesson.
                  </p>
                </section>

                {/* 7. Daily Study Streak */}
                <section className="space-y-2">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Flame className="h-4 w-4 text-orange-500" />
                    <h4>7. Daily Study Streak (दैनिक अभ्यास स्ट्रीक)</h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    The flame badge in the top bar tracks consecutive days you log into the lab and complete exercises. Regular 15-minute daily practice yields significantly higher vocabulary retention.
                  </p>
                </section>
              </div>
            )
          )}

          {/* TAB 3: FAQS */}
          {activeTab === 'faq' && (
            language === 'hi' ? (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    अक्सर पूछे जाने वाले सवाल (Frequently Asked Questions)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    डिजिटल लैंग्वेज लैब के उपयोग से जुड़े महत्वपूर्ण प्रश्नों के त्वरित उत्तर।
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: बंद (Locked) पाठ कैसे खोलें?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      पाठ क्रम से अनलॉक होते हैं। पिछले पाठ का अध्ययन पूरा करें, क्विज़ हल करें और <em>Save &amp; Exit</em> दबाएं। अगला पाठ तुरंत खुल जाएगा और पिछले पाठ पर हरा टिक लग जाएगा।
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: दोबारा टेस्ट देने पर क्या मेरे पहले वाले उच्च अंक मिट जाएंगे?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      नहीं। सिस्टम आपके सभी प्रयासों का इतिहास सुरक्षित रखता है। आपके ग्रेडबुक में आपका सर्वश्रेष्ठ प्रतिशत और नवीनतम प्रयास दोनों दर्ज रहते हैं।
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: अगर सिस्टम में आवाज़ सुनाई न दे तो क्या करें?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      सुनिश्चित करें कि आपके हेडफ़ोन या स्पीकर सही से जुड़े हैं और सिस्टम का वॉल्यूम ऑन है। आवाज़ स्थानीय ब्राउज़र इंजन से चलती है और इसके लिए इंटरनेट की आवश्यकता नहीं होती।
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: शिक्षक की टिप्पणी और विस्तृत अंक कहाँ देखें?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      बाएं साइडबार से <strong>Scores &amp; Progress</strong> खोलें। किसी भी पूर्ण प्रयास की पंक्ति पर क्लिक करके प्रश्न-दर-प्रश्न विश्लेषण, सही उत्तर और शिक्षक की समीक्षा टिप्पणी देखें।
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: रीडिंग स्पीडोमीटर (WPM) कैसे काम करता है?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      रीडिंग एंड लिसनिंग लैब में <em>Read Up Speed Up</em> टूल यह मापता है कि आप प्रति मिनट कितने शब्द (Words-Per-Minute) पढ़ते हैं और पढ़ने के बाद समझ परखने के प्रश्नों के उत्तर लेते हैं। सामान्य पठन गति 150 से 250 WPM होती है।
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      प्र: क्या यह पोर्टल बिना इंटरनेट के काम करता है?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      हाँ, यह पूरा डिजिटल लैंग्वेज लैब 100% ऑफ़लाइन काम करता है। सभी आवाज़ें, वीडियो, क्विज़ और परीक्षा परिणाम स्थानीय लैब सर्वर पर सुरक्षित रहते हैं।
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Frequently Asked Questions
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Quick answers to common questions about using the Language Lab.
                  </p>
                </div>

                <div className="space-y-4 text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: How do I unlock locked lessons?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      Lessons unlock sequentially. Complete the preceding lesson by going through the material, doing the quiz, and clicking <em>Save &amp; Exit</em>. The next lesson will immediately unlock with a green checkmark on the finished topic.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: If I re-attempt a lesson, will my previous high score be deleted?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      No. The system records your attempt history. In your gradebook, your best percentage and latest attempts are preserved for review.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: What if audio does not play on my system?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      Make sure your headphones or speakers are plugged in and your system volume is turned up. The speech synthesis runs locally through your browser without requiring an internet connection.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: Where do I view teacher remarks and test feedback?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      Open <strong>Scores &amp; Progress</strong> from the left sidebar or the learning path. Click on any completed attempt row to view question-by-question breakdown, error explanations, and instructor audit notes.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: How does the Reading Speedometer (WPM) work?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      In the Reading &amp; Listening Lab, the <em>Read Up Speed Up</em> tool measures how many Words-Per-Minute you read while testing your comprehension through post-reading questions. Normal reading ranges from 150 to 250 WPM.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-slate-900">
                      Q: Does the portal work without internet?
                    </h4>
                    <p className="mt-1 text-slate-600 leading-relaxed">
                      Yes. The entire Digital Language Lab runs 100% offline. All speech synthesis, video masterclasses, quizzes, and attempt histories are stored securely on the local lab server.
                    </p>
                  </div>
                </div>
              </div>
            )
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-student-border bg-student-canvas px-6 py-3 shrink-0">
          <span className="text-xs text-student-muted font-medium">
            {language === 'hi'
              ? 'डिजिटल लैंग्वेज लैब · ऑफ़लाइन शिक्षण पोर्टल'
              : 'Digital Language Lab · Offline Learning Portal'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-control bg-student-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-student-primary-hover transition-colors cursor-pointer"
          >
            {language === 'hi' ? 'समझ गया, बंद करें' : 'Got it, close'}
          </button>
        </div>
      </div>
    </div>
  );
}
