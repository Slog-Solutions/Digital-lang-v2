import { apiFetch } from './api-client';

/** Mirrors apps/server/src/modules/student-reports/student-reports.service.ts. */
export type StudentStatus = 'EXCELLING' | 'ON_TRACK' | 'NEEDS_ATTENTION' | 'AT_RISK' | 'INACTIVE' | 'NOT_STARTED';

export interface AttemptError {
  prompt: string;
  given: string | null;
  correct: string | null;
  section?: string | null;
  explanation?: string | null;
}

export interface AttemptSection {
  name: string;
  score: number;
  total: number;
  percentage: number;
}

export interface AttemptView {
  id: string;
  source: 'EXERCISE' | 'LINGO' | 'LEGACY';
  title: string;
  category: string;
  status: 'COMPLETED' | 'IN_PROGRESS';
  percentage: number | null;
  score: number | null;
  total: number | null;
  passed: boolean | null;
  grade: string | null;
  difficulty: string | null;
  startedAt: string;
  submittedAt: string | null;
  durationSec: number | null;
  attemptNo: number | null;
  sections: AttemptSection[];
  weakAreas: string[];
  recommendations: string | null;
  teacherNotes: string | null;
  override: { oldScore: number | null; newScore: number; reason: string } | null;
  errorCount: number;
  errors: AttemptError[];
}

export interface StudentSummary {
  id: string;
  serviceNumber: string;
  fullName: string;
  active: boolean;
  status: StudentStatus;
  attempts: number;
  passed: number;
  failed: number;
  avgPercentage: number | null;
  bestPercentage: number | null;
  lastPercentage: number | null;
  trend: number | null;
  spark: number[];
  timeSpentSec: number;
  lastActiveAt: string | null;
  activeDays7: number;
  assignmentsTotal: number;
  assignmentsCompleted: number;
  assignmentsOverdue: number;
  dictionaryLookups: number;
  flags: string[];
}

export interface ClassReport {
  batch: { id: string; code: string; name: string };
  passMark: number;
  generatedAt: string;
  kpis: {
    students: number;
    activeLast7Days: number;
    totalAttempts: number;
    avgPercentage: number | null;
    passRate: number | null;
    needAttention: number;
    totalTimeSec: number;
    overdueAssignments: number;
  };
  statusCounts: Record<StudentStatus, number>;
  distribution: Array<{ label: string; count: number }>;
  categories: Array<{ category: string; attempts: number; avgPercentage: number; passRate: number }>;
  weakAreas: Array<{ name: string; students: number; occurrences: number }>;
  daily: Array<{ date: string; attempts: number; activeStudents: number }>;
  students: StudentSummary[];
}

export interface TimelineEntry {
  at: string;
  kind: string;
  title: string;
  detail: string | null;
  tone: 'good' | 'bad' | 'neutral' | 'info';
}

export interface LiveActivity {
  sessionId: string;
  sessionTitle: string;
  date: string;
  groupIndex: number;
  activityLabel: string;
  topic: string | null;
  role: string;
  groupmates: string[];
  recordings: Array<{ id: string; kind: string; status: string; durationMs: number | null; createdAt: string }>;
  roundTable: { turns: number; speakingMs: number } | null;
}

export interface StudentReport {
  student: {
    id: string;
    serviceNumber: string;
    fullName: string;
    rank: string | null;
    active: boolean;
    createdAt: string;
    classes: Array<{ id: string; code: string; name: string; enrolledAt: string }>;
  };
  passMark: number;
  generatedAt: string;
  status: StudentStatus;
  flags: string[];
  summary: {
    attempts: number;
    passed: number;
    failed: number;
    inProgress: number;
    avgPercentage: number | null;
    bestPercentage: number | null;
    worstPercentage: number | null;
    trend: number | null;
    timeSpentSec: number;
    activeDays: number;
    streakDays: number;
    firstActivityAt: string | null;
    lastActivityAt: string | null;
    totalErrors: number;
    signIns: number;
    liveActivities: number;
    recordings: number;
  };
  assignmentStats: { total: number; completed: number; inProgress: number; pending: number; overdue: number };
  scoreTrend: Array<{ at: string; percentage: number; title: string; passed: boolean }>;
  categories: Array<{
    category: string;
    attempts: number;
    avgPercentage: number;
    bestPercentage: number;
    passRate: number;
    timeSpentSec: number;
  }>;
  weakAreas: Array<{ name: string; occurrences: number; lastSeenAt: string }>;
  attempts: AttemptView[];
  assignments: Array<{
    id: string;
    title: string;
    type: string;
    assignedAt: string;
    dueAt: string | null;
    status: 'COMPLETED' | 'IN_PROGRESS' | 'OVERDUE' | 'PENDING';
    attempts: number;
    bestPercentage: number | null;
    lastSubmittedAt: string | null;
  }>;
  liveActivities: LiveActivity[];
  dictionary: {
    total: number;
    found: number;
    notFound: number;
    top: Array<{ word: string; count: number }>;
    recent: Array<{ word: string; found: boolean; at: string }>;
  };
  skills: Array<{ skill: string; latest: number; first: number; samples: number; history: Array<{ at: string; score: number }> }>;
  activityByDay: Array<{ date: string; events: number; minutes: number }>;
  sessions: Array<{ signedInAt: string; signedOutAt: string | null; seatNo: number | null; durationSec: number | null }>;
  timeline: TimelineEntry[];
}

export interface ReportClass {
  id: string;
  code: string;
  name: string;
  students: number;
}

export const studentReportsApi = {
  classes: () => apiFetch<ReportClass[]>('/student-reports/classes'),
  classReport: (batchId: string, passMark: number) => apiFetch<ClassReport>(`/student-reports/classes/${batchId}?passMark=${passMark}`),
  studentReport: (studentId: string, passMark: number) => apiFetch<StudentReport>(`/student-reports/students/${studentId}?passMark=${passMark}`),
};
