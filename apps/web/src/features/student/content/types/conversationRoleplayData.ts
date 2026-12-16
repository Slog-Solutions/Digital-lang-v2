// Types only, copied from apps/web/src/features/student/conversationRoleplayData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ConversationTurn {
  id: string;
  speaker: string;
  speakerRole: string;
  speakerHindi?: string;
  englishText: string;
  hindiText: string;
}

export interface DialogueModule {
  id: string;
  title: string;
  situation: string;
  imageUrl: string;
  alt: string;
  turns: ConversationTurn[];
}

export interface RoleplayActivity {
  id: string;
  title: string;
  imageUrl: string;
  alt: string;
  roleA: string;
  roleB: string;
  situation: string;
  usefulSentences: {
    english: string;
    hindi: string;
  }[];
  speakingTimeLimitSec: number;
}

export interface DialogueCompletionQuestion {
  id: number;
  promptSpeakerA: string;
  promptSpeakerB: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ConversationRoleplayDataContent {
  CONVERSATION_ROLEPLAY_DATA: { header: { level: string; unitName: string; displayName: string; badge: string; }; learningObjectives: string; video: { id: string; title: string; filename: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; definitions: { conversation: { title: string; english: string; hindi: string; examples: { en: string; hi: string; }[]; }; roleplay: { title: string; english: string; hindi: string; examples: string[]; differenceTable: { feature: string; conversation: string; roleplay: string; }[]; }; }; commonSentences: { title: string; subtitle: string; categories: { id: string; title: string; sentences: { english: string; hindi: string; }[]; }[]; }; dailyConversations: DialogueModule[]; roleplayActivities: RoleplayActivity[]; completionQuiz: { title: string; subtitle: string; totalQuestions: number; questions: DialogueCompletionQuestion[]; }; };
}
