// Offline Grammar & English Accuracy Checker Engine for Language Lab
// 100% Client-side and offline - requires no internet or external API.
// Evaluates grammar rules, subject-verb agreement, verb tenses, spelling, capitalization, punctuation, and lexical richness.

import {
  OFFLINE_ENGLISH_WORDS,
  SPELLING_DICTIONARY,
  findOfflineSpellingSuggestion,
  isOfflineValidWord,
} from './offlineDictionary';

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
  // 1a. Subject-Verb Agreement: Singular Noun / Noun Phrase with "are" / "were" (e.g. "my school are good" -> "my school is good")
  {
    id: 'sva_singular_noun_are',
    type: 'grammar',
    severity: 'error',
    title: 'Subject-Verb Agreement (Singular Noun)',
    pattern: /\b(my|the|this|that|his|her|our|its|a|an)\s+([a-zA-Z]+)\s+(are|were)\b/i,
    replacement: (_match, determiner, noun, verb) => {
      const lowerNoun = noun.toLowerCase();
      // If it ends in 's' but not 'ss' or special singular like 'bus', it's plural (e.g. 'friends are' is correct)
      const isSingular = !lowerNoun.endsWith('s') || lowerNoun.endsWith('ss') || ['bus', 'gas', 'lens'].includes(lowerNoun);
      if (isSingular) {
        return `${determiner} ${noun} ${verb.toLowerCase() === 'are' ? 'is' : 'was'}`;
      }
      return _match;
    },
    message: 'A singular noun takes "is" or "was", not "are" or "were" (e.g., "my school is good", "the book is interesting").',
    hindiExplanation: 'एकवचन संज्ञा (singular noun) के साथ "is" या "was" का प्रयोग होता है, "are" या "were" नहीं (जैसे: "my school is good")।',
  },

  // 1b. Subject-Verb Agreement: Standalone Abstract / Uncountable / Common Nouns with "are" / "were"
  {
    id: 'sva_abstract_noun_are',
    type: 'grammar',
    severity: 'error',
    title: 'Subject-Verb Agreement (Uncountable/Singular Noun)',
    pattern: /(?<!\b(?:my|the|this|that|his|her|our|its|a|an)\s+)\b(school|education|friendship|environment|knowledge|water|information|music|money|weather|life|honesty|health|nature|pollution|traffic|internet|technology|homework|furniture|scenery|luggage)\s+(are|were)\b/i,
    replacement: (_match, noun, verb) => `${noun} ${verb.toLowerCase() === 'are' ? 'is' : 'was'}`,
    message: 'Uncountable and singular abstract nouns take singular verbs ("is" / "was").',
    hindiExplanation: 'Education, friendship, environment आदि एकवचन/अगणनीय संज्ञाओं के साथ "is" का प्रयोग करें।',
  },

  // 1c. Subject-Verb Agreement: Plural Nouns with "is" / "was" / "has"
  {
    id: 'sva_plural_noun_is',
    type: 'grammar',
    severity: 'error',
    title: 'Plural Subject-Verb Agreement ("are" / "were")',
    pattern: /\b(my|the|these|those|our|their|many|few|all|some|two|three|four|five)\s+([a-zA-Z]+(?:s|es)|children|people|men|women|teeth|feet)\s+(is|was|has)\b/i,
    replacement: (_match, det, noun, verb) => {
      const lowerNoun = noun.toLowerCase();
      if (lowerNoun.endsWith('ss') || ['bus', 'gas', 'lens'].includes(lowerNoun)) {
        return _match; // Actually singular
      }
      const v = verb.toLowerCase();
      const rep = v === 'has' ? 'have' : v === 'is' ? 'are' : 'were';
      return `${det} ${noun} ${rep}`;
    },
    message: 'Plural nouns take "are", "were", or "have" (e.g., "my friends are", "the students have").',
    hindiExplanation: 'बहुवचन संज्ञा के साथ "are", "were" या "have" का प्रयोग करें।',
  },

  // 1d. Collocation: "do friendship" -> "value friendship" / "make friends"
  {
    id: 'collocation_do_friendship',
    type: 'grammar',
    severity: 'error',
    title: 'Unnatural Collocation ("do friendship")',
    pattern: /\b(do|doing|did|does)\s+friendship\b/i,
    replacement: (_match, verb) => {
      const v = verb.toLowerCase();
      if (v === 'doing') return 'making friends';
      if (v === 'did') return 'made friends';
      return 'value friendship';
    },
    message: 'In English, we say "value friendship", "cherish friendship", or "make friends" rather than "do friendship".',
    hindiExplanation: 'अंग्रेजी में "do friendship" अशुद्ध है; इसके स्थान पर "value friendship" (दोस्ती को महत्व देना) या "make friends" का प्रयोग करें।',
  },

  // 1e. Missing Article before "environment"
  {
    id: 'missing_article_environment',
    type: 'grammar',
    severity: 'error',
    title: 'Missing Article ("the environment")',
    pattern: /\b(keep|protect|save|clean|pollute|harm|destroy|conserve|preserve)\s+(environment)\b/i,
    replacement: (_match, verb, noun) => `${verb} the ${noun}`,
    message: 'The noun "environment" typically takes the definite article "the" (e.g., "keep the environment clean").',
    hindiExplanation: '"environment" से पहले definite article "the" का प्रयोग किया जाता है (जैसे: "keep the environment clean")।',
  },

  // 1f. Subject-Verb Agreement: He/She/It with plural verbs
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

  // 1g. Subject-Verb Agreement: I/We/You/They with -s/-es verb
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

  // 1h. Unnecessary am/is/are before routine verb
  {
    id: 'present_simple_wrong_be_aux',
    type: 'grammar',
    severity: 'error',
    title: 'Unnecessary "am / is / are" Before Routine Verb',
    pattern: /\b(I|we|you|they)\s+(?:am|are)\s+(wake|get|brush|wash|eat|drink|go|sleep|study|take|play|walk|cook|bathe|comb)\b/i,
    replacement: (_match, subj, verb) => `${subj === 'i' ? 'I' : subj} ${verb.toLowerCase()}`,
    message: 'Do not use "am" or "are" before a base Simple Present routine verb (write "I wake up", not "I am wake up").',
    hindiExplanation: 'दैनिक दिनचर्या (Simple Present) में मुख्य क्रिया से पहले "am" या "are" नहीं लगाते (जैसे: "I go to school")।',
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

  // 5. Modal verbs followed by past tense: e.g. "did went" -> "did go"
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
    hindiExplanation: 'Did, Can, Will, Should या To के बाद क्रिया का पहला रूप (V1) आता है, भूतकाल (V2) नहीं।',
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

  // 8. Pronoun subject case: "Him is" -> "He is", "Me went" -> "I went"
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
    hindiExplanation: 'वाक्य में कर्ता के स्थान पर He, She, They, I, We आता है, Him या Them नहीं।',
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
    hindiExplanation: 'स्वर ध्वनि (Vowel sound) से शुरू होने वाले शब्दों से पहले "an" का प्रयोग किया जाता है।',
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
    hindiExplanation: 'व्यंजन ध्वनि (Consonant sound) से शुरू होने वाले शब्दों से पहले "a" का प्रयोग किया जाता है।',
  },

  // 11. Double Negative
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
    hindiExplanation: 'अंग्रेजी में एक वाक्य में दो नकारात्मक शब्द नहीं आते। "don\'t have any" का प्रयोग करें।',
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

  // 13. Missing article in routine phrases
  {
    id: 'missing_article_routine_phrase',
    type: 'grammar',
    severity: 'warning',
    title: 'Missing Article ("a")',
    pattern: /\b(take|have|takes|has)\s+(bath|shower)\b/i,
    replacement: (_match, verb, noun) => `${verb} a ${noun}`,
    message: 'Use the article "a" before singular countable activities (e.g., "take a bath", "take a shower").',
    hindiExplanation: '"bath" और "shower" से पहले "a" का प्रयोग करें (जैसे: "take a bath")।',
  },

  // 14. Missing preposition "to" in "go to school / college / bed"
  {
    id: 'missing_preposition_go_to',
    type: 'grammar',
    severity: 'error',
    title: 'Missing Preposition ("to")',
    pattern: /\b(go|goes)\s+(school|college|office|bed|sleep|work|market)\b/i,
    replacement: (_match, verb, noun) => `${verb} to ${noun}`,
    message: 'Use "to" after "go/goes" before destinations (e.g., "go to school", "go to bed").',
    hindiExplanation: '"go" के बाद स्थान या स्थिति से पहले "to" का प्रयोग करें (जैसे: "go to school")।',
  },

  // 15. Confused Words: your vs you're
  {
    id: 'confused_your_youre',
    type: 'grammar',
    severity: 'warning',
    title: 'Word Choice (Your vs You\'re)',
    pattern: /\b(your)\s+(welcome|right|wrong|good|smart|coming|going|late|tired|ready)\b/i,
    replacement: (match, word, adj) => `you're ${adj}`,
    message: 'Use "you\'re" (you are) instead of possessive "your".',
    hindiExplanation: '"You are" के संक्षिप्त रूप के लिए "you\'re" का प्रयोग करें।',
  },

  // 16. Confused Words: their vs there
  {
    id: 'confused_their_there',
    type: 'grammar',
    severity: 'warning',
    title: 'Word Choice (Their vs There)',
    pattern: /\b(their)\s+(is|are|was|were|will|can|has|have)\b/i,
    replacement: (match, word, verb) => `there ${verb}`,
    message: 'Use "there" to indicate existence or location, not possessive "their".',
    hindiExplanation: 'स्थान या अस्तित्व दर्शाने के लिए "there" का प्रयोग करें।',
  },

  // 17. Punctuation: Space before punctuation mark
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

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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

  // Split into sentences / lines
  const rawLines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sentenceMatches = trimmed.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
  const sentences = sentenceMatches ? sentenceMatches.map((s) => s.trim()).filter(Boolean) : [];
  const sentenceCount = Math.max(sentences.length, rawLines.length);
  const avgSentenceLength = sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0;

  // Vocabulary richness (Type-Token Ratio)
  const uniqueWords = new Set(rawWords.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const vocabularyRichness = wordCount > 0 ? Math.round((uniqueWords.size / wordCount) * 100) : 0;

  const detectedIssues: GrammarIssue[] = [];

  // 1. Check Spelling & Typos (Comprehensive Offline Dictionary + Fuzzy Edit Distance)
  const wordTokenRegex = /\b[A-Za-z]+(?:'[A-Za-z]+)?\b/g;
  let wordMatch: RegExpExecArray | null;

  while ((wordMatch = wordTokenRegex.exec(text)) !== null) {
    const rawWord = wordMatch[0];
    const startIndex = wordMatch.index;
    const endIndex = startIndex + rawWord.length;

    // Skip 1-letter words ('a', 'I' etc.)
    if (rawWord.length < 2) continue;

    const suggestion = findOfflineSpellingSuggestion(rawWord);
    if (suggestion && suggestion.toLowerCase() !== rawWord.toLowerCase()) {
      // Preserve uppercase or titlecase
      let formattedSuggestion = suggestion;
      if (rawWord === rawWord.toUpperCase()) {
        formattedSuggestion = suggestion.toUpperCase();
      } else if (rawWord[0] === rawWord[0].toUpperCase()) {
        formattedSuggestion = suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
      }

      // Avoid duplicate issue on the same token span
      const existing = detectedIssues.find(
        (i) => i.startIndex === startIndex && i.originalText === rawWord
      );

      if (!existing) {
        detectedIssues.push({
          id: `spell_${rawWord}_${startIndex}`,
          type: 'spelling',
          severity: 'error',
          title: 'Spelling Mistake',
          message: `"${rawWord}" appears to be misspelled. Did you mean "${formattedSuggestion}"?`,
          hindiExplanation: `"${rawWord}" की सही वर्तनी (Spelling) "${formattedSuggestion}" है।`,
          originalText: rawWord,
          suggestedReplacement: formattedSuggestion,
          startIndex,
          endIndex,
          ruleId: 'offline_spell_check',
          contextSnippet: text.substring(Math.max(0, startIndex - 15), Math.min(text.length, endIndex + 15)),
        });
      }
    }
  }

  // 2. Check Pattern Rules (Grammar, Auxiliary Verbs, Articles, Cases, Collocations)
  GRAMMAR_PATTERN_RULES.forEach((rule) => {
    let match: RegExpExecArray | null;
    const regex = new RegExp(
      rule.pattern.source,
      rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g'
    );

    while ((match = regex.exec(text)) !== null) {
      const originalText = match[0];
      let replacementText = '';
      if (typeof rule.replacement === 'function') {
        replacementText = rule.replacement(match[0], match[1] || '', match[2] || '', match[3] || '');
      } else {
        replacementText = originalText.replace(rule.pattern, rule.replacement as string);
      }

      // Avoid duplicate issues on overlapping span
      const existing = detectedIssues.find(
        (i) => Math.abs(i.startIndex - match!.index) < 3 && i.originalText.includes(originalText)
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
          contextSnippet: text.substring(
            Math.max(0, match.index - 15),
            Math.min(text.length, match.index + originalText.length + 15)
          ),
        });
      }
    }
  });

  // 3. Check Sentence & Line Capitalization & Punctuation
  // Handles both labeled lines ("School: my school are good") and standard paragraphs
  rawLines.forEach((line) => {
    const colonIdx = line.indexOf(':');
    let targetSentence = line;
    let offset = 0;

    if (colonIdx >= 0) {
      targetSentence = line.slice(colonIdx + 1).trim();
      offset = line.indexOf(targetSentence);
    } else {
      targetSentence = line.trim();
      offset = line.indexOf(targetSentence);
    }

    if (targetSentence.length > 0) {
      // Check first letter capitalization
      if (/^[a-z]/.test(targetSentence)) {
        const firstChar = targetSentence.charAt(0);
        const sentenceStartInText = text.indexOf(line) + (offset >= 0 ? offset : 0);

        detectedIssues.push({
          id: `cap_line_${sentenceStartInText}`,
          type: 'capitalization',
          severity: 'warning',
          title: 'Capitalize First Word',
          message: `Sentences must begin with a capital letter ("${firstChar.toUpperCase()}" instead of "${firstChar}").`,
          hindiExplanation: 'प्रत्येक वाक्य का पहला अक्षर हमेशा कैपिटल (बड़ा) होना चाहिए।',
          originalText: firstChar,
          suggestedReplacement: firstChar.toUpperCase(),
          startIndex: sentenceStartInText,
          endIndex: sentenceStartInText + 1,
          ruleId: 'line_capitalization',
          contextSnippet: targetSentence.substring(0, 20) + '...',
        });
      }

      // Check missing end punctuation for complete lines
      if (!/[.!?]$/.test(targetSentence) && targetSentence.split(/\s+/).length >= 3) {
        const lineEndInText = text.indexOf(line) + line.length;
        detectedIssues.push({
          id: `punct_line_end_${lineEndInText}`,
          type: 'punctuation',
          severity: 'warning',
          title: 'Missing End Punctuation',
          message: 'Sentence is missing a concluding full stop (.).',
          hindiExplanation: 'वाक्य के अंत में पूर्ण विराम (.) अवश्य लगाएं।',
          originalText: targetSentence.slice(-1),
          suggestedReplacement: targetSentence.slice(-1) + '.',
          startIndex: lineEndInText - 1,
          endIndex: lineEndInText,
          ruleId: 'missing_line_period',
          contextSnippet: '...' + targetSentence.slice(-15) + '.',
        });
      }
    }
  });

  // 4. Construct clean correctedDraft line by line
  const correctedLines = text.split(/\r?\n/).map((line) => {
    const colonIdx = line.indexOf(':');
    let prefix = '';
    let body = line;
    if (colonIdx >= 0) {
      prefix = line.slice(0, colonIdx + 1) + ' ';
      body = line.slice(colonIdx + 1).trim();
    } else {
      body = line.trim();
    }
    if (!body) return line;

    // 1. Apply Pattern Rules to body
    GRAMMAR_PATTERN_RULES.forEach((rule) => {
      const regex = new RegExp(
        rule.pattern.source,
        rule.pattern.flags.includes('g') ? rule.pattern.flags : rule.pattern.flags + 'g'
      );
      body = body.replace(regex, (...args) => {
        if (typeof rule.replacement === 'function') {
          return rule.replacement(args[0], args[1] || '', args[2] || '', args[3] || '');
        }
        return rule.replacement as string;
      });
    });

    // 2. Apply Spelling corrections to body
    detectedIssues
      .filter((i) => i.type === 'spelling')
      .forEach((spellIssue) => {
        const tokenRegex = new RegExp(`\\b${escapeRegex(spellIssue.originalText)}\\b`, 'g');
        body = body.replace(tokenRegex, spellIssue.suggestedReplacement);
      });

    // 3. Capitalize standalone 'i'
    body = body.replace(/\b(i)\b/g, 'I');

    // 4. Capitalize first letter of sentence/body
    if (/^[a-z]/.test(body)) {
      body = body.charAt(0).toUpperCase() + body.slice(1);
    }

    // 5. Add concluding period if missing
    if (!/[.!?]$/.test(body) && body.split(/\s+/).length >= 2) {
      body = body + '.';
    }

    return prefix + body;
  });

  const correctedDraft = correctedLines.join('\n');

  // Count categorized issues
  const grammarErrors = detectedIssues.filter((i) => i.type === 'grammar').length;
  const spellingErrors = detectedIssues.filter((i) => i.type === 'spelling').length;
  const punctuationErrors = detectedIssues.filter((i) => i.type === 'punctuation').length;
  const capitalizationErrors = detectedIssues.filter((i) => i.type === 'capitalization').length;
  const totalErrors = detectedIssues.length;

  // 4. Score Calculation (Max 100)
  // Deductions must genuinely reflect writing errors
  const grammarScore = Math.max(0, 25 - grammarErrors * 6);
  const spellingScore = Math.max(0, 25 - spellingErrors * 6);
  const punctuationScore = Math.max(0, 20 - (punctuationErrors + capitalizationErrors) * 2.5);

  // Vocabulary Score (Max 15): based on vocabulary richness
  let vocabularyScore = 10;
  if (vocabularyRichness >= 65 && wordCount >= 30) vocabularyScore = 15;
  else if (vocabularyRichness >= 50 && wordCount >= 20) vocabularyScore = 12;
  else if (wordCount > 10) vocabularyScore = 10;
  else vocabularyScore = Math.min(10, wordCount);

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

  const rawSum = grammarScore + spellingScore + punctuationScore + vocabularyScore + fluencyScore;
  const overallScore = Math.min(
    100,
    Math.max(wordCount === 0 ? 0 : 20, Math.round(rawSum))
  );

  // Accuracy Percentage: percentage of error-free words
  let accuracyPercentage = 100;
  if (wordCount > 0) {
    const errorImpact =
      (grammarErrors * 2 + spellingErrors * 2 + capitalizationErrors + punctuationErrors) /
      Math.max(wordCount, 8);
    accuracyPercentage = Math.max(10, Math.min(100, Math.round((1 - Math.min(errorImpact, 0.9)) * 100)));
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
    gradeLabel = 'Intermediate (मध्यम कार्य)';
  } else if (overallScore >= 45) {
    cefrLevel = 'A2';
    grade = 'C';
    gradeLabel = 'Elementary (सुधार की आवश्यकता)';
  } else {
    cefrLevel = 'A1';
    grade = 'D';
    gradeLabel = 'Beginner (पुनः अभ्यास करें)';
  }

  // 5. Strengths, Weak Areas & Recommendations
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
    recommendations.push('Review subject-verb agreement: singular nouns take "is" / "was" (e.g. "my school is good", "education is key").');
  }
  if (spellingErrors > 0) {
    recommendations.push('Double-check spelling of descriptive adjectives like "beautiful" and nouns like "environment".');
  }
  if (capitalizationErrors > 0) {
    recommendations.push('Remember to capitalize the pronoun "I" and the first letter of each sentence.');
  }
  if (punctuationErrors > 0) {
    recommendations.push('Always finish every complete sentence with a period (.).');
  }
  if (connectorsFound < 2 && wordCount >= 20) {
    recommendations.push('Enrich paragraph structure by adding transition words like "Furthermore", "In addition", and "However".');
  }

  // Hindi summary of the evaluation
  const hindiSummary =
    totalErrors === 0 && wordCount > 0
      ? `शानदार! आपके लिखे पाठ में कोई व्याकरण या स्पेलिंग की त्रुटि नहीं पाई गई। आपकी सटीकता (Accuracy) ${accuracyPercentage}% है।`
      : `इस पाठ में ${totalErrors} सुधार बिंदु मिले हैं (${grammarErrors} व्याकरण, ${spellingErrors} वर्तनी/स्पेलिंग, ${capitalizationErrors} कैपिटलाइज़ेशन)। आपकी समग्र सटीकता ${accuracyPercentage}% (ग्रेड: ${grade}) है।`;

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
