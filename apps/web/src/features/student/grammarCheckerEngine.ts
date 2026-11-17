// Offline Grammar & English Accuracy Checker Engine for Language Lab
// Evaluates grammar rules, subject-verb agreement, verb tenses, spelling, capitalization, punctuation, and lexical richness.

export interface GrammarIssue {
  id: string;
  type: 'grammar' | 'spelling' | 'punctuation' | 'vocabulary' | 'capitalization';
  severity: 'error' | 'warning' | 'suggestion';
  title: string;
  message: string;
  hindiExplanation: string;
  originalText: string;
  suggestedReplacement: string;
  startIndex: number;
  endIndex: number;
  ruleId: string;
  contextSnippet: string;
}

export interface WritingEvaluationReport {
  overallScore: number; // 0 to 100
  accuracyPercentage: number; // 0 to 100
  cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  grade: string;
  gradeLabel: string;
  stats: {
    wordCount: number;
    charCount: number;
    sentenceCount: number;
    avgSentenceLength: number;
    vocabularyRichness: number; // unique words / total words
    errorCount: number;
    grammarErrors: number;
    spellingErrors: number;
    punctuationErrors: number;
    capitalizationErrors: number;
  };
  scoreBreakdown: {
    grammarScore: number; // max 25
    spellingScore: number; // max 25
    punctuationScore: number; // max 20
    vocabularyScore: number; // max 15
    fluencyScore: number; // max 15
  };
  issues: GrammarIssue[];
  strengths: string[];
  weakAreas: string[];
  recommendations: string[];
  correctedText: string;
  hindiSummary: string;
}

// ── COMMON SPELLING & TYPO DICTIONARY (High-frequency student errors) ──
const SPELLING_DICTIONARY: Record<string, string> = {
  grammer: 'grammar',
  writting: 'writing',
  enviroment: 'environment',
  freind: 'friend',
  frend: 'friend',
  freinds: 'friends',
  seperate: 'separate',
  seperated: 'separated',
  definately: 'definitely',
  definatly: 'definitely',
  recieved: 'received',
  recive: 'receive',
  untill: 'until',
  tommorow: 'tomorrow',
  tomorow: 'tomorrow',
  truely: 'truly',
  neccessary: 'necessary',
  necesary: 'necessary',
  beleive: 'believe',
  beleived: 'believed',
  acheive: 'achieve',
  acheived: 'achieved',
  succesful: 'successful',
  successfull: 'successful',
  occured: 'occurred',
  calender: 'calendar',
  collaegue: 'colleague',
  collegue: 'colleague',
  goverment: 'government',
  knowlege: 'knowledge',
  allways: 'always',
  alot: 'a lot',
  becuase: 'because',
  becaus: 'because',
  begining: 'beginning',
  buisness: 'business',
  busness: 'business',
  diffrent: 'different',
  intrest: 'interest',
  intresting: 'interesting',
  opinnion: 'opinion',
  proffesional: 'professional',
  profesional: 'professional',
  resposible: 'responsible',
  temprature: 'temperature',
  wierd: 'weird',
  peaple: 'people',
  studing: 'studying',
  libary: 'library',
  happenning: 'happening',
  exersise: 'exercise',
  practise: 'practice',
  oppurtunity: 'opportunity',
  opertunity: 'opportunity',
  experiance: 'experience',
  experence: 'experience',
  langauge: 'language',
  adviseable: 'advisable',
  comunication: 'communication',
  compleated: 'completed',
  imediately: 'immediately',
  fourty: 'forty',
  nineth: 'ninth',
  governer: 'governor',
  proffesor: 'professor',
  techer: 'teacher',
  studnet: 'student',
  hospitol: 'hospital',
  messanger: 'messenger',
  interveiw: 'interview',
  conection: 'connection',
  equipments: 'equipment',
  informations: 'information',
  sceneries: 'scenery',
  furnitures: 'furniture',
  homeworks: 'homework',
  moring: 'morning',
  morining: 'morning',
  mornig: 'morning',
  routen: 'routine',
  rutine: 'routine',
  routtine: 'routine',
  rotine: 'routine',
  brekfast: 'breakfast',
  breakfst: 'breakfast',
  breakfest: 'breakfast',
  scool: 'school',
  schol: 'school',
  colledge: 'college',
  colege: 'college',
  teath: 'teeth',
  teth: 'teeth',
  theeth: 'teeth',
  brash: 'brush',
  bursh: 'brush',
  showre: 'shower',
  shwer: 'shower',
  excersise: 'exercise',
  exersize: 'exercise',
  exercize: 'exercise',
  excercise: 'exercise',
  usualy: 'usually',
  ussually: 'usually',
  usally: 'usually',
  finaly: 'finally',
  finallly: 'finally',
  evry: 'every',
  evryday: 'everyday',
  alway: 'always',
  somtimes: 'sometimes',
  sometims: 'sometimes',
  wakeing: 'waking',
  geting: 'getting',
  takeing: 'taking',
  makeing: 'making',
  comming: 'coming',
  runing: 'running',
  planing: 'planning',
};

