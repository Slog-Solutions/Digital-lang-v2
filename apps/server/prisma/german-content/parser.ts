import AdmZip from 'adm-zip';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  hashOf,
  mediaKeyOf,
  type BundleAssessment,
  type BundleBlock,
  type BundleExercise,
  type BundleMedia,
  type BundleQuestion,
  type BundleVocabulary,
  type JsonObject,
} from '../learning-content/bundle-types';

export interface GermanModuleDefinition {
  key: string;
  levelKey: string;
  title: string;
  description: string;
  skill: string;
  sortOrder: number;
  objectives: string[];
}

export interface GermanCurriculumMappingEntry {
  sourceFilename: string;
  cefr: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  cefrRange: string;
  levelKey: string;
  moduleKey: string;
  lessonKey: string;
  lessonOrder: number;
  skills: string[];
  topic: string;
  confidence: 'HIGH' | 'MEDIUM';
  classificationReason: string;
}

export interface ScannedSourceFile {
  filename: string;
  relativePath: string;
  ext: string;
  sizeBytes: number;
  sha256: string;
  buffer: Buffer;
  supported: boolean;
  empty: boolean;
  corruptedReason: string | null;
  duplicateOf: string | null;
}

export interface SourceScanResult {
  sourceType: 'zip' | 'directory';
  sourcePath: string;
  archiveSha256: string | null;
  files: ScannedSourceFile[];
  rejectedEntries: Array<{ entry: string; reason: string }>;
}

export interface ParsedLessonSection {
  id: string;
  kind: 'prose' | 'table' | 'dialogue' | 'reading' | 'translation_practice' | 'callout' | 'examples';
  heading: string;
  paragraphsEn: string[];
  paragraphsHi: string[];
  items: string[];
  table?: { headers: string[]; rows: string[][] };
  dialogue?: Array<{ speaker: string; german: string; english?: string; hindi?: string }>;
  reading?: {
    title: string;
    german: string[];
    english: string[];
    hindi: string[];
    questions: string[];
  };
  prompts?: Array<{ index: number; prompt: string; answer: string | null }>;
  answerKeyMissing?: boolean;
}

export interface ParsedGermanLessonBlock {
  schemaVersion: 1;
  title: string;
  subtitle: string | null;
  cefr: string;
  cefrRange: string;
  topic: string;
  skills: string[];
  objectives: string[];
  introEn: string[];
  introHi: string[];
  sections: ParsedLessonSection[];
  strippedArtifacts: Array<{ line: number; value: string; reason: string }>;
  sourceFilename: string;
  sourceSha256: string;
  sourceSizeBytes: number;
  answerKeyStatus: 'MISSING_IN_SOURCE' | 'PRESENT' | 'PARTIAL';
}

export interface ParsedMcqQuiz {
  title: string;
  instructions: string | null;
  answerKeyStatus: 'MISSING_IN_SOURCE' | 'PRESENT' | 'PARTIAL';
  questions: BundleQuestion[];
}

export interface ParsedGermanDocument {
  file: ScannedSourceFile;
  mapping: GermanCurriculumMappingEntry;
  lessonBlock: ParsedGermanLessonBlock;
  quiz: ParsedMcqQuiz | null;
  vocabulary: BundleVocabulary[];
  block: BundleBlock;
  exercise: BundleExercise | null;
  assessment: Omit<BundleAssessment, 'status' | 'sortOrder'> | null;
  media: BundleMedia;
  warnings: string[];
}

export const GERMAN_LEVEL_DESCRIPTIONS: Record<
  string,
  { code: string; kind: string; cefr: string | null; title: string; sidebarLabel: string; tag: string; description: string; iconKey: string }
> = {
  '00_COURSE_INTRODUCTION': {
    code: 'introduction',
    kind: 'INTRO',
    cefr: null,
    title: 'Course Introduction',
    sidebarLabel: '00 Course Introduction',
    tag: 'Course Guide',
    description: 'Course overview, German language background, CEFR structure, and learning path.',
    iconKey: 'intro',
  },
  '01_A1_BEGINNER': {
    code: 'a1',
    kind: 'CEFR',
    cefr: 'A1',
    title: 'A1 Beginner',
    sidebarLabel: '01 A1 Beginner',
    tag: 'CEFR A1',
    description: 'Foundational German: alphabet, pronunciation, greetings, self-introduction, numbers, and nouns with gender.',
    iconKey: 'a1',
  },
  '02_A2_ELEMENTARY': {
    code: 'a2',
    kind: 'CEFR',
    cefr: 'A2',
    title: 'A2 Elementary',
    sidebarLabel: '02 A2 Elementary',
    tag: 'CEFR A2',
    description: 'Elementary German: daily vocabulary, Akkusativ & Dativ cases, verbs, tenses (Perfekt/Präteritum), and real-life conversations.',
    iconKey: 'a2',
  },
  '03_B1_INTERMEDIATE': {
    code: 'b1',
    kind: 'CEFR',
    cefr: 'B1',
    title: 'B1 Intermediate',
    sidebarLabel: '03 B1 Intermediate',
    tag: 'CEFR B1',
    description: 'Intermediate German: thematic communication vocabulary, tenses (Präteritum, Plusquamperfekt, Futur I), clauses, adjective declensions, and passive voice.',
    iconKey: 'b1',
  },
};

