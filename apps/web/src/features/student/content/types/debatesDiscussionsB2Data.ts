// Types only, copied from apps/web/src/features/student/debatesDiscussionsB2Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface DebateVsDiscussionComparison {
  id: number;
  parameterEnglish: string;
  parameterHindi: string;
  debateEnglish: string;
  debateHindi: string;
  discussionEnglish: string;
  discussionHindi: string;
}

export interface EssentialSkillItem {
  id: number;
  nameEnglish: string;
  nameHindi: string;
  explanationEnglish: string;
  explanationHindi: string;
  exampleSentenceEnglish?: string;
  exampleSentenceHindi?: string;
  iconName: string;
}

export interface DebateSentenceItem {
  id: number;
  category: 'belief' | 'support' | 'disagree' | 'reasoning' | 'counter' | 'conclusion';
  categoryLabel: string;
  sentenceEnglish: string;
  sentenceHindi: string;
}

export interface DiscussionSentenceItem {
  id: number;
  category: 'initiate' | 'ask_opinion' | 'add_point' | 'clarify' | 'alternative' | 'solution';
  categoryLabel: string;
  sentenceEnglish: string;
  sentenceHindi: string;
}

export interface DebateStageItem {
  id: number;
  stageNumber: number;
  titleEnglish: string;
  titleHindi: string;
  descriptionEnglish: string;
  descriptionHindi: string;
  keyPhrases: string[];
}

export interface SampleDebateTurn {
  id: number;
  speaker: string;
  role: 'For the Motion' | 'Against the Motion' | 'Conclusion';
  roleHindi: 'समर्थन में' | 'विरोध में' | 'निष्कर्ष';
  speechEnglish: string;
  speechHindi: string;
  badgeColor: string;
}

export interface GDRoleItem {
  id: number;
  roleEnglish: string;
  roleHindi: string;
  responsibilityEnglish: string;
  responsibilityHindi: string;
  starterPhrase: string;
}

export interface SampleGDTurn {
  id: number;
  speaker: string;
  roleTag: string;
  speechEnglish: string;
  speechHindi: string;
}

export interface TopicItem {
  id: number;
  level: 'Easy' | 'Medium' | 'Hard';
  titleEnglish: string;
  titleHindi: string;
}

export interface ClassroomActivityItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  instructionsEnglish: string[];
  instructionsHindi: string[];
  durationMinutes: number;
  type: 'debate' | 'think_pair_share' | 'agree_disagree' | 'problem_solving';
}

export interface AgreeDisagreeStatement {
  id: number;
  statementEnglish: string;
  statementHindi: string;
  modelArgumentsFor: string;
  modelArgumentsAgainst: string;
}

export interface EvaluationCriterion {
  id: number;
  parameter: string;
  parameterHindi: string;
  whatToEvaluate: string;
  whatToEvaluateHindi: string;
  maxMarks: number;
}

export interface PracticeTaskItem {
  id: number;
  titleEnglish: string;
  titleHindi: string;
  suggestedMinutes: number;
  type: 'debate' | 'discussion';
  promptEnglish: string;
  promptHindi: string;
  keyPointsGuide: string[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface DebatesDiscussionsB2DataContent {
  DEBATES_DISCUSSIONS_B2_DATA: { level: string; unitId: string; title: string; hindiTitle: string; subheading: string; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; debateDefinition: { english: string; hindi: string; exampleTopic: { topicEnglish: string; topicHindi: string; forEnglish: string; forHindi: string; againstEnglish: string; againstHindi: string; }; }; discussionDefinition: { english: string; hindi: string; exampleTopic: { topicEnglish: string; topicHindi: string; discussionPoints: { id: number; english: string; hindi: string; }[]; }; }; comparison: DebateVsDiscussionComparison[]; skills: EssentialSkillItem[]; debateSentences: DebateSentenceItem[]; discussionSentences: DiscussionSentenceItem[]; debateStages: DebateStageItem[]; sampleDebate: { topicEnglish: string; topicHindi: string; turns: SampleDebateTurn[]; }; groupDiscussionGuide: { definitionEnglish: string; definitionHindi: string; roles: GDRoleItem[]; sampleGD: { topicEnglish: string; topicHindi: string; turns: SampleGDTurn[]; }; }; topics: { instructionEnglish: string; instructionHindi: string; easy: TopicItem[]; medium: TopicItem[]; hard: TopicItem[]; }; classroomActivities: { act1: { id: number; titleEnglish: string; titleHindi: string; instructionsEnglish: string[]; instructionsHindi: string[]; durationSeconds: number; }; act2: { id: number; titleEnglish: string; titleHindi: string; stepsEnglish: string[]; stepsHindi: string[]; durationSeconds: number; }; act3: { id: number; titleEnglish: string; titleHindi: string; instructionEnglish: string; instructionHindi: string; statements: AgreeDisagreeStatement[]; }; act4: { id: number; titleEnglish: string; titleHindi: string; situationEnglish: string; situationHindi: string; questions: { id: number; qEnglish: string; qHindi: string; }[]; }; }; evaluationCriteria: EvaluationCriterion[]; practiceChecklist: { titleEnglish: string; titleHindi: string; subtitle: string; teacherTipEnglish: string; teacherTipHindi: string; tasks: PracticeTaskItem[]; }; };
}
