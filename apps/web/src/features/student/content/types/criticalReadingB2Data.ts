// Types only, copied from apps/web/src/features/student/criticalReadingB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface CriticalReadingMCQ {
  id: number;
  question: string;
  options: {
    key: 'A' | 'B' | 'C' | 'D';
    text: string;
  }[];
  correctKey: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface CriticalReadingPassage {
  id: string;
  level: 'Easy' | 'Medium' | 'Hard';
  levelHindi: string;
  badgeColor: string;
  topicEnglish: string;
  topicHindi: string;
  suggestedTime: string;
  wordCount: number;
  englishPassage: string;
  hindiTranslation: string;
  keyVocabulary: {
    word: string;
    hindi: string;
    definition: string;
  }[];
  questions: CriticalReadingMCQ[];
}

export interface SkillDetail {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  descriptionEnglish: string;
  descriptionHindi: string;
  examplePassage?: string;
  exampleQuestion?: string;
  exampleAnswerEnglish?: string;
  exampleAnswerHindi?: string;
  subCategories?: {
    term: string;
    hindi: string;
    meaning: string;
  }[];
  criticalCheck?: {
    question: string;
    hindiQuestion: string;
    answer: string;
    hindiAnswer: string;
  };
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface CriticalReadingB2DataContent {
  CRITICAL_READING_B2_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; explanation: { english: string; hindi: string; simpleMeaningEnglish: string; simpleMeaningHindi: string; }; importancePoints: { id: number; english: string; hindi: string; icon: string; }[]; skills: SkillDetail[]; questionsToAsk: { id: number; english: string; hindi: string; }[]; stepsToImprove: { step: number; english: string; hindi: string; }[]; passages: CriticalReadingPassage[]; answerKeySummary: { level: string; answers: string; }[]; classroomActivity: { title: string; titleHindi: string; instructionEnglish: string; instructionHindi: string; prompts: { id: number; promptEnglish: string; promptHindi: string; }[]; }; };
}