export const GERMAN_MODULES: GermanModuleDefinition[] = [
  {
    key: '00_mod_overview',
    levelKey: '00_COURSE_INTRODUCTION',
    title: 'Course Overview & German Introduction',
    description: 'Understand the German language, CEFR progression, and course learning components.',
    skill: 'orientation',
    sortOrder: 0,
    objectives: [
      'Explore the CEFR roadmap and course assessment structure.',
      'Learn where German is spoken and key characteristics of the language.',
    ],
  },
  {
    key: '01_mod_foundations',
    levelKey: '01_A1_BEGINNER',
    title: 'Alphabet, Greetings & Self-Introduction',
    description: 'Master German sounds, umlauts, greetings, polite expressions, and introducing yourself.',
    skill: 'foundations',
    sortOrder: 0,
    objectives: [
      'Pronounce the 26 letters plus Ä, Ö, Ü, and ß accurately.',
      'Greet others politely and share basic personal details.',
    ],
  },
  {
    key: '01_mod_numbers_nouns',
    levelKey: '01_A1_BEGINNER',
    title: 'Numbers & Nouns',
    description: 'Count in German and learn noun genders (der, die, das) and plural forms.',
    skill: 'vocabulary',
    sortOrder: 1,
    objectives: [
      'Count numbers and recognise compound number formation.',
      'Identify masculine, feminine, neuter, and plural German nouns.',
    ],
  },
  {
    key: '02_mod_daily_topics',
    levelKey: '02_A2_ELEMENTARY',
    title: 'Everyday Vocabulary & Describing Things',
    description: 'Build A2 vocabulary for health, body, clothing, appearance, and comparing people and objects.',
    skill: 'vocabulary',
    sortOrder: 0,
    objectives: [
      'Name body parts, symptoms, clothing, colours, and personal appearance.',
      'Form comparative and superlative adjectives accurately.',
    ],
  },
  {
    key: '02_mod_cases_articles',
    levelKey: '02_A2_ELEMENTARY',
    title: 'Cases, Prepositions & Possessives',
    description: 'Master Akkusativ and Dativ cases, two-way prepositions, and possessive articles.',
    skill: 'grammar',
    sortOrder: 1,
    objectives: [
      'Distinguish direct (Akkusativ) and indirect (Dativ) objects and pronouns.',
      'Apply Wechselpräpositionen with Wo? (Dativ) vs Wohin? (Akkusativ).',
    ],
  },
  {
    key: '02_mod_verbs_tenses',
    levelKey: '02_A2_ELEMENTARY',
    title: 'Verbs, Tenses & Sentence Structure',
    description: 'Learn modal, reflexive, separable, and inseparable verbs, imperative forms, past tenses, conjunctions, and intro adjective endings.',
    skill: 'grammar',
    sortOrder: 2,
    objectives: [
      'Use modal, reflexive, separable, and inseparable verbs in main clauses and Perfekt.',
      'Form Perfekt and introductory Präteritum past sentences and join clauses with conjunctions.',
    ],
  },
  {
    key: '02_mod_conversations',
    levelKey: '02_A2_ELEMENTARY',
    title: 'Real-Life Conversations & Situations',
    description: 'Practise authentic dialogues for invitations, appointments, restaurants, travel, and medical visits.',
    skill: 'communication',
    sortOrder: 3,
    objectives: [
      'Make, reschedule, and cancel appointments politely.',
      'Navigate restaurant, travel, doctor, and pharmacy dialogues confidently.',
    ],
  },
  {
    key: '03_mod_thematic_vocab',
    levelKey: '03_B1_INTERMEDIATE',
    title: 'Thematic Vocabulary & Communication',
    description: 'Expand B1 vocabulary across social life, education, career, environment, society, and media/technology.',
    skill: 'vocabulary',
    sortOrder: 0,
    objectives: [
      'Discuss relationships, career goals, environmental issues, and digital technology.',
      'Use B1 collocations, expressions, and structured sentence patterns.',
    ],
  },
  {
    key: '03_mod_tenses',
    levelKey: '03_B1_INTERMEDIATE',
    title: 'Past & Future Tenses',
    description: 'Deepen mastery of Präteritum, Plusquamperfekt, and Futur I tenses in written and spoken German.',
    skill: 'grammar',
    sortOrder: 1,
    objectives: [
      'Contrast Perfekt, Präteritum, and Plusquamperfekt across time sequences.',
      'Express future plans, predictions, and assumptions using Futur I.',
    ],
  },
  {
    key: '03_mod_clauses_syntax',
    levelKey: '03_B1_INTERMEDIATE',
    title: 'Complex Clauses & Connectors',
    description: 'Construct subordinate clauses (Nebensätze), relative clauses (Relativsätze), and advanced multi-part conjunctions.',
    skill: 'grammar',
    sortOrder: 2,
    objectives: [
      'Place conjugated verbs accurately in subordinate and relative clauses.',
      'Connect complex arguments using causal, concessive, conditional, and double conjunctions.',
    ],
  },
  {
    key: '03_mod_advanced_grammar',
    levelKey: '03_B1_INTERMEDIATE',
    title: 'Adjective Declension & Passive Voice',
    description: 'Master complete B1–B2 weak/mixed/strong adjective declensions and active-to-passive transformations.',
    skill: 'grammar',
    sortOrder: 3,
    objectives: [
      'Decline adjectives accurately across all four cases and article types.',
      'Form Vorgangspassiv, Zustandspassiv, and modal passive structures.',
    ],
  },
];

