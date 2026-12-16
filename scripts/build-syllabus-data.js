const fs = require('fs');
const path = require('path');

function readJsonFile(filePath) {
  const buf = fs.readFileSync(filePath);
  let s = buf.toString('utf16le');
  if (!s.trim().startsWith('{')) s = buf.toString('utf8');
  if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
  return JSON.parse(s);
}

const rootLines = fs.readFileSync('scripts/content-inputs/roots.json', 'utf16le').replace(/^\uFEFF/, '').trim().split('\n');
// Student score records were removed on 2026-12-03 (fictional demo data, archived outside Git in
// .local/archive/data/). Never read them again: STUDENT_SCORE_RECORDS must be generated empty.
// const scoreContent = fs.readFileSync('student_scores_dump.json', 'utf16le').replace(/^\uFEFF/, '');
// const studentScores = JSON.parse(scoreContent);
const studentScores = [];

const readingDumpContent = fs.readFileSync('scripts/content-inputs/sentences_clean.json', 'utf8');
const sentenceReadingData = JSON.parse(readingDumpContent);

const storiesContent = fs.readFileSync('scripts/content-inputs/stories_clean.json', 'utf8');
const storiesData = JSON.parse(storiesContent);

const tenseQuizzesData = readJsonFile('scripts/content-inputs/tense_wise_quizzes_dump.json').TENSE_WISE_QUIZZES_DATA;
const tensesDatabase = readJsonFile('scripts/content-inputs/tense_comprehension_dump.json').TENSES_DATABASE;

const rootMap = {};
for (const line of rootLines) {
  const [id, ...rest] = line.split('|');
  if (!id) continue;
  try {
    rootMap[id] = JSON.parse(rest.join('|'));
  } catch (e) {
    console.error('Failed to parse root:', id);
  }
}

// Function to recursively count lessons and exercises
function countItems(nodes) {
  let lessons = 0;
  let exercises = 0;
  let resources = 0;

  function traverse(list) {
    if (!list || !Array.isArray(list)) return;
    for (const item of list) {
      if (item.type === 'lesson') lessons++;
      else if (item.type === 'exercise') exercises++;
      else if (item.type === 'resource') resources++;
      if (item.children && Array.isArray(item.children)) {
        traverse(item.children);
      }
    }
  }

  traverse(nodes);
  return { lessons, exercises, resources, total: lessons + exercises + resources };
}