// ── ADVANCED GRAMMAR RULES DEFINITIONS ──
interface GrammarPatternRule {
  id: string;
  type: 'grammar' | 'punctuation' | 'capitalization' | 'vocabulary';
  severity: 'error' | 'warning' | 'suggestion';
  title: string;
  pattern: RegExp;
  replacement: string | ((match: string, ...groups: string[]) => string);
  message: string;
  hindiExplanation: string;
}

const GRAMMAR_PATTERN_RULES: GrammarPatternRule[] = [
  // 1. Subject-Verb Agreement: He/She/It with plural verbs
  {
    id: 'sva_he_she_it_plural_verb',
    type: 'grammar',
    severity: 'error',
    title: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it|everyone|everybody|anyone|anybody|nobody|each|someone)\s+(go|do|have|say|think|take|see|come|want|use|find|give|tell|work|call|try|ask|need|feel|become|leave|put|mean|keep|let|begin|seem|help|talk|turn|start|show|hear|play|run|write|read|love|like|wake|get|brush|wash|bathe|comb|dress|eat|drink|cook|sleep|study|reach|return|pack|pray|walk)\b/i,
    replacement: (_match, subj, verb) => {
      const lowerV = verb.toLowerCase();
      let singularVerb = lowerV + 's';
      if (lowerV === 'have') singularVerb = 'has';
      else if (lowerV === 'do') singularVerb = 'does';
      else if (lowerV === 'go') singularVerb = 'goes';
      else if (lowerV === 'try' || lowerV === 'study') singularVerb = lowerV.slice(0, -1) + 'ies';
      else if (lowerV.endsWith('sh') || lowerV.endsWith('ch') || lowerV.endsWith('ss')) singularVerb = lowerV + 'es';
      return `${subj} ${singularVerb}`;
    },
    message: 'Third-person singular subjects (He, She, It, Everyone) take singular verbs (ends in -s/-es).',
    hindiExplanation: 'He, She, It या एकवचन कर्ता के साथ क्रिया में s/es या has का प्रयोग होता है (जैसे: He goes, She wakes up)।',
  },

  // 1b. Subject-Verb Agreement: I/We/You/They with -s/-es verb
  {
    id: 'sva_i_you_we_they_s_verb',
    type: 'grammar',
    severity: 'error',
    title: 'Present Simple Verb Form ("I / We / You / They")',
    pattern: /\b(I|we|you|they)\s+(wakes|gets|brushes|washes|bathes|combs|dresses|eats|drinks|cooks|sleeps|studies|goes|does|takes|has|plays|walks|runs|reads|writes|likes|loves|watches|reaches|returns|packs|prays|works)\b/i,
    replacement: (_match, subj, verb) => {
      const baseMap: Record<string, string> = {
        wakes: 'wake',
        gets: 'get',
        brushes: 'brush',
        washes: 'wash',
        bathes: 'bathe',
        combs: 'comb',
        dresses: 'dress',
        eats: 'eat',
        drinks: 'drink',
        cooks: 'cook',
        sleeps: 'sleep',
        studies: 'study',
        goes: 'go',
        does: 'do',
        takes: 'take',
        has: 'have',
        plays: 'play',
        walks: 'walk',
        runs: 'run',
        reads: 'read',
        writes: 'write',
        likes: 'like',
        loves: 'love',
        watches: 'watch',
        reaches: 'reach',
        returns: 'return',
        packs: 'pack',
        prays: 'pray',
        works: 'work',
      };
      const base = baseMap[verb.toLowerCase()] || verb;
      return `${subj === 'i' ? 'I' : subj} ${base}`;
    },
    message: 'With "I", "We", "You", and "They" in Present Simple, use the base verb form (V1) without -s/-es.',
    hindiExplanation: 'I, We, You, They के साथ Simple Present Tense में क्रिया का मूल रूप (V1) आता है (जैसे: "I wake up", न कि "I wakes up")।',
  },

  // 1c. Unnecessary am/is/are before habitual bare verb (e.g. "I am wake up" -> "I wake up")
  {
    id: 'present_simple_wrong_be_aux',
    type: 'grammar',
    severity: 'error',
    title: 'Unnecessary "am / is / are" Before Routine Verb',
    pattern: /\b(I|we|you|they)\s+(?:am|are)\s+(wake|get|brush|wash|eat|drink|go|sleep|study|take|play|walk|cook|bathe|comb)\b/i,
    replacement: (_match, subj, verb) => `${subj === 'i' ? 'I' : subj} ${verb.toLowerCase()}`,
    message: 'Do not use "am" or "are" before a base Simple Present routine verb (write "I wake up", not "I am wake up").',
    hindiExplanation: 'दैनिक दिनचर्या (Simple Present) में मुख्य क्रिया से पहले "am" या "are" नहीं लगाते (जैसे: "I go to school", "I am go" गलत है)।',
  },

  // 2. Auxiliary Verb: He/She/It are -> is
  {
    id: 'sva_he_are',
    type: 'grammar',
    severity: 'error',
    title: 'Subject-Verb Agreement (Helping Verb)',
    pattern: /\b(he|she|it)\s+(are|were)\b/i,
    replacement: (match, subj, verb) => `${subj} ${verb.toLowerCase() === 'are' ? 'is' : 'was'}`,
    message: 'Singular pronoun takes "is" or "was", not "are" or "were".',
    hindiExplanation: 'He, She, It के साथ "is" या "was" आता है, "are" या "were" नहीं।',
  },

  // 3. Auxiliary Verb: I is / I are -> I am
  {
    id: 'sva_i_is_are',
    type: 'grammar',
    severity: 'error',
    title: 'Subject-Verb Agreement ("I")',
    pattern: /\b(I)\s+(is|are|has)\b/,
    replacement: (match, subj, verb) => {
      if (verb === 'has') return 'I have';
      return 'I am';
    },
    message: 'First-person singular "I" takes "am" (present) or "have" (perfect).',
    hindiExplanation: '"I" के साथ "am" या "have" का प्रयोग होता है (जैसे: I am ready, I have completed)।',
  },

  // 4. Auxiliary Verb: They/We/You is/was -> are/were
  {
    id: 'sva_they_is_was',
    type: 'grammar',
    severity: 'error',
    title: 'Plural Subject-Verb Agreement',
    pattern: /\b(they|we|you)\s+(is|was|has)\b/i,
    replacement: (match, subj, verb) => {
      const v = verb.toLowerCase();
      if (v === 'is') return `${subj} are`;
      if (v === 'was') return `${subj} were`;
      if (v === 'has') return `${subj} have`;
      return match;
    },
    message: 'Plural subjects (They, We, You) take "are", "were", or "have".',
    hindiExplanation: 'They, We, You बहुवचन हैं, इनके साथ are, were या have का प्रयोग करें।',
  },

  // 5. Modal verbs followed by past tense: e.g. "did went" -> "did go", "will played" -> "will play"
  {
    id: 'modal_bare_infinitive',
    type: 'grammar',
    severity: 'error',
    title: 'Modal Verb Form',
    pattern: /\b(did|does|do|will|would|can|could|should|must|may|might|to)\s+(went|played|saw|ate|wrote|took|gave|ran|spoke|bought|found|came|did|heard|made)\b/i,
    replacement: (match, modal, pastVerb) => {
      const verbMap: Record<string, string> = {
        went: 'go',
        played: 'play',
        saw: 'see',
        ate: 'eat',
        wrote: 'write',
        took: 'take',
        gave: 'give',
        ran: 'run',
        spoke: 'speak',
        bought: 'buy',
        found: 'find',
        came: 'come',
        did: 'do',
        heard: 'hear',
        made: 'make',
      };
      const base = verbMap[pastVerb.toLowerCase()] || pastVerb;
      return `${modal} ${base}`;
    },
    message: 'Modal verbs (did, will, can, should) and "to" must be followed by the base form of the verb.',
    hindiExplanation: 'Did, Can, Will, Should या To के बाद क्रिया का पहला रूप (V1) आता है, भूतकाल (V2) नहीं (जैसे: did go, can see)।',
  },

  // 6. Perfect Tenses: "has went" -> "has gone"
  {
    id: 'perfect_participle',
    type: 'grammar',
    severity: 'error',
    title: 'Past Participle (V3)',
    pattern: /\b(has|have|had)\s+(went|saw|ate|wrote|took|gave|ran|spoke|broke|knew|did)\b/i,
    replacement: (match, aux, verb) => {
      const v3Map: Record<string, string> = {
        went: 'gone',
        saw: 'seen',
        ate: 'eaten',
        wrote: 'written',
        took: 'taken',
        gave: 'given',
        ran: 'run',
        spoke: 'spoken',
        broke: 'broken',
        knew: 'known',
        did: 'done',
      };
      const v3 = v3Map[verb.toLowerCase()] || verb;
      return `${aux} ${v3}`;
    },
    message: 'Has, Have, and Had must be followed by the past participle (V3) form.',
    hindiExplanation: 'Has, Have, Had के साथ हमेशा क्रिया का तीसरा रूप (V3 - e.g. gone, seen, written) आता है।',
  },

  // 7. Continuous Tense: "is play" -> "is playing"
  {
    id: 'continuous_ing_form',
    type: 'grammar',
    severity: 'error',
    title: 'Continuous Form (V-ing)',
    pattern: /\b(is|am|are|was|were)\s+(play|go|eat|write|walk|run|read|study|watch|cook|sing|dance)\b/i,
    replacement: (_match, aux, base) => {
      const lower = base.toLowerCase();
      const ing = lower.endsWith('e') && lower !== 'be' ? lower.slice(0, -1) + 'ing' : lower + 'ing';
      return `${aux} ${ing}`;
    },
    message: 'Helping verbs (is, am, are, was, were) expressing ongoing actions require the "-ing" continuous form.',
    hindiExplanation: 'चल रहे कार्य के लिए Helping Verb (is, am, are, was, were) के साथ क्रिया में ing जोड़ें।',
  },

  // 8. Pronoun subject case: "Him is" -> "He is", "Me went" -> "I went", "Them are" -> "They are"
  {
    id: 'pronoun_subject_case',
    type: 'grammar',
    severity: 'error',
    title: 'Subject Pronoun Case',
    pattern: /\b(him|her|them|me|us)\s+(is|are|am|was|were|has|have|went|said|did|know|thought|can|will|should)\b/i,
    replacement: (match, objPronoun, verb) => {
      const subjMap: Record<string, string> = {
        him: 'he',
        her: 'she',
        them: 'they',
        me: 'I',
        us: 'we',
      };
      const s = subjMap[objPronoun.toLowerCase()] || objPronoun;
      return `${s} ${verb}`;
    },
    message: 'Use subject pronouns (He, She, They, I, We) before verbs, not object pronouns (him, them, me).',
    hindiExplanation: 'वाक्य में कर्ता के स्थान पर He, She, They, I, We आता है, Him या Them नहीं (जैसे: He is, I went)।',
  },

  // 9. Article "a" before vowel sound
  {
    id: 'article_a_before_vowel',
    type: 'grammar',
    severity: 'error',
    title: 'Article (A vs An)',
    pattern: /\b(a)\s+(apple|egg|elephant|orange|umbrella|ice\s+cream|hour|honest|island|exam|engineer|artist|opportunity|accident)\b/i,
    replacement: (match, art, word) => `an ${word}`,
    message: 'Use "an" instead of "a" before words starting with vowel sounds (a, e, i, o, u, silent h).',
    hindiExplanation: 'स्वर ध्वनि (Vowel sound) से शुरू होने वाले शब्दों से पहले "an" का प्रयोग किया जाता है (जैसे: an apple, an hour)।',
  },

  // 10. Article "an" before consonant sound
  {
    id: 'article_an_before_consonant',
    type: 'grammar',
    severity: 'error',
    title: 'Article (An vs A)',
    pattern: /\b(an)\s+(book|pen|boy|girl|dog|cat|car|teacher|student|school|university|european|union|table|computer)\b/i,
    replacement: (match, art, word) => `a ${word}`,
    message: 'Use "a" instead of "an" before words starting with consonant sounds.',
    hindiExplanation: 'व्यंजन ध्वनि (Consonant sound) से शुरू होने वाले शब्दों से पहले "a" का प्रयोग किया जाता है (जैसे: a book, a university)।',
  },

  // 11. Double Negative: "don't have no" -> "don't have any"
  {
    id: 'double_negative',
    type: 'grammar',
    severity: 'warning',
    title: 'Double Negative',
    pattern: /\b(don't|doesn't|didn't|can't|couldn't|won't)\s+(have|see|know|want|find)\s+(no|nothing|nobody)\b/i,
    replacement: (match, neg, verb, noun) => {
      let pos = 'any';
      if (noun.toLowerCase() === 'nothing') pos = 'anything';
      if (noun.toLowerCase() === 'nobody') pos = 'anybody';
      return `${neg} ${verb} ${pos}`;
    },
    message: 'Avoid double negatives in standard English (e.g., use "don\'t have any" instead of "don\'t have no").',
    hindiExplanation: 'अंग्रेजी में एक वाक्य में दो नकारात्मक शब्द (don\'t + no) नहीं आते। "don\'t have any" का प्रयोग करें।',
  },

  // 12. Lowercase pronoun "i"
  {
    id: 'standalone_lowercase_i',
    type: 'capitalization',
    severity: 'error',
    title: 'Pronoun "I" Capitalization',
    pattern: /\b(i)(?!\.e\.)\b/,
    replacement: 'I',
    message: 'The pronoun "I" must always be capitalized.',
    hindiExplanation: 'अंग्रेजी में सर्वनाम "I" (मैं) हमेशा बड़े अक्षर (Capital letter) में लिखा जाता है।',
  },

  // 12b. Missing article in "take a bath" / "take a shower" / "for a walk"
  {
    id: 'missing_article_routine_phrase',
    type: 'grammar',
    severity: 'warning',
    title: 'Missing Article ("a")',
    pattern: /\b(take|have|takes|has)\s+(bath|shower)\b/i,
    replacement: '$1 a $2',
    message: 'Use the article "a" before singular countable activities (e.g., "take a bath", "take a shower").',
    hindiExplanation: '"bath" और "shower" से पहले "a" का प्रयोग करें (जैसे: "take a bath", "take a shower")।',
  },

  // 12c. Missing preposition "to" in "go to school / college / bed / sleep / work / office"
  {
    id: 'missing_preposition_go_to',
    type: 'grammar',
    severity: 'error',
    title: 'Missing Preposition ("to")',
    pattern: /\b(go|goes)\s+(school|college|office|bed|sleep|work|market)\b/i,
    replacement: '$1 to $2',
    message: 'Use "to" after "go/goes" before destinations (e.g., "go to school", "go to bed").',
    hindiExplanation: '"go" के बाद स्थान या स्थिति से पहले "to" का प्रयोग करें (जैसे: "go to school", "go to bed")।',
  },

  // 13. Confused Words: your vs you're
  {
    id: 'confused_your_youre',
    type: 'grammar',
    severity: 'warning',
    title: 'Word Choice (Your vs You\'re)',
    pattern: /\b(your)\s+(welcome|right|wrong|good|smart|coming|going|late|tired|ready)\b/i,
    replacement: (match, word, adj) => `you're ${adj}`,
    message: 'Use "you\'re" (you are) instead of possessive "your".',
    hindiExplanation: '"You are" के संक्षिप्त रूप के लिए "you\'re" का प्रयोग करें, संबंधवाचक "your" का नहीं।',
  },

  // 14. Confused Words: their vs there
  {
    id: 'confused_their_there',
    type: 'grammar',
    severity: 'warning',
    title: 'Word Choice (Their vs There)',
    pattern: /\b(their)\s+(is|are|was|were|will|can|has|have)\b/i,
    replacement: (match, word, verb) => `there ${verb}`,
    message: 'Use "there" to indicate existence or location, not possessive "their".',
    hindiExplanation: 'स्थान या अस्तित्व दर्शाने के लिए "there" का प्रयोग करें, "their" का अर्थ "उनका" होता है।',
  },

  // 15. Punctuation: Space before comma/period
  {
    id: 'space_before_punctuation',
    type: 'punctuation',
    severity: 'warning',
    title: 'Punctuation Spacing',
    pattern: /\s+([.,!?;:])/g,
    replacement: '$1',
    message: 'Do not put a space before punctuation marks.',
    hindiExplanation: 'विराम चिह्नों (कॉमा, पूर्ण विराम) से पहले स्पेस न छोड़ें।',
  },
];

