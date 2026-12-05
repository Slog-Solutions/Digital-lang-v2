// Types only, copied from apps/web/src/features/student/advListeningReadingC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface SkillItem {
  id: number;
  skillEnglish: string;
  skillHindi: string;
  meaningEnglish: string;
  meaningHindi: string;
}

export interface ActivityItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  descEnglish: string;
  descHindi: string;
}

export interface ComprehensionQuestion {
  id: number;
  questionEnglish: string;
  questionHindi: string;
  modelAnswerEnglish: string;
  modelAnswerHindi: string;
}

export interface ReadingPassage {
  id: number;
  levelTag: 'Medium–Advanced' | 'Advanced';
  topicEnglish: string;
  topicHindi: string;
  passageEnglish: string;
  passageHindi: string;
  vocabulary: { id: number; word: string; hindiMeaning: string }[];
  questions: ComprehensionQuestion[];
}

export interface ComparisonItem {
  id: number;
  listeningAspect: string;
  readingAspect: string;
}

export interface AssessmentActivityItem {
  id: number;
  activity: string;
  taskEnglish: string;
  taskHindi: string;
}

export interface StudentTaskItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  instructionEnglish: string;
  instructionHindi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface AdvListeningReadingC1DataContent {
  ADV_LISTENING_READING_C1_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; part1Listening: { titleEnglish: string; titleHindi: string; definitionEnglish: string; definitionHindi: string; exampleScenario: { introEnglish: string; introHindi: string; speaker1: string; speaker1Hindi: string; speaker2: string; speaker2Hindi: string; listenerChecklist: { id: number; qEnglish: string; qHindi: string; answer: string; }[]; }; skills: SkillItem[]; activities: ActivityItem[]; exampleLecture: { topicEnglish: string; topicHindi: string; transcriptEnglish: string; transcriptHindi: string; questions: ComprehensionQuestion[]; }; practiceTopics: { id: number; topicEnglish: string; topicHindi: string; }[]; }; part2Reading: { titleEnglish: string; titleHindi: string; definitionEnglish: string; definitionHindi: string; skills: SkillItem[]; techniques: { id: number; titleEnglish: string; descEnglish: string; descHindi: string; }[]; passages: ReadingPassage[]; }; comparison: ComparisonItem[]; assessmentActivities: AssessmentActivityItem[]; studentTasks: StudentTaskItem[]; };
}