const spacesMeta = [
  {
    folderId: 'pre_a1',
    sidebarLabel: 'Pre_A1',
    displayName: 'Pre-A1 Placement Diagnostic',
    tag: 'Pre-A1 · Diagnostic',
    cefr: 'Pre-A1',
    iconType: 'sparkles',
    pickup: {
      unit: 'Moral Stories · Paragraph Reading',
      lesson: 'The Tortoise and the Hare (कछुआ और खरगोश)',
      category: 'Reading + Story Comprehension',
      timeEstimate: '6 min remaining',
      questionProgress: 'Story 1 of 5',
      description: 'Classic fable reading with parallel Hindi translation, vocabulary flashcards, audio models, and comprehension quiz.'
    }
  },
  {
    folderId: '02_level_a1_foundation',
    sidebarLabel: 'Level_A1_Foundation',
    displayName: 'A1 Foundation',
    tag: 'A1 · Foundation',
    cefr: 'A1',
    iconType: 'book',
    pickup: {
      unit: 'Unit 01 · Alphabet & Basic Sounds',
      lesson: 'Uppercase & Lowercase Letter Sounds',
      category: 'Phonics + Alphabet',
      timeEstimate: '10 min remaining',
      questionProgress: 'Lesson 1 of 48',
      description: 'Master English alphabet phonemes, capital and small letters, and phonemic blending.'
    }
  },
  {
    folderId: '03_level_a2_elementary',
    sidebarLabel: 'Level_A2_Elementary',
    displayName: 'A2 Elementary',
    tag: 'A2 · Elementary',
    cefr: 'A2',
    iconType: 'book',
    pickup: {
      unit: 'Unit 02 · Verb And Its Forms',
      lesson: 'Verb Forms & Conjugation Mastery: V1-V5 Forms',
      category: 'Grammar + Conjugation',
      timeEstimate: '8 min remaining',
      questionProgress: 'Lesson 1 of 9',
      description: 'Master regular and irregular verbs across V1 Base, V2 Past, V3 Participle, V4 -ing, and V5 -s/-es.'
    }
  },
  {
    folderId: '04_level_b1_intermediate',
    sidebarLabel: 'Level_B1_Intermediate',
    displayName: 'B1 Intermediate',
    tag: 'B1 · Intermediate',
    cefr: 'B1',
    iconType: 'book',
    pickup: {
      unit: 'Unit 01 · Narration And Experiences',
      lesson: 'Chronological Storytelling & Past Sequences',
      category: 'Storytelling + Speaking',
      timeEstimate: '12 min remaining',
      questionProgress: 'Lesson 1 of 6',
      description: 'Master personal storytelling, past continuous, past perfect sequencing, and structured narratives.'
    }
  },
  {
    folderId: '05_level_b2_upper_intermediate',
    sidebarLabel: 'Level_B2_Upper_Inter.',
    displayName: 'B2 Upper Intermediate',
    tag: 'B2 · Upper Inter.',
    cefr: 'B2',
    iconType: 'book',
    pickup: {
      unit: 'Unit 01 · Presentations & Rhetoric',
      lesson: 'Executive Presentations: Data & Visual Delivery',
      category: 'Public Speaking + Rhetoric',
      timeEstimate: '15 min remaining',
      questionProgress: 'Lesson 1 of 8',
      description: 'Executive public speaking: presenting graphs and charts, transitional devices, and audience engagement.'
    }
  },
  {
    folderId: '06_level_c1_advanced',
    sidebarLabel: 'Level_C1_Advanced',
    displayName: 'C1 Advanced',
    tag: 'C1 · Advanced',
    cefr: 'C1',
    iconType: 'book',
    pickup: {
      unit: 'Unit 01 · Professional Communication',
      lesson: 'Diplomatic Discourse & Nuanced Negotiations',
      category: 'Diplomacy + Oratory',
      timeEstimate: '18 min remaining',
      questionProgress: 'Lesson 1 of 6',
      description: 'Diplomatic English, nuanced rhetoric, non-confrontational phrasing, and executive communication.'
    }
  },
  {
    folderId: '07_pronunciation_lab',
    sidebarLabel: 'Pronunciation_Lab',
    displayName: 'Pronunciation Lab',
    tag: 'Ser 1 · Pronunciation',
    cefr: 'All Levels',
    iconType: 'audio',
    pickup: {
      unit: 'Module 02 · Minimal Pairs',
      lesson: 'Vowel & Consonant Minimal Pair Discrimination',
      category: 'Speech Analysis + Phonetics',
      timeEstimate: '6 min remaining',
      questionProgress: 'Question 27 of 30',
      description: 'Acoustic discrimination of phonemic pairs: /i:/ vs /ɪ/, /p/ vs /b/, /s/ vs /θ/ with pitch feedback.'
    }
  },
  {
    folderId: '08_rhythm_from_rain_land',
    sidebarLabel: 'Rhythm_Rain_Land',
    displayName: 'Rhythm Rain Land',
    tag: 'Ser 2 · Prosody',
    cefr: 'All Levels',
    iconType: 'music',
    pickup: {
      unit: 'Module 06 · 48 Rhythm Texts',
      lesson: 'Rhythm of Spoken English: Cadence & Prosody',
      category: 'Expressive Prosody + Rhythm',
      timeEstimate: '10 min remaining',
      questionProgress: 'Text 1 of 48',
      description: 'Connected speech drills, stress-timed rhythm, cadence chants, and expressive poetry recitation.'
    }
  },
  {
    folderId: '09_reading_and_listening_lab',
    sidebarLabel: 'Reading_Listening_Lab',
    displayName: 'Reading & Listening Lab',
    tag: 'Ser 3 · Comprehension',
    cefr: 'All Levels',
    iconType: 'headphones',
    pickup: {
      unit: 'Module 01 · Read Up Speed Up',
      lesson: 'Read Up Speed Up: Level 1 – A Day at the Library',
      category: 'Speed Reading + Audio Recall',
      timeEstimate: '5 min remaining',
      questionProgress: 'Question 5 of 5',
      description: 'Timed comprehension passages measuring words per minute, retention, and multi-accent listening.'
    }
  },
  {
    folderId: '10_grammar_and_test_bank',
    sidebarLabel: 'Grammar_And_Test_Bank',
    displayName: 'Grammar & Test Bank',
    tag: 'Ser 4 · Assessment',
    cefr: 'All Levels',
    iconType: 'notebook',
    pickup: {
      unit: 'Tense Wise Quizzes',
      lesson: 'Tense-Wise Diagnostics Exam (50 MCQs)',
      category: 'Grammar + 12 Tenses Diagnostic',
      timeEstimate: '25 min remaining',
      questionProgress: 'Question 1 of 50',
      description: 'Comprehensive 50-question diagnostic exam from the lab database assessing Present, Past, Future, and Mixed Tenses.'
    }
  },
  {
    folderId: '13_scores_and_progress',
    sidebarLabel: 'Scores_And_Progress',
    displayName: 'Scores & Progress',
    tag: 'Ser 5 · Analytics',
    cefr: 'Diagnostic',
    iconType: 'chart',
    pickup: {
      unit: 'Summary · Student Performance',
      lesson: 'Master Gradebook & CEFR Benchmark Radar',
      category: 'Progress Report + Analytics',
      timeEstimate: 'Interactive',
      questionProgress: '11 spaces tracked',
      description: 'Comprehensive skill radar charts, historical score trends, teacher evaluations, and remedial roadmaps.'
    }
  }
];

