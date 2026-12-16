// Types only, copied from apps/web/src/features/student/authenticListeningB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface MasterclassVideo {
  id: string;
  slotNumber: 1 | 2;
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface AuthenticScenarioExample {
  id: number;
  slug: string;
  titleEnglish: string;
  titleHindi: string;
  category: string;
  iconName: 'MessageCircle' | 'Plane' | 'Briefcase' | 'Tv' | 'GraduationCap' | 'ShoppingBag';
  descriptionEnglish: string;
  descriptionHindi: string;
  setting: string;
  speakers: string[];
  ambientType: string;
  audioTranscript: string;
  transcriptHindi: string;
  listeningTipEnglish: string;
  listeningTipHindi: string;
  questions: {
    id: number;
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
  }[];
}

export interface ListeningFeature {
  id: number;
  feature: string;
  englishExplanation: string;
  hindiExplanation: string;
  icon: string;
  exampleSpoken: string;
}

export interface ListeningActivityType {
  id: number;
  activity: string;
  studentTask: string;
  hindiTask: string;
  iconName: string;
  exampleExercise: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface AuthenticListeningB2DataContent {
  AUTHENTIC_LISTENING_B2_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; masterclassVideos: MasterclassVideo[]; explanation: { definitionEnglish: string; definitionHindi: string; keyDifferentiatorEnglish: string; keyDifferentiatorHindi: string; }; scenarios: AuthenticScenarioExample[]; features: ListeningFeature[]; labActivities: ListeningActivityType[]; };
}
