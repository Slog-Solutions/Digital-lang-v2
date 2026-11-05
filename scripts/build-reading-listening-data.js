const fs = require('fs');

function readJson(file) {
  const buf = fs.readFileSync(file);
  let s = buf.toString('utf16le');
  if (!s.trim().startsWith('{')) s = buf.toString('utf8');
  if (s.charCodeAt(0) === 0xfeff) s = s.slice(1);
  return JSON.parse(s.trim());
}

const r = readJson('read_up_speed_up_dump.json');
const a = readJson('active_listening_lab_dump.json');

const content = `/**
 * READING & LISTENING LAB DATA
 * Extracted directly from PostgreSQL database (learning_modules_data)
 */

export interface SpeedReadingQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  correctLetter?: string;
  explanation: string;
}

export interface SpeedReadingExercise {
  id: string;
  number: number;
  level: string;
  levelCode: 'easy' | 'medium' | 'advanced';
  title: string;
  badge: string;
  durationMinutes: number;
  durationSeconds: number;
  instruction: string;
  passage: string;
  questions: SpeedReadingQuestion[];
}

export interface SpeedReadingBenchmark {
  range: string;
  label: string;
  desc: string;
}

export interface SpeedReadingCustomLevel {
  id: string;
  number: number;
  level: string;
  title: string;
  badge: string;
  instruction: string;
  defaultSampleText: string;
  benchmarks: SpeedReadingBenchmark[];
}

export interface ReadUpSpeedUpData {
  unitId: string;
  title: string;
  subtitle: string;
  labBreadcrumb: string;
  exercises: SpeedReadingExercise[];
  customLevel: SpeedReadingCustomLevel;
}

export interface ActiveListeningHeader {
  folderId: string;
  folderName: string;
  unitId: string;
  unitName: string;
  displayName: string;
  badge: string;
  learningObjectives: string;
}

export interface ActiveListeningMCQQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  explanation: string;
}

export interface ActiveListeningClozeQuestion {
  id: number;
  promptPrefix: string;
  promptSuffix: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export interface ActiveListeningExercise1 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  passage: string;
  questions: ActiveListeningMCQQuestion[];
}

export interface ActiveListeningExercise2 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  questions: ActiveListeningClozeQuestion[];
}

export interface ActiveListeningKeyPoint {
  id: string;
  title: string;
  description: string;
  keywords: string[];
}

export interface ActiveListeningExercise4 {
  id: string;
  title: string;
  subtitle: string;
  instruction: string;
  narratorLabel: string;
  passage: string;
  activityTitle: string;
  activityPrompt: string;
  minSentences: number;
  maxSentences: number;
  recommendedWordsMin: number;
  recommendedWordsMax: number;
  keyPoints: ActiveListeningKeyPoint[];
  sampleRetelling: string;
}

export interface ActiveListeningVideo {
  id: string;
  title: string;
  filename: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
}

export interface ActiveListeningLabData {
  header: ActiveListeningHeader;
  video: ActiveListeningVideo;
  exercise1: ActiveListeningExercise1;
  exercise2: ActiveListeningExercise2;
  exercise4: ActiveListeningExercise4;
}

export const READ_UP_SPEED_UP_DATA: ReadUpSpeedUpData = ${JSON.stringify(r.READ_UP_SPEED_UP_DATA, null, 2)};

export const ACTIVE_LISTENING_LAB_DATA: ActiveListeningLabData = ${JSON.stringify(a.ACTIVE_LISTENING_LAB_DATA, null, 2)};
`;

fs.writeFileSync('apps/web/src/features/student/reading-listening-data.ts', content, 'utf8');
console.log('Generated apps/web/src/features/student/reading-listening-data.ts successfully!');