/** Exact curriculum mapping for the 33 supplied German learning files. */
export const GERMAN_SOURCE_MAPPINGS: GermanCurriculumMappingEntry[] = [
  // A2 Module 1 — Everyday Vocabulary & Describing Things
  {
    sourceFilename: 'A2 elementry health and body.txt',
    cefr: 'A2',
    cefrRange: 'A1–A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_daily_topics',
    lessonKey: '02__05_Health_and_Body',
    lessonOrder: 0,
    skills: ['vocabulary', 'communication'],
    topic: 'Body Parts, Health, Illnesses & Symptoms',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; internal A1–A2 foundational health vocabulary aligned to 02__05_Health_and_Body.',
  },
  {
    sourceFilename: 'A2 elementry cloth and appearance.txt',
    cefr: 'A2',
    cefrRange: 'A1–A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_daily_topics',
    lessonKey: '02__06_Clothes_and_Appearance',
    lessonOrder: 1,
    skills: ['vocabulary', 'communication'],
    topic: 'Clothes, Footwear, Colours & Physical Appearance',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; internal Level A1–A2 clothing & appearance vocabulary aligned to 02__06_Clothes_and_Appearance.',
  },
  {
    sourceFilename: 'A2 elementry comparative and superlative.txt',
    cefr: 'A2',
    cefrRange: 'A1–A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_daily_topics',
    lessonKey: '02__07_Comparative_and_Superlative',
    lessonOrder: 2,
    skills: ['grammar', 'speaking'],
    topic: 'Comparative & Superlative Adjectives (Komparativ & Superlativ)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; internal Level A1–A2 comparison grammar aligned to 02__07_Comparative_and_Superlative.',
  },
  // A2 Module 2 — Cases, Prepositions & Possessives
  {
    sourceFilename: 'A2 elementry Akkusativ Case.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_cases_articles',
    lessonKey: '02__08_Akkusativ_Case',
    lessonOrder: 0,
    skills: ['grammar'],
    topic: 'Akkusativ Case (Direct Object, Articles, Pronouns, Prepositions)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename and Akkusativ grammar aligned to 02__08_Akkusativ_Case.',
  },
  {
    sourceFilename: 'A2 elementry Dativ Case.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_cases_articles',
    lessonKey: '02__09_Dativ_Case',
    lessonOrder: 1,
    skills: ['grammar'],
    topic: 'Dativ Case (Indirect Object, Verbs, Pronouns, Prepositions)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename and Dativ grammar aligned to 02__09_Dativ_Case.',
  },
  {
    sourceFilename: 'A2 elementry Two-Way Prepositions.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_cases_articles',
    lessonKey: '02__10_Two_Way_Prepositions',
    lessonOrder: 2,
    skills: ['grammar'],
    topic: 'Two-Way Prepositions (Wechselpräpositionen)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename and Wechselpräpositionen grammar aligned to 02__10_Two_Way_Prepositions.',
  },
  {
    sourceFilename: 'A2 elementry Possessive Articles.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_cases_articles',
    lessonKey: '02__11_Possessive_Articles',
    lessonOrder: 3,
    skills: ['grammar'],
    topic: 'Possessive Articles (Possessivartikel)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename and Possessivartikel grammar aligned to 02__11_Possessive_Articles.',
  },
  // A2 Module 3 — Verbs, Tenses & Sentence Structure
  {
    sourceFilename: 'A2 elementry Modal Verbs.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__13_Modal_Verbs',
    lessonOrder: 0,
    skills: ['grammar'],
    topic: 'Modal Verbs (Modalverben)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; placed first in verbs module as foundation for separable/compound clauses.',
  },
  {
    sourceFilename: 'A2 elementry Reflexive Verbs (Ref.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__12_Reflexive_Verbs',
    lessonOrder: 1,
    skills: ['grammar'],
    topic: 'Reflexive Verbs & Pronouns (Reflexive Verben)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename (truncated in archive) aligned to 02__12_Reflexive_Verbs.',
  },
  {
    sourceFilename: 'A2 elementry Separable Verbs.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__14_Separable_Verbs',
    lessonOrder: 2,
    skills: ['grammar'],
    topic: 'Separable Verbs (Trennbare Verben)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__14_Separable_Verbs.',
  },
  {
    sourceFilename: 'A2 elementry Inseparable Verbs.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__15_Inseparable_Verbs',
    lessonOrder: 3,
    skills: ['grammar'],
    topic: 'Inseparable Verbs (Untrennbare Verben)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__15_Inseparable_Verbs.',
  },
  {
    sourceFilename: 'A2 elementry Imperative Sentences.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__18_Imperative_Sentences',
    lessonOrder: 4,
    skills: ['grammar'],
    topic: 'Imperative Sentences (Imperativ)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__18_Imperative_Sentences.',
  },
  {
    sourceFilename: 'A2 elementry Perfekt – German Past Tense.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__16_Perfekt_Past_Tense',
    lessonOrder: 5,
    skills: ['grammar'],
    topic: 'Perfekt Past Tense (haben/sein + Partizip II)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__16_Perfekt_Past_Tense.',
  },
  {
    sourceFilename: 'A2 elementry Präteritum.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__17_Prateritum_Introduction',
    lessonOrder: 6,
    skills: ['grammar'],
    topic: 'Präteritum Introduction',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__17_Prateritum_Introduction.',
  },
  {
    sourceFilename: 'A2 elementry Conjunctions.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__19_Conjunctions',
    lessonOrder: 7,
    skills: ['grammar'],
    topic: 'Conjunctions (Konjunktionen)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__19_Conjunctions.',
  },
  {
    sourceFilename: 'A2 elementry Adjective Declension.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_verbs_tenses',
    lessonKey: '02__20_Adjective_Declension_Introduction',
    lessonOrder: 8,
    skills: ['grammar'],
    topic: 'Adjective Declension Introduction (Adjektivdeklination)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__20_Adjective_Declension_Introduction.',
  },
  // A2 Module 4 — Real-Life Conversations & Situations
  {
    sourceFilename: 'A2 elementry Invitations and Appointments.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_conversations',
    lessonKey: '02__21_Invitations_and_Appointments',
    lessonOrder: 0,
    skills: ['communication', 'vocabulary'],
    topic: 'Invitations & Appointments (Einladungen und Termine)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__21_Invitations_and_Appointments.',
  },
  {
    sourceFilename: 'A2 elementry Restaurant Conversation.txt',
    cefr: 'A2',
    cefrRange: 'A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_conversations',
    lessonKey: '02__22_Restaurant_Conversations',
    lessonOrder: 1,
    skills: ['communication', 'vocabulary'],
    topic: 'Restaurant Conversations (Gespräche im Restaurant)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename aligned to 02__22_Restaurant_Conversations.',
  },
  {
    sourceFilename: 'A2 elementry Travel Conversations.txt',
    cefr: 'A2',
    cefrRange: 'A1–A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_conversations',
    lessonKey: '02__23_Travel_Conversations',
    lessonOrder: 2,
    skills: ['communication', 'vocabulary'],
    topic: 'Travel Conversations (Reisegespräche)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; internal A1–A2 level label aligned to 02__23_Travel_Conversations.',
  },
  {
    sourceFilename: 'A2 elementry Health and Appointments.txt',
    cefr: 'A2',
    cefrRange: 'A1–A2',
    levelKey: '02_A2_ELEMENTARY',
    moduleKey: '02_mod_conversations',
    lessonKey: '02__24_Health_and_Appointment_Conversations',
    lessonOrder: 3,
    skills: ['communication', 'vocabulary'],
    topic: 'Health & Appointment Conversations (Gesundheit und Termine)',
    confidence: 'HIGH',
    classificationReason: 'Explicit A2 filename; internal A1–A2 label aligned to 02__24_Health_and_Appointment_Conversations.',
  },
  // B1 Module 1 — Thematic Vocabulary & Communication
  {
    sourceFilename: 'B1 intermediate Advanced German Vocabulary.txt',
    cefr: 'B1',
    cefrRange: 'B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_thematic_vocab',
    lessonKey: '03__01_Advanced_Vocabulary',
    lessonOrder: 0,
    skills: ['vocabulary'],
    topic: 'Advanced German Vocabulary (Fortgeschrittener deutscher Wortschatz)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename aligned to 03__01_Advanced_Vocabulary.',
  },
  {
    sourceFilename: 'B1 intermediate Communication and Social Life.txt',
    cefr: 'B1',
    cefrRange: 'B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_thematic_vocab',
    lessonKey: '03__02_Communication_and_Social_Life',
    lessonOrder: 1,
    skills: ['vocabulary', 'communication', 'writing'],
    topic: 'Communication and Social Life (Kommunikation und soziales Leben)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename aligned to 03__02_Communication_and_Social_Life.',
  },
  {
    sourceFilename: 'B1 intermediate Education and Career.txt',
    cefr: 'B1',
    cefrRange: 'B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_thematic_vocab',
    lessonKey: '03__03_Education_and_Career',
    lessonOrder: 2,
    skills: ['vocabulary', 'communication', 'writing'],
    topic: 'Education and Career (Bildung und Karriere)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename aligned to 03__03_Education_and_Career.',
  },
  {
    sourceFilename: 'B1 intermediate Environment and Society.txt',
    cefr: 'B1',
    cefrRange: 'B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_thematic_vocab',
    lessonKey: '03__04_Environment_and_Society',
    lessonOrder: 3,
    skills: ['vocabulary', 'speaking', 'writing'],
    topic: 'Environment and Society (Umwelt und Gesellschaft)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename aligned to 03__04_Environment_and_Society.',
  },
  {
    sourceFilename: 'B1 intermediate Media and Technology.txt',
    cefr: 'B1',
    cefrRange: 'B1–B2',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_thematic_vocab',
    lessonKey: '03__05_Media_and_Technology',
    lessonOrder: 4,
    skills: ['vocabulary', 'communication', 'writing'],
    topic: 'Media and Technology (Medien und Technologie)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename; internal Niveau B1–B2 tag preserved in metadata; aligned to 03__05_Media_and_Technology.',
  },
  // B1 Module 2 — Past & Future Tenses
  {
    sourceFilename: 'B1 intermediate Präteritum – German Simple Past Ten.txt',
    cefr: 'B1',
    cefrRange: 'A1–B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_tenses',
    lessonKey: '03__06_Past_Tense_Prateritum',
    lessonOrder: 0,
    skills: ['grammar', 'reading'],
    topic: 'Präteritum Simple Past Tense',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename (truncated); internal Niveau A1–B1 label; aligned to 03__06_Past_Tense_Prateritum.',
  },
  {
    sourceFilename: 'B1 intermediate Plusquamperfekt – German Past Perfe.txt',
    cefr: 'B1',
    cefrRange: 'A2–B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_tenses',
    lessonKey: '03__07_Plusquamperfekt',
    lessonOrder: 1,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Plusquamperfekt Past Perfect Tense',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename (truncated); internal Niveau A2–B1 label; aligned to 03__07_Plusquamperfekt.',
  },
  {
    sourceFilename: 'B1 intermediate Futur I – German Future Tense (भविष.txt',
    cefr: 'B1',
    cefrRange: 'A1–B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_tenses',
    lessonKey: '03__08_Future_Tense',
    lessonOrder: 2,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Futur I – German Future Tense',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename (truncated); internal Niveau A1–B1 label; aligned to 03__08_Future_Tense.',
  },
  // B1 Module 3 — Complex Clauses & Connectors
  {
    sourceFilename: 'B1 intermediate German Grammar Nebensätze.txt',
    cefr: 'B1',
    cefrRange: 'A2–B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_clauses_syntax',
    lessonKey: '03__10_Subordinate_Clauses',
    lessonOrder: 0,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Subordinate Clauses (Nebensätze)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename; internal Level A2–B1 label; sequenced before relative clauses.',
  },
  {
    sourceFilename: 'B1 intermediate German Grammar Relativsätze.txt',
    cefr: 'B1',
    cefrRange: 'A2–B1',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_clauses_syntax',
    lessonKey: '03__09_Relative_Clauses',
    lessonOrder: 1,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Relative Clauses (Relativsätze)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename; internal Intermediate Level (A2–B1) label; aligned to 03__09_Relative_Clauses.',
  },
  {
    sourceFilename: 'B1 intermediate German Grammar Advanced Conjunction.txt',
    cefr: 'B1',
    cefrRange: 'B1–B2',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_clauses_syntax',
    lessonKey: '03__11_Advanced_Conjunctions',
    lessonOrder: 2,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Advanced Conjunctions (Fortgeschrittene Konjunktionen)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename (truncated); internal Level B1–B2 label; aligned to 03__11_Advanced_Conjunctions.',
  },
  // B1 Module 4 — Adjective Declension & Passive Voice
  {
    sourceFilename: 'B1 intermediate German Grammar Adjective Declension.txt',
    cefr: 'B1',
    cefrRange: 'B1–B2',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_advanced_grammar',
    lessonKey: '03__12_Adjective_Declensions',
    lessonOrder: 0,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Adjective Declensions (Adjektivdeklination)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename; internal B1–B2 Level label; aligned to 03__12_Adjective_Declensions.',
  },
  {
    sourceFilename: 'B1 intermediate German Grammar Passive Voice (Passi.txt',
    cefr: 'B1',
    cefrRange: 'B1–B2',
    levelKey: '03_B1_INTERMEDIATE',
    moduleKey: '03_mod_advanced_grammar',
    lessonKey: '03__13_Passive_Voice',
    lessonOrder: 1,
    skills: ['grammar', 'reading', 'writing'],
    topic: 'Passive Voice (Passiv)',
    confidence: 'HIGH',
    classificationReason: 'Explicit B1 filename (truncated); internal B1–B2 Level label; aligned to 03__13_Passive_Voice.',
  },
];