const compiledSpaces = spacesMeta.map(meta => {
  const root = rootMap[meta.folderId] || {};
  let children = root.children || [];

  // For pre_a1, customize children to expose the 5 stories + 60 sentences
  if (meta.folderId === 'pre_a1') {
    children = [
      {
        id: 'story_tortoise_and_hare',
        name: 'The_Tortoise_and_the_Hare',
        displayName: 'The Tortoise and the Hare (कछुआ और खरगोश)',
        type: 'lesson',
        description: 'Read the classic fable with bilingual Hindi paragraphs, audio models, vocabulary, and a 5-question comprehension quiz.',
        action: { type: 'story_reading', storyId: 'tortoise_and_hare' }
      },
      {
        id: 'story_lion_and_mouse',
        name: 'The_Lion_and_the_Mouse',
        displayName: 'The Lion and the Mouse (शेर और चूहा)',
        type: 'lesson',
        description: 'Learn that small acts of kindness bring great rewards with bilingual paragraphs and quizzes.',
        action: { type: 'story_reading', storyId: 'lion_and_mouse' }
      },
      {
        id: 'story_thirsty_crow',
        name: 'The_Thirsty_Crow',
        displayName: 'The Thirsty Crow (प्यासा कौआ)',
        type: 'lesson',
        description: 'Discover resourcefulness and problem-solving through this classic illustrated fable.',
        action: { type: 'story_reading', storyId: 'thirsty_crow' }
      },
      {
        id: 'story_boy_cried_wolf',
        name: 'The_Boy_Who_Cried_Wolf',
        displayName: 'The Boy Who Cried Wolf (झूठा चरवाहा और भेड़िया)',
        type: 'lesson',
        description: 'Explore the importance of honesty and trust through interactive bilingual paragraphs.',
        action: { type: 'story_reading', storyId: 'boy_cried_wolf' }
      },
      {
        id: 'story_king_midas',
        name: 'The_Golden_Touch_of_King_Midas',
        displayName: 'The Golden Touch of King Midas (राजा मिडास और स्वर्ण स्पर्श)',
        type: 'lesson',
        description: 'Examine greed and contentment through the ancient legendary myth of King Midas.',
        action: { type: 'story_reading', storyId: 'king_midas' }
      },
      {
        id: '01_pt_reading',
        name: 'Reading',
        displayName: '60 Progressive Bilingual Sentences (5 Levels)',
        type: 'exercise',
        description: 'Master 60 progressive sentences across 5 levels from Basics to Intermediate with native audio and Hindi translation drills.',
        action: { type: 'sentence_reading' }
      }
    ];
  }

  // For 10_grammar_and_test_bank, prioritize Tense Wise Quizzes (50 MCQs)
  if (meta.folderId === '10_grammar_and_test_bank') {
    const tenseUnit = children.find(c => c.id === '10_tense_quizzes');
    const otherUnits = children.filter(c => c.id !== '10_tense_quizzes');
    if (tenseUnit) {
      children = [
        {
          ...tenseUnit,
          displayName: 'Tense Wise Quizzes (50 Diagnostic MCQs)',
          description: 'Comprehensive 50-question diagnostic exam across Present, Past, Future, and Mixed Tenses with 25-minute timer and 12-tenses masterclass guide.',
          action: { type: 'tense_wise_quiz' }
        },
        ...otherUnits
      ];
    }
  }

  const counts = countItems(children);

  const spaceScores = studentScores.filter(s => s.folder_id === meta.folderId);
  const completedCount = spaceScores.length;
  const avgScore = spaceScores.length > 0
    ? Math.round(spaceScores.reduce((sum, s) => sum + s.percentage, 0) / spaceScores.length)
    : null;
  const recentScore = spaceScores[0];
  const totalMinutes = Math.round(spaceScores.reduce((sum, s) => sum + (s.time_spent_seconds || 0), 0) / 60);

  // Compute clean student progress:
  // For levels in curriculum, students start fresh (0% progress, 0 completed)
  // No fake default 60% or 83% for Level A2 Elementary or Pre-A1
  let progressPercent = 0;
  let finalCompletedCount = 0;

  if (meta.folderId === '13_scores_and_progress') {
    progressPercent = 100;
    finalCompletedCount = 11;
  }

  return {
    id: meta.folderId,
    slug: meta.folderId.replace(/^\d+_/, ''),
    sidebarLabel: meta.sidebarLabel,
    displayName: meta.displayName,
    tag: meta.tag,
    cefr: meta.cefr,
    description: root.description || '',
    iconType: meta.iconType,
    totalItems: counts.total || children.length,
    totalLessons: counts.lessons || children.filter(c => c.type === 'lesson').length,
    totalExercises: counts.exercises || children.filter(c => c.type === 'exercise').length,
    completedCount: finalCompletedCount,
    progressPercent,
    averageScore: avgScore,
    recentTestName: recentScore?.test_name,
    recentGrade: recentScore?.grade,
    timeSpentMinutes: totalMinutes,
    pickup: meta.pickup,
    units: children
  };
});

