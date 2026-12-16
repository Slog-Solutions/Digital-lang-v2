// Types only, copied from apps/web/src/features/student/groupDiscussionData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface GDObjective {
  id: number;
  objectiveEnglish: string;
  hindiMeaning: string;
}

export interface GDRuleItem {
  id: number;
  english: string;
  hindi: string;
}

export interface GDOpenerPhrase {
  id: number;
  englishSentence: string;
  hindiMeaning: string;
}

export interface GDPhraseCategory {
  id: string;
  categoryTitleEnglish: string;
  categoryTitleHindi: string;
  phrases: { english: string; hindi: string }[];
}

export interface GDSampleTurn {
  id: string;
  speaker: string;
  roleTag: string;
  englishText: string;
  hindiText: string;
  audioKey: string;
}

export interface GDSampleDiscussion {
  id: string;
  topicNumber: number;
  titleEnglish: string;
  titleHindi: string;
  difficulty: 'Easy' | 'Medium' | 'Advanced';
  badgeColor: string;
  turns: GDSampleTurn[];
  conclusionEnglish: string;
  conclusionHindi: string;
}

export interface GDActivityStatement {
  id: string;
  statementEnglish: string;
  statementHindi: string;
}

export interface GDProblemSituation {
  id: string;
  situationNumber: number;
  situationEnglish: string;
  situationHindi: string;
}

export interface GDRoleDefinition {
  id: string;
  studentLabel: string;
  roleTitleEnglish: string;
  roleTitleHindi: string;
  responsibilityEnglish: string;
  responsibilityHindi: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface GroupDiscussionDataContent {
  GROUP_DISCUSSION_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; section1Definition: { headingEnglish: string; headingHindi: string; english: string; hindi: string; example: { topicEnglish: string; topicHindi: string; dialogue: { speaker: string; englishText: string; hindiText: string; }[]; }; }; section2Objectives: GDObjective[]; section3Rules: { headingEnglish: string; headingHindi: string; dos: GDRuleItem[]; donts: GDRuleItem[]; }; section4StartingGD: { headingEnglish: string; headingHindi: string; sentences: GDOpenerPhrase[]; exampleOpening: { english: string; hindi: string; }; }; section5UsefulSentences: GDPhraseCategory[]; section6SampleTopics: GDSampleDiscussion[]; section7Activities: { activity1Opinions: { titleEnglish: string; titleHindi: string; difficulty: string; instructions: string; instructionsHindi: string; practiceSentenceEnglish: string; practiceSentenceHindi: string; topics: string[]; }; activity2AgreeDisagree: { titleEnglish: string; titleHindi: string; difficulty: string; instructions: string; instructionsHindi: string; statements: GDActivityStatement[]; }; activity3ProblemSolving: { titleEnglish: string; titleHindi: string; difficulty: string; situations: GDProblemSituation[]; }; activity4RoleBased: { titleEnglish: string; titleHindi: string; instructionsEnglish: string; instructionsHindi: string; roles: GDRoleDefinition[]; }; }; section8PracticeTest: { headingEnglish: string; headingHindi: string; badge: string; topicEnglish: string; topicHindi: string; groupSize: string; timeLimitMinutes: number; instructions: string[]; instructionsHindi: string[]; questionsToDiscuss: string[]; questionsToDiscussHindi: string[]; }; };
}