const SUPPORTED_EXTENSIONS = new Set([
  '.txt',
  '.md',
  '.html',
  '.htm',
  '.pdf',
  '.docx',
  '.pptx',
  '.mp3',
  '.wav',
  '.ogg',
  '.m4a',
  '.mp4',
  '.webm',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.svg',
]);

const UNSAFE_SCRIPT_EXTENSIONS = new Set(['.exe', '.bat', '.cmd', '.ps1', '.vbs', '.js', '.mjs', '.cjs', '.sh']);

const MIME_BY_EXT: Record<string, string> = {
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

const MAPPING_BY_FILENAME = new Map(GERMAN_SOURCE_MAPPINGS.map((m) => [m.sourceFilename.normalize('NFC'), m]));

export function sha256Hex(buf: Buffer | string): string {
  return createHash('sha256').update(buf).digest('hex');
}

/** Validates a zip entry or relative path against zip-slip traversal and control characters. */
export function validateRelativeEntryPath(rawPath: string): { ok: true; normalized: string } | { ok: false; reason: string } {
  const posix = rawPath.replace(/\\/g, '/');
  if (!posix || posix.includes('\0')) return { ok: false, reason: 'Empty or null-byte path' };
  if (posix.startsWith('/') || /^[A-Za-z]:/.test(posix)) return { ok: false, reason: 'Absolute path not permitted' };
  const parts = posix.split('/').filter(Boolean);
  if (parts.some((p) => p === '.' || p === '..')) return { ok: false, reason: 'Path traversal segment rejected' };
  const normalized = parts.join('/').normalize('NFC');
  return { ok: true, normalized };
}

function decodeZipEntryName(entry: AdmZip.IZipEntry): string {
  const flags = entry.header?.flags ?? 0;
  if ((flags & 0x800) === 0 && Buffer.isBuffer(entry.rawEntryName)) {
    const utf8Attempt = entry.rawEntryName.toString('utf8');
    if (!utf8Attempt.includes('\ufffd')) return utf8Attempt;
  }
  return entry.entryName;
}

/** Scans a ZIP archive or directory without executing anything or modifying the source. */
export function scanGermanContentSource(sourcePath: string): SourceScanResult {
  const abs = path.resolve(sourcePath);
  if (!existsSync(abs)) {
    throw new Error(`German source path does not exist: ${abs}`);
  }
  const st = lstatSync(abs);
  const files: ScannedSourceFile[] = [];
  const rejectedEntries: Array<{ entry: string; reason: string }> = [];
  const seenChecksums = new Map<string, string>();

  const registerFile = (rawRel: string, buffer: Buffer) => {
    const check = validateRelativeEntryPath(rawRel);
    if (!check.ok) {
      rejectedEntries.push({ entry: rawRel, reason: check.reason });
      return;
    }
    const rel = check.normalized;
    const filename = path.posix.basename(rel);
    if (rel.startsWith('__MACOSX/') || filename === '.DS_Store' || filename === 'Thumbs.db') {
      return;
    }
    const ext = path.posix.extname(filename).toLowerCase();
    if (UNSAFE_SCRIPT_EXTENSIONS.has(ext)) {
      rejectedEntries.push({ entry: rel, reason: `Executable/script extension "${ext}" blocked` });
      return;
    }
    const supported = SUPPORTED_EXTENSIONS.has(ext);
    const sha256 = sha256Hex(buffer);
    const dup = seenChecksums.get(sha256) ?? null;
    if (!dup) seenChecksums.set(sha256, rel);
    let corruptedReason: string | null = null;
    let empty = buffer.length === 0;
    if (!empty && ext === '.txt') {
      const decoded = buffer.toString('utf8');
      if (decoded.includes('\ufffd')) corruptedReason = 'Invalid UTF-8 byte sequence detected';
      else if (decoded.trim().length === 0) empty = true;
    }
    files.push({
      filename,
      relativePath: rel,
      ext,
      sizeBytes: buffer.length,
      sha256,
      buffer,
      supported,
      empty,
      corruptedReason,
      duplicateOf: dup,
    });
  };

  if (st.isFile() && abs.toLowerCase().endsWith('.zip')) {
    const zipBuf = readFileSync(abs);
    const archiveSha256 = sha256Hex(zipBuf);
    const zip = new AdmZip(zipBuf);
    for (const entry of zip.getEntries()) {
      if (entry.isDirectory) continue;
      const entryName = decodeZipEntryName(entry);
      registerFile(entryName, entry.getData());
    }
    files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
    return { sourceType: 'zip', sourcePath: abs, archiveSha256, files, rejectedEntries };
  }

  if (!st.isDirectory()) {
    throw new Error(`German source must be a .zip archive or directory: ${abs}`);
  }

  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      const lst = lstatSync(full);
      if (lst.isSymbolicLink()) {
        rejectedEntries.push({ entry: path.relative(abs, full), reason: 'Symbolic link skipped' });
        continue;
      }
      if (lst.isDirectory()) walk(full);
      else if (lst.isFile()) {
        registerFile(path.relative(abs, full), readFileSync(full));
      }
    }
  };
  walk(abs);
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return { sourceType: 'directory', sourcePath: abs, archiveSha256: null, files, rejectedEntries };
}

