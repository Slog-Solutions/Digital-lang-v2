// Types only, copied from apps/web/src/features/student/interviewListeningData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface InterviewTypeItem {
  id: number;
  typeEnglish: string;
  typeHindi: string;
  explanationHindi: string;
}

export interface CommonInterviewQuestion {
  id: number;
  questionNumber: number;
  questionEnglish: string;
  questionHindi: string;
  answerEnglish: string;
  answerHindi: string;
  audioKey: string;
  category: 'intro' | 'strengths' | 'goals' | 'teamwork' | 'behavioral' | 'closing';
}

export interface InterviewConversationTurn {
  id: string;
  speaker: 'Interviewer' | 'Candidate';
  englishText: string;
  hindiText: string;
  audioKey: string;
}

export interface MockInterviewPrompt {
  id: number;
  instructorQuestion: string;
  instructorQuestionHindi: string;
  idealAnswerPoints: string[];
  audioKey: string;
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface InterviewListeningDataContent {
  INTERVIEW_LISTENING_DATA: { unitId: string; title: string; hindiTitle: string; level: string; subtitle: string; video: { title: string; description: string; filename: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; section1Definition: { headingEnglish: string; headingHindi: string; english: string; hindi: string; example: { interviewerEnglish: string; interviewerHindi: string; candidateEnglish: string; candidateHindi: string; }; }; section2Types: InterviewTypeItem[]; section3SelfIntro: { headingEnglish: string; headingHindi: string; contextEnglish: string; contextHindi: string; exampleEnglish: string; exampleHindi: string; audioKey: string; }; section4CommonQuestions: CommonInterviewQuestion[]; section5ConversationExample: InterviewConversationTurn[]; section6InstructorInterview: MockInterviewPrompt[]; };
}
