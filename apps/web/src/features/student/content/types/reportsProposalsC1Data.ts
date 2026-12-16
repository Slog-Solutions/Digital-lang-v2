// Types only, copied from apps/web/src/features/student/reportsProposalsC1Data.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface VideoMasterclass {
  title: string;
  hindiTitle: string;
  description: string;
  primarySrc: string;
  secondarySrc: string;
  fallbackSrc: string;
  durationText: string;
  tag: string;
}

export interface ReportStructureItem {
  id: number;
  section: string;
  explanation: string;
  hindiMeaning: string;
  keyPhrases: string[];
}

export interface ModelReport {
  id: string;
  title: string;
  hindiTitle: string;
  category: string;
  introduction: {
    english: string;
    hindi: string;
  };
  details: {
    english: string;
    hindi: string;
  };
  conclusion: {
    english: string;
    hindi: string;
  };
  submittedBy?: {
    english: string;
    hindi: string;
  };
}

export interface ProposalTypeItem {
  id: number;
  type: string;
  explanation: string;
  hindiMeaning: string;
  exampleTopic: string;
}

export interface ProposalStructureItem {
  id: number;
  section: string;
  explanation: string;
  hindiMeaning: string;
  essentialContent: string;
}

export interface ModelProposal {
  id: string;
  title: string;
  hindiTitle: string;
  submittedTo?: {
    english: string;
    hindi: string;
  };
  introduction: {
    english: string;
    hindi: string;
  };
  problemStatement?: {
    english: string;
    hindi: string;
  };
  objectives?: {
    english: string[];
    hindi: string[];
  };
  proposedActivities?: {
    english: string;
    hindi: string;
  };
  proposedSolution?: {
    english: string;
    hindi: string;
  };
  resourcesRequired?: {
    english: string[];
    hindi: string[];
  };
  expectedOutcomes?: {
    english: string;
    hindi: string;
  };
  expectedBenefits?: {
    english: string[];
    hindi: string[];
  };
  conclusion: {
    english: string;
    hindi: string;
  };
  submittedBy?: {
    english: string;
    hindi: string;
  };
}

export interface ComparisonPoint {
  id: number;
  criterion: string;
  reportWriting: {
    english: string;
    hindi: string;
  };
  proposalWriting: {
    english: string;
    hindi: string;
  };
}

export interface VocabularyItem {
  id: number;
  word: string;
  hindiMeaning: string;
  partOfSpeech: string;
  exampleSentence: string;
  hindiSentence: string;
}

export interface WritingTask {
  id: string;
  taskNumber: number;
  type: 'report' | 'proposal';
  title: string;
  hindiTitle: string;
  promptEnglish: string;
  promptHindi: string;
  mandatoryPoints: {
    english: string;
    hindi: string;
  }[];
  modelHint: string;
}

export interface AssessmentRubricCriterion {
  id: string;
  name: string;
  hindiName: string;
  maxMarks: number;
  descriptors: {
    excellent: string;
    adequate: string;
    needsImprovement: string;
  };
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ReportsProposalsC1DataContent {
  REPORTS_PROPOSALS_C1_DATA: { header: { title: string; hindiTitle: string; level: string; overviewEnglish: string; overviewHindi: string; }; video: { title: string; hindiTitle: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; durationText: string; tag: string; }; part1Report: { definition: { english: string; hindi: string; coreQuestions: { q: string; hi: string; }[]; examples: { id: number; english: string; hindi: string; context: string; }[]; }; purposes: { id: number; english: string; hindi: string; }[]; structure: ReportStructureItem[]; rules: { id: number; rule: string; hindi: string; }[]; modelReports: ModelReport[]; }; part2Proposal: { definition: { english: string; hindi: string; simpleExample: { scenarioEnglish: string; scenarioHindi: string; pillars: { point: string; hindi: string; explanation: string; }[]; }; }; purposes: { id: number; english: string; hindi: string; }[]; types: ProposalTypeItem[]; structure: ProposalStructureItem[]; rules: { id: number; rule: string; hindi: string; }[]; modelProposals: ModelProposal[]; }; part3Differences: { title: string; mnemonic: { reportMnemonic: string; proposalMnemonic: string; }; comparisons: ComparisonPoint[]; }; part4Vocabulary: VocabularyItem[]; part5WritingTasks: { reportTasks: WritingTask[]; proposalTasks: WritingTask[]; }; part6AssessmentRubric: { totalMarks: number; criteria: AssessmentRubricCriterion[]; }; };
}