/** Classifies a scanned source file using the verified curriculum map or content-based CEFR detection. */
export function classifyGermanSourceFile(file: ScannedSourceFile, fallbackOrder: number): GermanCurriculumMappingEntry {
  const known = MAPPING_BY_FILENAME.get(file.filename.normalize('NFC'));
  if (known) return known;

  const text = file.ext === '.txt' ? file.buffer.toString('utf8') : '';
  const head = text.slice(0, 1500);
  const cefrMatch = /\b(?:Niveau|Level)?\s*[:|]?\s*(A1|A2|B1|B2|C1|C2)(?:\s*[–-]\s*(A1|A2|B1|B2|C1|C2))?\b/i.exec(head);
  const nameCefr = /\b(A1|A2|B1|B2|C1|C2)\b/i.exec(file.filename);
  const cefr = ((cefrMatch?.[1] ?? nameCefr?.[1] ?? 'A2').toUpperCase()) as GermanCurriculumMappingEntry['cefr'];
  const cefrRange = cefrMatch?.[2] ? `${cefr}–${cefrMatch[2].toUpperCase()}` : cefr;
  const levelKey =
    cefr === 'A1'
      ? '01_A1_BEGINNER'
      : cefr === 'A2'
        ? '02_A2_ELEMENTARY'
        : cefr === 'B1'
          ? '03_B1_INTERMEDIATE'
          : cefr === 'B2'
            ? '04_B2_UPPER_INTERMEDIATE'
            : cefr === 'C1'
              ? '05_C1_ADVANCED'
              : '06_C2_PROFICIENCY';
  const moduleKey = cefr === 'A2' ? '02_mod_daily_topics' : cefr === 'B1' ? '03_mod_thematic_vocab' : `${cefr.toLowerCase()}_mod_general`;
  const stem = file.filename.replace(/\.[^.]+$/, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const prefix = cefr === 'A1' ? '01' : cefr === 'A2' ? '02' : cefr === 'B1' ? '03' : '04';
  return {
    sourceFilename: file.filename,
    cefr,
    cefrRange,
    levelKey,
    moduleKey,
    lessonKey: `${prefix}__custom_${stem}`,
    lessonOrder: 100 + fallbackOrder,
    skills: [/vocab|wortschatz/i.test(head) ? 'vocabulary' : 'grammar'],
    topic: file.filename.replace(/\.[^.]+$/, ''),
    confidence: cefrMatch ? 'MEDIUM' : 'MEDIUM',
    classificationReason: cefrMatch ? `Detected internal CEFR hint ${cefrRange}` : `Fallback CEFR classification ${cefr}`,
  };
}

const CAROUSEL_DOMAIN_RE = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|de|io|edu)$/i;
const UI_CHROME_RE = /^(?:0\s*\/\s*\d+\s+answered|Test progress|Submit(?:\s+(?:Test|Answers|test|and check answers|test and check answers|test and view results))?|Reveal(?:\s+all)?\s+answers|Show(?:\s+all|\s+translation)?\s+answers?|Show Answer|ANSWER KEY|Translation [Aa]nswer [Kk]ey(?:\s*\d+\s*answers)?|\d+\s+answers)$/i;

function isBlankFlankedArtifact(lines: string[], idx: number): { artifact: boolean; reason: string } {
  const s = lines[idx]?.trim() ?? '';
  if (!s) return { artifact: false, reason: '' };
  const prevBlank = idx === 0 || (lines[idx - 1]?.trim() === '' && (idx === 1 || lines[idx - 2]?.trim() === ''));
  const nextBlank =
    idx === lines.length - 1 || (lines[idx + 1]?.trim() === '' && (idx === lines.length - 2 || lines[idx + 2]?.trim() === ''));
  if (CAROUSEL_DOMAIN_RE.test(s) && prevBlank && nextBlank) {
    return { artifact: true, reason: 'Stray web image-attribution domain chip' };
  }
  if (/^\d{1,2}$/.test(s) && prevBlank && nextBlank) {
    // Only strip standalone digits surrounded by blank lines (e.g. "+10 image carousel count")
    const farPrev = idx >= 2 && lines[idx - 2]?.trim() === '';
    const farNext = idx + 2 < lines.length && lines[idx + 2]?.trim() === '';
    if (farPrev && farNext) {
      return { artifact: true, reason: 'Stray image-carousel count indicator' };
    }
  }
  return { artifact: false, reason: '' };
}

function isHindiLine(line: string): boolean {
  return /[\u0900-\u097F]/.test(line) || /^Hindi(?:\s+(?:explanation|translation|meaning))?\s*(?::|$)/i.test(line);
}

function findQuizStartLine(lines: string[]): number | null {
  const minLine = Math.floor(lines.length * 0.3);
  for (let i = minLine; i < lines.length; i++) {
    const raw = lines[i]?.trim() ?? '';
    if (!raw || raw.includes('\t')) continue;
    const s = raw.replace(/^(?:Reveal|Show)(?:\s+translation|\s+all)?\s+answers\s*/i, '').trim();
    if (
      /^(?:(?:\d+\.|Part\s+\d+:)\s*)?(?:Interactive\s+)?(?:.*?\bMCQ\s+(?:Test|Assessment)|Practice\s+Test\s*[–-]\s*\d+\s*MCQs?|Advanced\s+German\s+vocabulary\s+quiz)(?:[\s–-].*)?$/i.test(
        s,
      )
    ) {
      return i;
    }
  }
  return null;
}