const tsContent = `/**
 * AUTOGENERATED SYLLABUS DATA FROM POSTGRESQL (syllabus_nodes & student_score_records)
 * Generated at: ${new Date().toISOString()}
 */

export interface SyllabusNodeItem {
  id: string;
  name: string;
  displayName: string;
  type: 'folder' | 'lesson' | 'exercise' | 'resource';
  description?: string;
  action?: {
    type: string;
    [key: string]: any;
  };
  objectives?: string[];
  children?: SyllabusNodeItem[];
}

export interface SyllabusSpace {
  id: string;
  slug: string;
  sidebarLabel: string;
  displayName: string;
  tag: string;
  cefr: string;
  description: string;
  iconType: 'check' | 'book' | 'lock' | 'audio' | 'music' | 'headphones' | 'notebook' | 'chart';
  totalItems: number;
  totalLessons: number;
  totalExercises: number;
  completedCount: number;
  progressPercent: number;
  averageScore: number | null;
  recentTestName?: string;
  recentGrade?: string;
  timeSpentMinutes: number;
  pickup: {
    unit: string;
    lesson: string;
    category: string;
    timeEstimate: string;
    questionProgress: string;
    description: string;
  };
  units: SyllabusNodeItem[];
}

export interface StudentScoreRecord {
  attemptId: string;
  studentId: string;
  studentName: string;
  testId: string;
  unitId: string;
  folderId: string;
  testName: string;
  testCategory: string;
  score: number;
  total: number;
  percentage: number;
  grade: string;
  difficulty: string;
  timeSpentSeconds: number;
  timestamp: number;
  formattedDate: string;
  recommendations?: string;
  teacherNotes?: string;
  teacherNotesDate?: string;
  recommendedReviewUnit?: string;
}

export interface ReadingSentence {
  id: number;
  en: string;
  hi: string;
  levelId: number;
  levelTitle: string;
  levelShortName: string;
  levelBadge: string;
}

export interface ReadingLevel {
  levelId: number;
  title: string;
  shortName: string;
  badge: string;
  rangeText: string;
  description: string;
  icon: string;
  sentences: ReadingSentence[];
}

export interface StoryVocabulary {
  word: string;
  hindi: string;
}

export interface StoryQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ParagraphStory {
  id: string;
  storyNumber: number;
  title: string;
  hindiTitle: string;
  icon: string;
  image?: string;
  imageAlt?: string;
  englishParagraphs: string[];
  hindiParagraphs: string[];
  englishMoral: string;
  hindiMoral: string;
  vocabulary: StoryVocabulary[];
  quiz: StoryQuizQuestion[];
}

export interface TenseQuizQuestion {
  id: number;
  number: number;
  section: string;
  question: string;
  options: string[];
  correctAnswer: string;
  correctIndex: number;
  explanation: string;
}

export interface TenseQuizSection {
  id: string;
  title: string;
  range: string;
  marks: number;
  startIdx: number;
  endIdx: number;
  description: string;
}

export interface TenseWiseQuizzesData {
  id: string;
  title: string;
  subtitle: string;
  unitId: string;
  timeLimitMinutes: number;
  timeLimitSeconds: number;
  totalMarks: number;
  passingScore: number;
  sections: TenseQuizSection[];
  questions: TenseQuizQuestion[];
}

export interface TenseMicroQuizItem {
  id: string;
  question: string;
  verb: string;
  options: string[];
  answer: string;
  explanation: string;
}

export interface TenseReference {
  id: string;
  name: string;
  category: string;
  lessonId: number;
  lessonTitle: string;
  formula: string;
  usage: string;
  keywords: string[];
  commonMistakes: string[];
  summary: string;
  quiz: TenseMicroQuizItem[];
}

export const TENSE_WISE_QUIZZES_DATA: TenseWiseQuizzesData = ${JSON.stringify(tenseQuizzesData, null, 2)};

export const TENSES_DATABASE: TenseReference[] = ${JSON.stringify(tensesDatabase, null, 2)};

export const PRE_A1_STORIES: ParagraphStory[] = ${JSON.stringify(storiesData.PARAGRAPH_STORIES, null, 2)};

export const SENTENCE_READING_DATA: {
  ALL_SENTENCES: ReadingSentence[];
  SENTENCE_READING_LEVELS: ReadingLevel[];
} = ${JSON.stringify(sentenceReadingData, null, 2)};

export const STUDENT_SCORE_RECORDS: StudentScoreRecord[] = ${JSON.stringify(studentScores.map(s => ({
  attemptId: s.attempt_id,
  studentId: s.student_id,
  studentName: s.student_name,
  testId: s.test_id,
  unitId: s.unit_id,
  folderId: s.folder_id,
  testName: s.test_name,
  testCategory: s.test_category,
  score: s.score,
  total: s.total,
  percentage: s.percentage,
  grade: s.grade,
  difficulty: s.difficulty,
  timeSpentSeconds: s.time_spent_seconds,
  timestamp: s.timestamp,
  formattedDate: s.formatted_date,
  recommendations: s.recommendations,
  teacherNotes: s.teacher_notes,
  teacherNotesDate: s.teacher_notes_date,
  recommendedReviewUnit: s.recommended_review_unit
})), null, 2)};

export const DATABASE_SYLLABUS_SPACES: SyllabusSpace[] = ${JSON.stringify(compiledSpaces, null, 2)};

export function getSyllabusSpace(idOrLabel: string): SyllabusSpace | undefined {
  return DATABASE_SYLLABUS_SPACES.find(
    s => s.id === idOrLabel || s.sidebarLabel === idOrLabel || s.slug === idOrLabel
  );
}

export function getScoresForSpace(folderId: string): StudentScoreRecord[] {
  return STUDENT_SCORE_RECORDS.filter(s => s.folderId === folderId);
}

export function getStudentOverallSummary() {
  const totalAttempts = STUDENT_SCORE_RECORDS.length;
  const avgScore = totalAttempts > 0
    ? Math.round(STUDENT_SCORE_RECORDS.reduce((sum, s) => sum + s.percentage, 0) / totalAttempts)
    : 0;
  const totalSeconds = STUDENT_SCORE_RECORDS.reduce((sum, s) => sum + s.timeSpentSeconds, 0);
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.round((totalSeconds % 3600) / 60);

  return {
    totalAttempts,
    averageScore: avgScore,
    totalMinutes: Math.round(totalSeconds / 60),
    timeString: hours > 0 ? \`\${hours}h \${mins}m\` : \`\${mins}m\`,
    completedSpacesCount: new Set(STUDENT_SCORE_RECORDS.map(s => s.folderId)).size,
    streakDays: 7
  };
}
`;

fs.writeFileSync('apps/web/src/features/student/syllabus-data.ts', tsContent, 'utf8');
console.log('Successfully generated apps/web/src/features/student/syllabus-data.ts with clean PRE_A1_STORIES and SENTENCE_READING_DATA!');
