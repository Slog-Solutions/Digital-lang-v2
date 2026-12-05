// Types only, copied from apps/web/src/features/student/listeningReadingData.ts.
// That file is lesson content (now stored in the database); screens import
// these types instead of it, so the app never bundles or needs the content file.

export interface ComprehensionQuestion {
  id: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: 'A' | 'B' | 'C' | 'D';
  explanation: string;
}

export interface ListeningPassage {
  id: string;
  passageNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium';
  suggestedTime: string;
  transcript: string;
  audioKey: string;
  questions: ComprehensionQuestion[];
}

export interface ReadingPassage {
  id: string;
  passageNumber: number;
  title: string;
  difficulty: 'Easy' | 'Medium';
  suggestedTime: string;
  text: string;
  questions: ComprehensionQuestion[];
}

/** The lesson blocks from this file, keyed by their original constant names. */
export interface ListeningReadingDataContent {
  LISTENING_READING_DATA: { header: { level: string; unitName: string; displayName: string; badge: string; }; learningObjectives: string; video: { id: string; title: string; filename: string; description: string; primarySrc: string; secondarySrc: string; fallbackSrc: string; }; definition: { title: string; meaningEn: string; meaningHi: string; examples: string[]; }; instructions: { listening: string; reading: string; }; part1Listening: ListeningPassage[]; part2Reading: ReadingPassage[]; timeAndMarksTable: { section: string; time: string; questions: number; marks: number; }[]; totalSummary: { totalTime: string; totalQuestions: number; totalMarks: number; }; };
}