// ── CONNECTING TRANSITIONAL WORDS LIST ──
const TRANSITIONAL_WORDS = [
  'furthermore',
  'moreover',
  'however',
  'therefore',
  'consequently',
  'in addition',
  'on the other hand',
  'nevertheless',
  'although',
  'in conclusion',
  'finally',
  'firstly',
  'secondly',
  'for example',
  'for instance',
  'as a result',
  'meanwhile',
  'in summary',
  'similarly',
  'additionally',
  'to summarize',
  'besides',
];

/**
 * Main Grammar & English Evaluator Engine
 * Analyzes submitted student writing, calculates accuracy score, detects issues,
 * and generates detailed performance analytics and corrections.
 */
export function evaluateEnglishText(text: string): WritingEvaluationReport {
  const trimmed = text.trim();
  const rawWords = trimmed.length > 0 ? trimmed.split(/\s+/).filter(Boolean) : [];
  const wordCount = rawWords.length;
  const charCount = trimmed.length;

  // Split into sentences
  const sentenceMatches = trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  const sentences = sentenceMatches ? sentenceMatches.map((s) => s.trim()).filter(Boolean) : [];
  const sentenceCount = sentences.length;
  const avgSentenceLength = sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0;

  // Vocabulary richness (Type-Token Ratio)
  const uniqueWords = new Set(rawWords.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const vocabularyRichness = wordCount > 0 ? Math.round((uniqueWords.size / wordCount) * 100) : 0;

  const detectedIssues: GrammarIssue[] = [];
  let correctedDraft = text;

  // 1. Check Spelling & Typos
  rawWords.forEach((rawW, wIdx) => {
    const cleanWord = rawW.toLowerCase().replace(/^[^\w]+|[^\w]+$/g, '');
    if (SPELLING_DICTIONARY[cleanWord]) {
      const correctSpelling = SPELLING_DICTIONARY[cleanWord];
      const startIdx = text.toLowerCase().indexOf(cleanWord);
      detectedIssues.push({
        id: `spell_${cleanWord}_${wIdx}`,
        type: 'spelling',
        severity: 'error',
        title: 'Spelling Mistake',
        message: `"${cleanWord}" appears to be misspelled. Did you mean "${correctSpelling}"?`,
        hindiExplanation: `"${cleanWord}" की सही स्पेलिंग "${correctSpelling}" है।`,
        originalText: cleanWord,
        suggestedReplacement: correctSpelling,
        startIndex: startIdx >= 0 ? startIdx : 0,
        endIndex: startIdx >= 0 ? startIdx + cleanWord.length : cleanWord.length,
        ruleId: 'spelling_dict_lookup',
        contextSnippet: `...${cleanWord}...`,
      });

      // Apply to corrected draft (case-preserving)
      const regex = new RegExp(`\\b${cleanWord}\\b`, 'gi');
      correctedDraft = correctedDraft.replace(regex, (m) => {
        if (m === m.toUpperCase()) return correctSpelling.toUpperCase();
        if (m[0] === m[0].toUpperCase()) return correctSpelling.charAt(0).toUpperCase() + correctSpelling.slice(1);
        return correctSpelling;
      });
    }
  });

  // 2. Check Pattern Rules (Grammar, Auxiliary Verbs, Articles, Cases)
  GRAMMAR_PATTERN_RULES.forEach((rule) => {
    let match: RegExpExecArray | null;
    const regex = new RegExp(rule.pattern.source, rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g');

    while ((match = regex.exec(text)) !== null) {
      const originalText = match[0];
      let replacementText = '';
      if (typeof rule.replacement === 'function') {
        replacementText = rule.replacement(match[0], match[1] || '', match[2] || '');
      } else {
        replacementText = originalText.replace(rule.pattern, rule.replacement as string);
      }

      // Avoid duplicate issues on exact same span
      const existing = detectedIssues.find(
        (i) => i.startIndex === match!.index && i.originalText === originalText
      );
      if (!existing && replacementText && replacementText !== originalText) {
        detectedIssues.push({
          id: `${rule.id}_${match.index}`,
          type: rule.type,
          severity: rule.severity,
          title: rule.title,
          message: rule.message,
          hindiExplanation: rule.hindiExplanation,
          originalText,
          suggestedReplacement: replacementText,
          startIndex: match.index,
          endIndex: match.index + originalText.length,
          ruleId: rule.id,
          contextSnippet: text.substring(Math.max(0, match.index - 15), Math.min(text.length, match.index + originalText.length + 15)),
        });

        correctedDraft = correctedDraft.replace(originalText, replacementText);
      }
    }
  });

  // 3. Check Sentence Capitalization
  sentences.forEach((sentence) => {
    if (sentence.length > 0 && /^[a-z]/.test(sentence)) {
      const firstLetter = sentence.charAt(0);
      const startIdx = text.indexOf(sentence);
      detectedIssues.push({
        id: `cap_first_${startIdx}`,
        type: 'capitalization',
        severity: 'warning',
        title: 'Capitalize First Word',
        message: 'Sentences must begin with a capital letter.',
        hindiExplanation: 'प्रत्येक वाक्य का पहला अक्षर हमेशा कैपिटल (बड़ा) होना चाहिए।',
        originalText: firstLetter,
        suggestedReplacement: firstLetter.toUpperCase(),
        startIndex: startIdx,
        endIndex: startIdx + 1,
        ruleId: 'sentence_capitalization',
        contextSnippet: sentence.substring(0, 20) + '...',
      });

      correctedDraft = correctedDraft.replace(sentence, firstLetter.toUpperCase() + sentence.slice(1));
    }
  });

  // 4. Missing End Punctuation Check
  if (trimmed.length > 0 && !/[.!?]$/.test(trimmed)) {
    detectedIssues.push({
      id: 'punct_missing_end',
      type: 'punctuation',
      severity: 'warning',
      title: 'Missing End Punctuation',
      message: 'Sentence or paragraph is missing a concluding full stop, exclamation mark, or question mark.',
      hindiExplanation: 'वाक्य या अनुच्छेद के अंत में पूर्ण विराम (.) अवश्य लगाएं।',
      originalText: trimmed.slice(-1),
      suggestedReplacement: trimmed.slice(-1) + '.',
      startIndex: trimmed.length - 1,
      endIndex: trimmed.length,
      ruleId: 'missing_period',
      contextSnippet: '...' + trimmed.slice(-15) + '.',
    });
    correctedDraft = correctedDraft + '.';
  }

  // Count categorized issues
  const grammarErrors = detectedIssues.filter((i) => i.type === 'grammar').length;
  const spellingErrors = detectedIssues.filter((i) => i.type === 'spelling').length;
  const punctuationErrors = detectedIssues.filter((i) => i.type === 'punctuation').length;
  const capitalizationErrors = detectedIssues.filter((i) => i.type === 'capitalization').length;
  const totalErrors = detectedIssues.length;

  // 5. Score Calculation (Max 100)
  // Grammar Score (Max 25): deductions for grammar issues
  const grammarScore = Math.max(0, 25 - grammarErrors * 5);

  // Spelling Score (Max 25): deductions for spelling issues
  const spellingScore = Math.max(0, 25 - spellingErrors * 4);

  // Punctuation & Capitalization Score (Max 20)
  const punctuationScore = Math.max(0, 20 - (punctuationErrors + capitalizationErrors) * 3);

  // Vocabulary Score (Max 15): based on vocabulary richness
  let vocabularyScore = 10;
  if (vocabularyRichness >= 65 && wordCount >= 30) vocabularyScore = 15;
  else if (vocabularyRichness >= 50 && wordCount >= 20) vocabularyScore = 13;
  else if (wordCount > 10) vocabularyScore = 11;

  // Fluency & Transitions Score (Max 15): presence of connectors
  let connectorsFound = 0;
  const lowerFull = trimmed.toLowerCase();
  TRANSITIONAL_WORDS.forEach((tw) => {
    if (new RegExp(`\\b${tw}\\b`, 'i').test(lowerFull)) {
      connectorsFound++;
    }
  });
  let fluencyScore = 8;
  if (connectorsFound >= 3) fluencyScore = 15;
  else if (connectorsFound >= 2) fluencyScore = 13;
  else if (connectorsFound >= 1) fluencyScore = 11;
  else if (wordCount >= 30) fluencyScore = 9;

  const overallScore = Math.min(
    100,
    Math.max(
      wordCount === 0 ? 0 : 25,
      grammarScore + spellingScore + punctuationScore + vocabularyScore + fluencyScore
    )
  );

  // Accuracy Percentage: accuracy of words written
  let accuracyPercentage = 100;
  if (wordCount > 0) {
    const errorRatio = totalErrors / Math.max(wordCount, 10);
    accuracyPercentage = Math.max(10, Math.round((1 - Math.min(errorRatio, 0.9)) * 100));
  } else {
    accuracyPercentage = 0;
  }

  // CEFR Level & Grade mapping
  let cefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' = 'B1';
  let grade = 'B';
  let gradeLabel = 'Good (संतोषजनक)';

  if (overallScore >= 90) {
    cefrLevel = 'C1';
    grade = 'A+';
    gradeLabel = 'Exceptional & Fluent (उत्कृष्ट)';
  } else if (overallScore >= 78) {
    cefrLevel = 'B2';
    grade = 'A';
    gradeLabel = 'Proficient (बहुत अच्छा)';
  } else if (overallScore >= 60) {
    cefrLevel = 'B1';
    grade = 'B';
    gradeLabel = 'Intermediate (संतोषजनक कार्य)';
  } else if (overallScore >= 45) {
    cefrLevel = 'A2';
    grade = 'C';
    gradeLabel = 'Elementary (सुधार की आवश्यकता)';
  } else {
    cefrLevel = 'A1';
    grade = 'D';
    gradeLabel = 'Beginner (पुनः अभ्यास करें)';
  }

  // 6. Strengths, Weak Areas & Recommendations
  const strengths: string[] = [];
  const weakAreas: string[] = [];
  const recommendations: string[] = [];

  if (wordCount >= 50) strengths.push(`Expressive length with ${wordCount} words written.`);
  if (grammarErrors === 0 && wordCount > 15) strengths.push('Flawless subject-verb agreement and verb conjugation.');
  if (spellingErrors === 0 && wordCount > 15) strengths.push('High spelling accuracy across all sentences.');
  if (connectorsFound >= 2) strengths.push(`Good use of transitional connectors (${connectorsFound} detected) ensuring smooth flow.`);
  if (vocabularyRichness >= 60) strengths.push('Diverse and mature vocabulary usage.');

  if (strengths.length === 0 && wordCount > 0) {
    strengths.push('Good sincere effort in attempting this writing exercise.');
  }

  if (grammarErrors > 0) weakAreas.push(`${grammarErrors} grammar / subject-verb agreement issue(s) detected.`);
  if (spellingErrors > 0) weakAreas.push(`${spellingErrors} misspelled word(s) identified.`);
  if (capitalizationErrors > 0) weakAreas.push('Inconsistent capitalization at the beginning of sentences or with the pronoun "I".');
  if (punctuationErrors > 0) weakAreas.push('Missing or incorrectly spaced punctuation marks.');
  if (connectorsFound === 0 && wordCount >= 30) weakAreas.push('Lack of transitional linking words (e.g. however, therefore, in addition).');

  if (weakAreas.length === 0 && wordCount > 0) {
    weakAreas.push('No significant linguistic weaknesses found in this submission.');
  }

  // Recommendations
  if (grammarErrors > 0) {
    recommendations.push('Review 3rd person singular verb rules (He/She/It takes -s/-es; e.g. "He plays", "She writes").');
  }
  if (spellingErrors > 0) {
    recommendations.push('Double-check high-frequency words such as "grammar", "writing", "friend", and "definitely".');
  }
  if (connectorsFound < 2) {
    recommendations.push('Enrich paragraph structure by adding transition words like "Furthermore", "In addition", and "However".');
  }
  recommendations.push('Always read your written response aloud once before final submission to catch rhythm and punctuation slips.');

  // Hindi summary of the evaluation
  const hindiSummary =
    totalErrors === 0 && wordCount > 0
      ? `शानदार! आपके लिखे पाठ में कोई व्याकरण या स्पेलिंग की त्रुटि नहीं पाई गई। आपकी सटीकता (Accuracy) ${accuracyPercentage}% है।`
      : `इस पाठ में ${totalErrors} सुधार बिंदु मिले हैं (${grammarErrors} व्याकरण, ${spellingErrors} वर्तनी/स्पेलिंग)। आपकी समग्र सटीकता ${accuracyPercentage}% (ग्रेड: ${grade}) है।`;

  return {
    overallScore,
    accuracyPercentage,
    cefrLevel,
    grade,
    gradeLabel,
    stats: {
      wordCount,
      charCount,
      sentenceCount,
      avgSentenceLength,
      vocabularyRichness,
      errorCount: totalErrors,
      grammarErrors,
      spellingErrors,
      punctuationErrors,
      capitalizationErrors,
    },
    scoreBreakdown: {
      grammarScore,
      spellingScore,
      punctuationScore,
      vocabularyScore,
      fluencyScore,
    },
    issues: detectedIssues,
    strengths,
    weakAreas,
    recommendations,
    correctedText: correctedDraft,
    hindiSummary,
  };
}

