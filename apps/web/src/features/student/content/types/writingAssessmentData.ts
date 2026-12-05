// Types only, copied from apps/web/src/features/student/writingAssessmentData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface WritingAssessmentTask {
  id: number;
  taskNumber: number;
  title: string;
  hindiTitle: string;
  category: string;
  instructions: string;
  instructionsHindi: string;
  recommendedWords: string;
  topics?: {
    id: string;
    title: string;
    hindiTitle: string;
    promptText: string;
    guidelines?: string[];
    modelAnswer: string;
  }[];
  wordsList?: {
    word: string;
    hindiMeaning: string;
    example: string;
    modelSentence: string;
  }[];
  pictures?: {
    id: string;
    title: string;
    url: string;
    descriptionPrompt: string;
    checkpoints: string[];
    modelDescription: string;
  }[];
  dialogueSituations?: {
    id: string;
    title: string;
    hindiTitle: string;
    speakers: [string, string];
    context: string;
    modelDialogue: { speaker: string; text: string }[];
  }[];
  storyBeginnings?: {
    id: string;
    prompt: string;
    suggestedTitle: string;
    modelStory: string;
  }[];
  professionalTask?: {
    taskA: {
      title: string;
      position: string;
      requiredSections: string[];
      modelResume: {
        personalDetails: string;
        careerObjective: string;
        education: string;
        technicalSkills: string[];
        projects: string;
        certifications: string[];
        strengths: string[];
      };
    };
    taskB: {
      title: string;
      subject: string;
      recipient: string;
      modelEmail: string;
    };
  };
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface WritingAssessmentDataContent {
  WRITING_ASSESSMENT_TASKS: WritingAssessmentTask[];
}
