// Types only, copied from apps/web/src/features/student/speakingAssessmentData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface SpeakingAssessmentTask {
  id: number;
  taskNumber: number;
  heading: string;
  topic: string;
  imageSrc: string;
  category: string;
  timeLimitSeconds: number; // 180 seconds = 3 minutes
  guidingQuestions: string[];
  suggestedVocabulary: string[];
  sampleDescription: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface SpeakingAssessmentDataContent {
  SPEAKING_ASSESSMENT_TASKS: SpeakingAssessmentTask[];
}