function parseMcqSection(lines: string[], startIdx: number): { quiz: ParsedMcqQuiz | null; endIdx: number; precededByShowAnswers: boolean } {
  const rawTitleLine = lines[startIdx]?.trim() ?? 'Practice Quiz';
  const precededByShowAnswers = /^(?:Reveal|Show)(?:\s+translation|\s+all)?\s+answers/i.test(rawTitleLine);
  const titleLine = rawTitleLine.replace(/^(?:Reveal|Show)(?:\s+translation|\s+all)?\s+answers\s*/i, '').trim();
  let endIdx = lines.length;
  for (let i = startIdx + 1; i < lines.length; i++) {
    const s = lines[i]?.trim() ?? '';
    if (/^\d+\.\s+(?:Speaking Practice|Translation Practice|Writing Practice)/i.test(s)) {
      endIdx = i;
      break;
    }
  }

  const slice = lines.slice(startIdx + 1, endIdx);
  // Check if an explicit answer key block exists at the end of the quiz slice
  const answerByNum = new Map<number, string>();
  const rawQuestions: Array<{ num: number; prompt: string; options: string[] }> = [];
  let instructions: string | null = null;
  let cur: { num: number; prompt: string; options: string[] } | null = null;
  let unprefixedMode = false;

  for (let i = 0; i < slice.length; i++) {
    const s = slice[i]?.trim() ?? '';
    if (!s) continue;
    if (UI_CHROME_RE.test(s) || /^Show translation answers/i.test(s)) continue;
    if (/^(?:A1|A2|B1|B2)(?:[–-](?:A1|A2|B1|B2))?\s*(?:German|Level|Assessment)?$/i.test(s)) continue;
    if (/^(?:\d+\s+Questions|\d+\s+Marks|Test:\s+\d+\s+Questions|Interactive assessment|Practice Assessment|Advanced Grammar Test|German Grammar Test|German Vocabulary & Grammar Quiz|Your (?:German grammar )?(?:test|assessment)|.*(?:MCQ Test|Grammar Quiz|Verbs Quiz|Assessment))$/i.test(s)) {
      continue;
    }
    if (!cur && /^(?:Choose|Select|Test your understanding)/i.test(s)) {
      instructions = instructions ? `${instructions} ${s}` : s;
      continue;
    }

    const qMatch = /^(?:Q)?(\d+)\.\s+(.+)$/.exec(s);
    if (qMatch) {
      if (cur) rawQuestions.push(cur);
      cur = { num: Number(qMatch[1]), prompt: qMatch[2]!.trim(), options: [] };
      continue;
    }

    if (cur) {
      const optMatch = /^([A-D])\.\s*(.+)$/.exec(s);
      if (optMatch) {
        cur.options.push(optMatch[2]!.trim());
      } else {
        unprefixedMode = true;
        cur.options.push(s);
      }
    }
  }
  if (cur) rawQuestions.push(cur);

  if (rawQuestions.length === 0) return { quiz: null, endIdx, precededByShowAnswers };

  let mappedAnswers = 0;
  const questions: BundleQuestion[] = rawQuestions.map((q, idx) => {
    const rawAns = answerByNum.get(q.num) ?? null;
    let answerObj: JsonObject | null = null;
    if (rawAns) {
      const letterIdx = /^[A-D]$/i.test(rawAns) ? rawAns.toUpperCase().charCodeAt(0) - 65 : -1;
      if (letterIdx >= 0 && letterIdx < q.options.length) {
        answerObj = { index: letterIdx, value: q.options[letterIdx] };
        mappedAnswers += 1;
      }
    }
    const baseQ = {
      key: `q${q.num}`,
      kind: 'choice',
      prompt: q.prompt,
      options: q.options,
      answer: answerObj,
      explanation: null,
      translations: {},
      tag: null,
      sortOrder: idx,
      sourcePath: `/quiz/${idx}`,
      mediaKey: null,
      raw: { num: q.num, prompt: q.prompt, options: q.options, unprefixedOptions: unprefixedMode },
    };
    return { ...baseQ, contentHash: hashOf(baseQ) };
  });

  const answerKeyStatus: ParsedMcqQuiz['answerKeyStatus'] =
    mappedAnswers === 0 ? 'MISSING_IN_SOURCE' : mappedAnswers === questions.length ? 'PRESENT' : 'PARTIAL';

  return {
    quiz: {
      title: titleLine.replace(/^\d+\.\s+|^Part\s+\d+:\s*/i, '').trim(),
      instructions,
      answerKeyStatus,
      questions,
    },
    endIdx,
    precededByShowAnswers,
  };
}

function flushTable(
  rows: string[][],
  sectionHeading: string,
  sections: ParsedLessonSection[],
  vocabOut: BundleVocabulary[],
  lessonKey: string,
  seenVocab: Set<string>,
  secIndex: () => number,
) {
  if (rows.length === 0) return;
  const headers = rows[0]!;
  const body = rows.slice(1);
  sections.push({
    id: `sec_${secIndex()}`,
    kind: 'table',
    heading: sectionHeading,
    paragraphsEn: [],
    paragraphsHi: [],
    items: [],
    table: { headers, rows: body },
  });

  const hLower = headers.map((h) => h.toLowerCase());
  const deIdx = hLower.findIndex((h) => /\b(german|verb|conjunction|adjective|expression|noun|phrase|infinitive)\b/.test(h));
  const enIdx = hLower.findIndex((h) => /\b(english|meaning)\b/.test(h));
  const hiIdx = hLower.findIndex((h) => /\bhindi\b/.test(h));
  if (deIdx >= 0 && (enIdx >= 0 || hiIdx >= 0)) {
    for (let r = 0; r < body.length; r++) {
      const row = body[r]!;
      const term = (row[deIdx] ?? '').trim();
      if (!term || term.length > 80) continue;
      const en = enIdx >= 0 ? (row[enIdx] ?? '').trim() : '';
      const hi = hiIdx >= 0 && hiIdx !== enIdx ? (row[hiIdx] ?? '').trim() : '';
      if (!en && !hi) continue;
      const dedupKey = `${term.toLowerCase().normalize('NFC')}::${en.toLowerCase()}`;
      if (seenVocab.has(dedupKey)) continue;
      seenVocab.add(dedupKey);
      const translations: JsonObject = {};
      if (en) translations.en = en;
      if (hi) translations.hi = hi;
      const genderMatch = /^(der|die|das)\s+/i.exec(term);
      const vBase = {
        key: `${lessonKey}#vocab-${vocabOut.length + 1}`,
        term,
        termNormalized: term.toLowerCase().normalize('NFC').trim(),
        translations,
        partOfSpeech: null,
        gender: genderMatch ? genderMatch[1]!.toLowerCase() : null,
        plural: null,
        ipa: null,
        example: null,
        exampleTranslations: {},
        audioMediaKey: null,
        imageMediaKey: null,
        tags: [],
        sortOrder: vocabOut.length,
      };
      vocabOut.push({ ...vBase, contentHash: hashOf(vBase) });
    }
  }
}

function extractDialogueTurns(enLines: string[], hiLines: string[]): Array<{ speaker: string; german: string; english?: string; hindi?: string }> {
  const turns: Array<{ speaker: string; german: string; english?: string; hindi?: string }> = [];
  let hiIdx = 0;
  let i = 0;
  while (i < enLines.length) {
    const line = enLines[i]!;
    if (/^(?:Dialogue|Conversation\s+\d*|Let's see|This is|Example)/i.test(line)) {
      i += 1;
      continue;
    }
    const inline = /^(Person\s+[A-Z]|Arzt|Patient(?:in)?|Kellner(?:in)?|Gast|Freund(?:in)?|Kunde|Kundin|Verkäufer(?:in)?|Mitarbeiter(?:in)?|Interviewer(?:in)?|Bewerber(?:in)?|[A-ZÄÖÜ][a-zäöüß]{1,18}|[A-B]):\s*(.+)$/.exec(
      line,
    );
    if (inline) {
      const speaker = inline[1]!.trim();
      const german = inline[2]!.trim();
      const nextLine = enLines[i + 1];
      let english: string | undefined;
      if (nextLine && !/^(Person\s+[A-Z]|[A-ZÄÖÜ][a-zäöüß]{1,18}:|[A-B]$)/.test(nextLine)) {
        english = nextLine;
        i += 2;
      } else {
        i += 1;
      }
      const hindi = hiIdx < hiLines.length ? hiLines[hiIdx++] : undefined;
      turns.push({ speaker, german, ...(english ? { english } : {}), ...(hindi ? { hindi } : {}) });
      continue;
    }
    if (/^(?:Person\s+[A-Z]|[A-Z]|Doctor|Patient|Waiter|Customer)$/i.test(line) && i + 1 < enLines.length) {
      const speaker = line;
      const german = enLines[i + 1]!;
      const maybeEn = enLines[i + 2];
      let english: string | undefined;
      if (maybeEn && !/^(?:Person\s+[A-Z]|[A-Z])$/i.test(maybeEn) && !maybeEn.includes(':')) {
        english = maybeEn;
        i += 3;
      } else {
        i += 2;
      }
      const hindi = hiIdx < hiLines.length ? hiLines[hiIdx++] : undefined;
      turns.push({ speaker, german, ...(english ? { english } : {}), ...(hindi ? { hindi } : {}) });
      continue;
    }
    i += 1;
  }
  return turns;
}

function extractReadingData(heading: string, enLines: string[], hiLines: string[], items: string[]): ParsedLessonSection['reading'] {
  const enMarker = enLines.findIndex((l) => /^English\s+translation$/i.test(l));
  const qMarker = enLines.findIndex((l) => /^Comprehension\s+Questions$/i.test(l));
  const germanEnd = enMarker >= 0 ? enMarker : qMarker >= 0 ? qMarker : enLines.length;
  let storyTitle = heading;
  let germanStart = 0;
  if (enLines.length > 0 && germanEnd > 1 && enLines[0]!.length < 90 && !/[.!?]$/.test(enLines[0]!)) {
    storyTitle = enLines[0]!.replace(/^\d+\.\s+/, '').trim();
    germanStart = 1;
  }
  const german = enLines.slice(germanStart, germanEnd).filter((l) => !/^Find the /i.test(l));
  const english =
    enMarker >= 0
      ? enLines
          .slice(enMarker + 1, qMarker >= 0 ? qMarker : enLines.length)
          .filter((l) => !/^(?:Find the |Hindi\s+translation$|English\s+translation$)/i.test(l))
      : [];
  const hindi = hiLines.filter((l) => !/^Hindi\s+translation\s*:?$/i.test(l));
  const questions =
    qMarker >= 0
      ? enLines
          .slice(qMarker + 1)
          .filter((l) => /^\d+\.\s+/.test(l))
      : items;
  return { title: storyTitle, german, english, hindi, questions };
}

/** Parses one German `.txt` educational document into structured lesson blocks, vocabulary, and MCQs. */
export function parseGermanDocument(
  file: ScannedSourceFile,
  mapping: GermanCurriculumMappingEntry,
  targetStoragePrefix = 'german',
): ParsedGermanDocument {
  const warnings: string[] = [];
  const rawText = file.buffer.toString('utf8').replace(/\r\n/g, '\n');
  const rawLines = rawText.split('\n');
  const strippedArtifacts: ParsedGermanLessonBlock['strippedArtifacts'] = [];

  // Clean stray artifacts while keeping original line indices for auditability
  const cleanLines: string[] = [];
  for (let i = 0; i < rawLines.length; i++) {
    const check = isBlankFlankedArtifact(rawLines, i);
    if (check.artifact) {
      strippedArtifacts.push({ line: i + 1, value: rawLines[i]!.trim(), reason: check.reason });
      cleanLines.push('');
    } else {
      cleanLines.push(rawLines[i]!);
    }
  }

  const firstNonEmpty = cleanLines.findIndex((l) => l.trim() !== '');
  const title = firstNonEmpty >= 0 ? cleanLines[firstNonEmpty]!.trim() : mapping.topic;

  // Locate first numbered major section or Part header after title
  let firstSectionIdx = cleanLines.length;
  for (let i = firstNonEmpty + 1; i < cleanLines.length; i++) {
    const s = cleanLines[i]!.trim();
    if (/^(?:1\.\s+[A-ZÄÖÜ]|Part\s+1\s*:)/i.test(s) && !s.includes('\t')) {
      // Avoid breaking inside an intro "We will cover: 1. ..." list
      const prev = cleanLines[i - 1]?.trim() ?? '';
      if (!/cover:$/i.test(prev)) {
        firstSectionIdx = i;
        break;
      }
    }
  }

  const introLines = cleanLines.slice(firstNonEmpty + 1, firstSectionIdx);
  let subtitle: string | null = null;
  const introEn: string[] = [];
  const introHi: string[] = [];
  const objectives: string[] = [];
  for (const raw of introLines) {
    const s = raw.trim();
    if (!s) continue;
    if (!subtitle && (/^(?:German\s+(?:Grammar|Vocabulary|Lesson)|Niveau|Level|Thema:|B1–B2|A1–A2|Fortgeschrittener)/i.test(s) || (!s.endsWith('.') && introEn.length === 0 && s.length < 90))) {
      subtitle = s;
      continue;
    }
    if (/^(?:By the end|In this lesson|Learn |Today we will)/i.test(s)) {
      objectives.push(s);
    }
    if (isHindiLine(s)) introHi.push(s);
    else introEn.push(s);
  }

  const quizStart = findQuizStartLine(cleanLines);
  let quiz: ParsedMcqQuiz | null = null;
  let quizEnd = cleanLines.length;
  let quizHadShowAnswers = false;
  if (quizStart !== null) {
    const parsedQuiz = parseMcqSection(cleanLines, quizStart);
    quiz = parsedQuiz.quiz;
    quizEnd = parsedQuiz.endIdx;
    quizHadShowAnswers = parsedQuiz.precededByShowAnswers;
  }

  // Body spans from firstSectionIdx..quizStart, plus any post-quiz section (e.g. 15. Speaking Practice)
  const bodySegments: Array<{ start: number; end: number }> = [
    { start: firstSectionIdx, end: quizStart ?? cleanLines.length },
  ];
  if (quizEnd < cleanLines.length) {
    bodySegments.push({ start: quizEnd, end: cleanLines.length });
  }

  const sections: ParsedLessonSection[] = [];
  const vocabulary: BundleVocabulary[] = [];
  const seenVocab = new Set<string>();
  let secCounter = 0;
  const nextSecIdx = () => ++secCounter;

  for (const seg of bodySegments) {
    let curHeading = mapping.topic;
    let curKind: ParsedLessonSection['kind'] = 'prose';
    let curEn: string[] = [];
    let curHi: string[] = [];
    let curItems: string[] = [];
    let curPrompts: Array<{ index: number; prompt: string; answer: string | null }> = [];
    let curTable: string[][] = [];
    let curAnswerMissing = false;
    let inReadingQuestions = false;

    const flushProse = () => {
      inReadingQuestions = false;
      if (curTable.length > 0) {
        flushTable(curTable, curHeading, sections, vocabulary, mapping.lessonKey, seenVocab, nextSecIdx);
        curTable = [];
      }
      if (curPrompts.length > 0) {
        sections.push({
          id: `sec_${nextSecIdx()}`,
          kind: 'translation_practice',
          heading: curHeading,
          paragraphsEn: curEn,
          paragraphsHi: curHi,
          items: curItems,
          prompts: curPrompts,
          answerKeyMissing: curAnswerMissing,
        });
        curEn = [];
        curHi = [];
        curItems = [];
        curPrompts = [];
        curAnswerMissing = false;
        return;
      }
      if (curEn.length > 0 || curHi.length > 0 || curItems.length > 0) {
        const extra: Partial<ParsedLessonSection> = {};
        if (curKind === 'dialogue') {
          const turns = extractDialogueTurns(curEn, curHi);
          if (turns.length > 0) extra.dialogue = turns;
        } else if (curKind === 'reading') {
          const reading = extractReadingData(curHeading, curEn, curHi, curItems);
          if (reading && reading.german.length > 0) extra.reading = reading;
        }
        sections.push({
          id: `sec_${nextSecIdx()}`,
          kind: curKind,
          heading: curHeading,
          paragraphsEn: curEn,
          paragraphsHi: curHi,
          items: curItems,
          ...extra,
        });
        curEn = [];
        curHi = [];
        curItems = [];
      }
    };

    for (let i = seg.start; i < seg.end; i++) {
      const line = cleanLines[i]!;
      const s = line.trim();

      if (line.includes('\t')) {
        curTable.push(line.split('\t').map((c) => c.trim()));
        continue;
      }
      if (curTable.length > 0) {
        flushTable(curTable, curHeading, sections, vocabulary, mapping.lessonKey, seenVocab, nextSecIdx);
        curTable = [];
      }

      if (!s) continue;

      if (UI_CHROME_RE.test(s) || /^Show translation answers/i.test(s)) {
        if (/answer|reveal|show/i.test(s)) curAnswerMissing = true;
        // Handle concatenated "Show translation answers12. MCQ..." edge case safely
        const trailingHeading = s.replace(/^Show translation answers\s*/i, '').trim();
        if (trailingHeading && /^\d+\./.test(trailingHeading)) {
          // ignored since quiz starts right after
        }
        continue;
      }

      if (curKind === 'reading' && /^Comprehension\s+Questions$/i.test(s)) {
        inReadingQuestions = true;
        curEn.push(s);
        continue;
      }

      // Detect numbered section header (not inside numbered prompt/example lines or reading comprehension questions)
      const isSectionKeyword =
        /^(?:\d+\.\s+(?:Translation|Practice exercise|Quick Revision|Common [Mm]istakes|Speaking Practice|Writing Practice|Reading (?:Comprehension|Practice)|Dialogue|Conversation|MCQ))/i.test(
          s,
        );
      const isReadingSubQuestion = inReadingQuestions && !isSectionKeyword && /^\d+\.\s+/.test(s);
      const isTopHeading =
        !isReadingSubQuestion &&
        ((/^(?:\d+\.\s+[A-ZÄÖÜ]|Part\s+\d+\s*:)/i.test(s) && s.length < 130 && curKind !== 'translation_practice') ||
          isSectionKeyword);

      if (isTopHeading && !/^\d+\.\s+(?:Ich|Er|Sie|Wir|Du|Ihr|Der|Die|Das|Mein|Heute|Mit|Auf|Am|Im|Um|Bei|Vor|Nach|Wenn|Obwohl|Weil|Dass|Rahul|This|Today|She|I |He |They )/i.test(s)) {
        flushProse();
        curHeading = s;
        if (/translation|translate|speaking practice/i.test(s)) curKind = 'translation_practice';
        else if (/reading/i.test(s)) curKind = 'reading';
        else if (/dialogue|conversation/i.test(s)) curKind = 'dialogue';
        else if (/revision|mistake|important|remember/i.test(s)) curKind = 'callout';
        else if (/example/i.test(s)) curKind = 'examples';
        else curKind = 'prose';
        continue;
      }

      if (curKind === 'translation_practice') {
        const pm = /^(\d+)\.\s+(.+)$/.exec(s);
        if (pm) {
          curPrompts.push({ index: Number(pm[1]), prompt: pm[2]!.trim(), answer: null });
          curAnswerMissing = true;
          continue;
        }
      }

      if (/^[-•]\s+/.test(s)) {
        curItems.push(s.replace(/^[-•]\s+/, '').trim());
      } else if (isHindiLine(s)) {
        curHi.push(s);
      } else {
        curEn.push(s);
      }
    }
    flushProse();
  }

  if (quizHadShowAnswers) {
    for (let s = sections.length - 1; s >= 0; s--) {
      if (sections[s]!.kind === 'translation_practice') {
        sections[s]!.answerKeyMissing = true;
        break;
      }
    }
  }

  const answerKeyStatus: ParsedGermanLessonBlock['answerKeyStatus'] = quiz?.answerKeyStatus ?? 'MISSING_IN_SOURCE';
  if (quiz && quiz.answerKeyStatus === 'MISSING_IN_SOURCE') {
    warnings.push(`${file.filename}: MCQ test (${quiz.questions.length} questions) has no answer key in source; imported ungraded.`);
  }
  if (strippedArtifacts.length > 0) {
    warnings.push(`${file.filename}: stripped ${strippedArtifacts.length} stray carousel/domain artifact line(s) from structured view.`);
  }

  const lessonBlock: ParsedGermanLessonBlock = {
    schemaVersion: 1,
    title,
    subtitle,
    cefr: mapping.cefr,
    cefrRange: mapping.cefrRange,
    topic: mapping.topic,
    skills: mapping.skills,
    objectives: objectives.length > 0 ? objectives : [`Understand and practise ${mapping.topic}.`],
    introEn,
    introHi,
    sections,
    strippedArtifacts,
    sourceFilename: file.filename,
    sourceSha256: file.sha256,
    sourceSizeBytes: file.sizeBytes,
    answerKeyStatus,
  };

  const block: BundleBlock = {
    key: 'GERMAN_STRUCTURED_LESSON',
    blockType: 'data',
    title,
    data: lessonBlock,
    sortOrder: 0,
    contentHash: hashOf(lessonBlock),
  };

  let exercise: BundleExercise | null = null;
  let assessment: Omit<BundleAssessment, 'status' | 'sortOrder'> | null = null;
  if (quiz) {
    const exBase = {
      key: 'lesson_mcq_test',
      title: quiz.title,
      instructions: quiz.instructions,
      kind: 'quiz',
      isAssessment: true,
      scoring: {
        answerKeyStatus: quiz.answerKeyStatus,
        totalQuestions: quiz.questions.length,
        graded: quiz.answerKeyStatus === 'PRESENT',
      },
      sourceBlock: 'GERMAN_STRUCTURED_LESSON',
      sourcePath: '/quiz',
      status: 'PUBLISHED' as const,
      sortOrder: 0,
      questions: quiz.questions,
    };
    exercise = { ...exBase, contentHash: hashOf(exBase) };

    const aBase = {
      languageCode: 'de',
      key: `de-${mapping.lessonKey}-mcq`,
      title: `${title} — Assessment (${quiz.questions.length} Questions)`,
      kind: 'lesson-quiz',
      description: quiz.instructions ?? `Practice quiz for ${mapping.topic}.`,
      courseKey: 'german-lab',
      levelKey: mapping.levelKey,
      lessonKey: mapping.lessonKey,
      timeLimitSec: null,
      totalMarks: quiz.questions.length,
      passPercent: quiz.answerKeyStatus === 'PRESENT' ? 60 : null,
      sections: [
        {
          key: 'lesson_mcq_test',
          title: quiz.title,
          exerciseKeys: ['lesson_mcq_test'],
          questionCount: quiz.questions.length,
          answerKeyStatus: quiz.answerKeyStatus,
        },
      ],
    };
    assessment = { ...aBase, contentHash: hashOf(aBase) };
  }

  const levelFolder = mapping.cefr.toLowerCase();
  const storageKey = `${targetStoragePrefix}/${levelFolder}/${file.filename}`;
  const media: BundleMedia = {
    key: mediaKeyOf('LEARNING_PRIVATE', storageKey),
    storage: 'LEARNING_PRIVATE',
    storageKey,
    kind: 'document',
    mimeType: MIME_BY_EXT[file.ext] ?? 'application/octet-stream',
    sizeBytes: file.sizeBytes,
    checksum: file.sha256,
    status: 'AVAILABLE',
    title,
    altText: null,
    description: `Original ${mapping.cefr} German learning source document (${file.filename})`,
  };

  return {
    file,
    mapping,
    lessonBlock,
    quiz,
    vocabulary,
    block,
    exercise,
    assessment,
    media,
    warnings,
  };
}
