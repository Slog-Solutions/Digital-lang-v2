import { ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { gradeFromPercentage, NO_WRITTEN_FEEDBACK, UserRole, type ClassActivityEntry } from '@lab/shared';
import { getActivity, hasActivity } from '@lab/shared/activities';
import type { ActivityType } from '@lab/shared';
import { PrismaService } from '../../prisma/prisma.service';
import type { JwtPayload } from '../auth/auth.service';
import { BatchAccessService } from '../batches/batch-access.service';
import { ClassHistoryService } from '../batches/class-history.service';

export const DEFAULT_PASS_MARK = 50;
const DAY_MS = 86_400_000;

export type AttemptSource = 'EXERCISE' | 'LINGO' | 'LEGACY';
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

export interface AttemptWrittenIssue {
  ruleName: string;
  category: string;
  original: string;
  suggestion: string;
  explanation: string;
}

export interface AttemptWrittenRubricItem {
  label: string;
  score: number;
  maxScore: number;
}

export interface AttemptRoutineValidation {
  isRoutine: boolean;
  verdict: 'Verified Morning Routine' | 'Not a Routine';
  confidenceScore: number;
  detectedActivities: string[];
  detectedTimeExpressions: string[];
  reason: string;
}

export interface AttemptVoiceResponse {
  questionIndex: number;
  questionPrompt: string;
  writtenAnswer?: string;
  audioDataUrl?: string;
  durationSeconds?: number;
  isSimulated?: boolean;
  score?: number;
  grade?: string;
}

export interface AttemptWrittenSubmission {
  taskType: string;
  prompt?: string;
  submittedText: string;
  correctedText?: string;
  wordCount: number;
  sentenceCount?: number;
  connectorsUsed?: string[];
  rubricBreakdown?: AttemptWrittenRubricItem[];
  grammarAccuracy?: number;
  grammarScore?: number;
  cefrEstimate?: string;
  issueCount?: number;
  issues?: AttemptWrittenIssue[];
  strengths?: string[];
  improvements?: string[];
  routineCheck?: AttemptRoutineValidation;
  voiceResponses?: AttemptVoiceResponse[];
}

export interface AttemptItemResponseView {
  order: number;
  prompt: string;
  given: string | null;
  correctAnswer: string | null;
  correct: boolean | null;
  score: number | null;
  section?: string | null;
  explanation?: string | null;
  recordingId?: string | null;
}

export interface AttemptRecordingView {
  id: string;
  kind: string;
  durationMs: number | null;
  createdAt: string;
}

/** One test attempt from any of the three places a student's results live. */
export interface AttemptView {
  id: string;
  source: AttemptSource;
  title: string;
  category: string;
  /** SCORED/SUBMITTED attempts are completed; IN_PROGRESS never finished. */
  status: 'COMPLETED' | 'IN_PROGRESS';
  attemptStatus?: string | null;
  exerciseType?: string | null;
  percentage: number | null;
  score: number | null;
  total: number | null;
  /** null while in progress or awaiting teacher grading. */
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
  override: {
    oldScore: number | null;
    newScore: number;
    maxScore?: number | null;
    grade?: string | null;
    reason: string;
    teacherAnswer?: string | null;
  } | null;
  errorCount: number;
  errors: AttemptError[];
  spaceId?: string | null;
  spaceName?: string | null;
  unitName?: string | null;
  paperType?: string | null;
  cefrLevel?: string | null;
  writtenSubmission?: AttemptWrittenSubmission | null;
  responses?: AttemptItemResponseView[];
  recordings?: AttemptRecordingView[];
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
  /** Average of the latest 3 minus the 3 before — null under 4 attempts. */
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
    prompt?: string | null;
    instructions?: string | null;
    latestAttemptId?: string | null;
    attemptStatus?: string | null;
    marks?: number | null;
    maxMarks?: number | null;
    grade?: string | null;
    remarks?: string | null;
    teacherAnswer?: string | null;
  }>;
  liveActivities: ClassActivityEntry[];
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

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v : null);
const avg = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const round = (v: number | null, d = 0): number | null => (v === null ? null : Math.round(v * 10 ** d) / 10 ** d);
const clampPct = (v: number | null): number | null => (v === null ? null : Math.max(0, Math.min(100, Math.round(v))));
const dayKey = (d: Date): string => d.toISOString().slice(0, 10);

function labelFor(type: string): string {
  return hasActivity(type as ActivityType) ? getActivity(type as ActivityType).label : type;
}

function asArray(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function parseSections(v: unknown): AttemptSection[] {
  return asArray(v).flatMap((s) => {
    if (!s || typeof s !== 'object') return [];
    const o = s as Record<string, unknown>;
    const name = str(o.name);
    const score = num(o.score);
    const total = num(o.total);
    if (!name || score === null || total === null) return [];
    return [{ name, score, total, percentage: num(o.percentage) ?? (total > 0 ? Math.round((score / total) * 100) : 0) }];
  });
}

function parseErrors(v: unknown): AttemptError[] {
  return asArray(v)
    .flatMap((e) => {
      if (!e || typeof e !== 'object') return [];
      const o = e as Record<string, unknown>;
      const prompt = str(o.prompt);
      if (!prompt) return [];
      return [
        {
          prompt,
          given: str(o.given),
          correct: str(o.correct),
          section: str(o.section),
          explanation: str(o.explanation),
        },
      ];
    })
    .slice(0, 100);
}

function strings(v: unknown): string[] {
  return asArray(v).flatMap((x) => (typeof x === 'string' && x.trim() ? [x] : []));
}

function parseWrittenSubmission(v: unknown): AttemptWrittenSubmission | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const taskType = str(o.taskType) ?? 'Written Task';
  const submittedText = typeof o.submittedText === 'string' ? o.submittedText : '';
  const voiceResponses: AttemptVoiceResponse[] = asArray(o.voiceResponses).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const vr = item as Record<string, unknown>;
    const questionIndex = num(vr.questionIndex);
    const questionPrompt = str(vr.questionPrompt);
    if (questionIndex === null || !questionPrompt) return [];
    return [
      {
        questionIndex,
        questionPrompt,
        ...(typeof vr.writtenAnswer === 'string' ? { writtenAnswer: vr.writtenAnswer } : {}),
        ...(typeof vr.audioDataUrl === 'string' && vr.audioDataUrl ? { audioDataUrl: vr.audioDataUrl } : {}),
        ...(num(vr.durationSeconds) !== null ? { durationSeconds: num(vr.durationSeconds)! } : {}),
        ...(vr.isSimulated === true ? { isSimulated: true } : {}),
        ...(num(vr.score) !== null ? { score: num(vr.score)! } : {}),
        ...(str(vr.grade) ? { grade: str(vr.grade)! } : {}),
      },
    ];
  });

  if (!submittedText.trim() && voiceResponses.length === 0) return null;

  const rubricBreakdown: AttemptWrittenRubricItem[] = asArray(o.rubricBreakdown).flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const r = item as Record<string, unknown>;
    const label = str(r.label);
    const score = num(r.score);
    const maxScore = num(r.maxScore);
    if (!label || score === null || maxScore === null) return [];
    return [{ label, score, maxScore }];
  });

  const issues: AttemptWrittenIssue[] = asArray(o.issues)
    .flatMap((item) => {
      if (!item || typeof item !== 'object') return [];
      const iss = item as Record<string, unknown>;
      const ruleName = str(iss.ruleName);
      if (!ruleName) return [];
      return [
        {
          ruleName,
          category: str(iss.category) ?? 'Grammar',
          original: typeof iss.original === 'string' ? iss.original : '',
          suggestion: typeof iss.suggestion === 'string' ? iss.suggestion : '',
          explanation: typeof iss.explanation === 'string' ? iss.explanation : '',
        },
      ];
    })
    .slice(0, 50);

  let routineCheck: AttemptRoutineValidation | undefined;
  if (o.routineCheck && typeof o.routineCheck === 'object') {
    const rc = o.routineCheck as Record<string, unknown>;
    if (typeof rc.isRoutine === 'boolean' && str(rc.reason)) {
      routineCheck = {
        isRoutine: rc.isRoutine,
        verdict:
          rc.verdict === 'Verified Morning Routine' || rc.isRoutine ? 'Verified Morning Routine' : 'Not a Routine',
        confidenceScore: num(rc.confidenceScore) ?? 0,
        detectedActivities: strings(rc.detectedActivities),
        detectedTimeExpressions: strings(rc.detectedTimeExpressions),
        reason: str(rc.reason)!,
      };
    }
  }

  return {
    taskType,
    ...(str(o.prompt) ? { prompt: str(o.prompt)! } : {}),
    submittedText,
    ...(typeof o.correctedText === 'string' && o.correctedText.trim() ? { correctedText: o.correctedText } : {}),
    wordCount: num(o.wordCount) ?? 0,
    ...(num(o.sentenceCount) !== null ? { sentenceCount: num(o.sentenceCount)! } : {}),
    ...(strings(o.connectorsUsed).length > 0 ? { connectorsUsed: strings(o.connectorsUsed) } : {}),
    ...(rubricBreakdown.length > 0 ? { rubricBreakdown } : {}),
    ...(num(o.grammarAccuracy) !== null ? { grammarAccuracy: num(o.grammarAccuracy)! } : {}),
    ...(num(o.grammarScore) !== null ? { grammarScore: num(o.grammarScore)! } : {}),
    ...(str(o.cefrEstimate) ? { cefrEstimate: str(o.cefrEstimate)! } : {}),
    ...(num(o.issueCount) !== null ? { issueCount: num(o.issueCount)! } : {}),
    ...(issues.length > 0 ? { issues } : {}),
    ...(strings(o.strengths).length > 0 ? { strengths: strings(o.strengths) } : {}),
    ...(strings(o.improvements).length > 0 ? { improvements: strings(o.improvements) } : {}),
    ...(routineCheck ? { routineCheck } : {}),
    ...(voiceResponses.length > 0 ? { voiceResponses } : {}),
  };
}

interface RawLegacyRow {
  attempt_id: string;
  student_id: string | null;
  test_name: string | null;
  test_category: string | null;
  score: number | null;
  total: number | null;
  percentage: bigint | number | null;
  grade: string | null;
  difficulty: string | null;
  time_spent_seconds: bigint | number | null;
  timestamp: bigint | number | null;
  section_breakdown_json: string | null;
  weak_areas_json: string | null;
  recommendations: string | null;
  teacher_notes: string | null;
}

/**
 * The teacher's student report: "everything this student has done" for one
 * class roster or one student, assembled from every place the platform keeps
 * a trace — exercise attempts and their per-question responses, the Lingo
 * workspace's own test results and module opens (StudentActivityEvent),
 * the imported legacy score table, assignments, dictionary lookups, live
 * class participation, recordings and seat sign-ins.
 *
 * Everything is derived at request time; nothing here is stored, so a score
 * override or a late upload is reflected the next time the page loads.
 */
@Injectable()
export class StudentReportsService {
  private readonly logger = new Logger(StudentReportsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly access: BatchAccessService,
    private readonly classHistory: ClassHistoryService,
  ) {}

  /** Classes the caller may report on (ADMIN: all; TEACHER: assigned only). */
  async classes(user: JwtPayload) {
    const where = user.role === UserRole.ADMIN ? {} : { teachers: { some: { teacherId: user.sub } } };
    const rows = await this.prisma.batch.findMany({
      where,
      orderBy: { name: 'asc' },
      select: { id: true, code: true, name: true, _count: { select: { enrollments: true } } },
    });
    return rows.map((b) => ({ id: b.id, code: b.code, name: b.name, students: b._count.enrollments }));
  }

  // ------------------------------------------------------------------ class

  async classReport(user: JwtPayload, batchId: string, passMark = DEFAULT_PASS_MARK): Promise<ClassReport> {
    await this.access.assertCanUseBatch(user, batchId);
    const batch = await this.prisma.batch.findUnique({ where: { id: batchId }, select: { id: true, code: true, name: true } });
    if (!batch) throw new NotFoundException('Class not found');

    const enrollments = await this.prisma.enrollment.findMany({
      where: { batchId },
      orderBy: { user: { fullName: 'asc' } },
      select: { user: { select: { id: true, serviceNumber: true, fullName: true, active: true } } },
    });
    const people = enrollments.map((e) => e.user);
    const ids = people.map((p) => p.id);
    const now = Date.now();
    const since14 = new Date(now - 14 * DAY_MS);

    const [attemptsBy, assignments, lookups, events, claims] = await Promise.all([
      this.loadAttempts(people, passMark, false),
      this.prisma.assignment.findMany({
        where: { studentId: { in: ids } },
        select: { studentId: true, dueAt: true, attempts: { select: { status: true } } },
      }),
      this.prisma.dictionaryLookup.groupBy({ by: ['studentId'], where: { studentId: { in: ids } }, _count: { _all: true }, _max: { at: true } }),
      this.prisma.studentActivityEvent.groupBy({
        by: ['studentId'],
        where: { studentId: { in: ids } },
        _max: { occurredAt: true },
      }),
      this.prisma.auditLog.findMany({
        where: { action: 'station.claim', createdAt: { gte: since14 } },
        select: { createdAt: true, detail: true },
      }),
    ]);

    const lookupBy = new Map(lookups.map((l) => [l.studentId ?? '', l]));
    const eventMax = new Map(events.map((e) => [e.studentId, e._max.occurredAt]));
    const claimDaysBy = new Map<string, Set<string>>();
    const lastClaimBy = new Map<string, number>();
    for (const c of claims) {
      const uid = str((c.detail as Record<string, unknown> | null)?.userId);
      if (!uid) continue;
      (claimDaysBy.get(uid) ?? claimDaysBy.set(uid, new Set()).get(uid)!).add(dayKey(c.createdAt));
      lastClaimBy.set(uid, Math.max(lastClaimBy.get(uid) ?? 0, c.createdAt.getTime()));
    }

    const students: StudentSummary[] = people.map((p) => {
      const all = attemptsBy.get(p.id) ?? [];
      const done = all.filter((a) => a.status === 'COMPLETED' && a.percentage !== null);
      const chrono = [...done].sort((a, b) => a.startedAt.localeCompare(b.startedAt));
      const pcts = chrono.map((a) => a.percentage as number);
      const last3 = pcts.slice(-3);
      const prev3 = pcts.slice(-6, -3);
      const trend = pcts.length >= 4 && prev3.length ? round((avg(last3) as number) - (avg(prev3) as number)) : null;

      const days = new Set<string>(claimDaysBy.get(p.id) ?? []);
      let lastMs = Math.max(lastClaimBy.get(p.id) ?? 0, eventMax.get(p.id)?.getTime() ?? 0, lookupBy.get(p.id)?._max.at?.getTime() ?? 0);
      for (const a of all) {
        const t = new Date(a.submittedAt ?? a.startedAt).getTime();
        lastMs = Math.max(lastMs, t);
        if (now - t < 7 * DAY_MS) days.add(dayKey(new Date(t)));
      }
      const activeDays7 = [...days].filter((d) => now - new Date(`${d}T12:00:00Z`).getTime() < 7.5 * DAY_MS).length;

      const mine = assignments.filter((a) => a.studentId === p.id);
      const completed = mine.filter((a) => a.attempts.some((t) => t.status !== 'IN_PROGRESS')).length;
      const overdue = mine.filter((a) => a.dueAt && a.dueAt.getTime() < now && !a.attempts.some((t) => t.status !== 'IN_PROGRESS')).length;

      const summary: StudentSummary = {
        id: p.id,
        serviceNumber: p.serviceNumber,
        fullName: p.fullName,
        active: p.active,
        status: 'NOT_STARTED',
        attempts: done.length,
        passed: done.filter((a) => a.passed).length,
        failed: done.filter((a) => a.passed === false).length,
        avgPercentage: round(avg(pcts)),
        bestPercentage: pcts.length ? Math.max(...pcts) : null,
        lastPercentage: pcts.length ? (pcts[pcts.length - 1] as number) : null,
        trend,
        spark: pcts.slice(-10),
        timeSpentSec: all.reduce((s, a) => s + (a.durationSec ?? 0), 0),
        lastActiveAt: lastMs > 0 ? new Date(lastMs).toISOString() : null,
        activeDays7,
        assignmentsTotal: mine.length,
        assignmentsCompleted: completed,
        assignmentsOverdue: overdue,
        dictionaryLookups: lookupBy.get(p.id)?._count._all ?? 0,
        flags: [],
      };
      const { status, flags } = this.classify(summary, passMark, now);
      summary.status = status;
      summary.flags = flags;
      return summary;
    });

    // ---- class-wide aggregates
    const statusCounts: Record<StudentStatus, number> = {
      EXCELLING: 0,
      ON_TRACK: 0,
      NEEDS_ATTENTION: 0,
      AT_RISK: 0,
      INACTIVE: 0,
      NOT_STARTED: 0,
    };
    for (const s of students) statusCounts[s.status]++;

    const allDone = [...attemptsBy.values()].flat().filter((a) => a.status === 'COMPLETED' && a.percentage !== null);
    const bins = [
      { label: '0–49', lo: 0, hi: 49 },
      { label: '50–59', lo: 50, hi: 59 },
      { label: '60–69', lo: 60, hi: 69 },
      { label: '70–79', lo: 70, hi: 79 },
      { label: '80–89', lo: 80, hi: 89 },
      { label: '90–100', lo: 90, hi: 100 },
    ];
    const distribution = bins.map((b) => ({
      label: b.label,
      count: allDone.filter((a) => (a.percentage as number) >= b.lo && (a.percentage as number) <= b.hi).length,
    }));

    const catMap = new Map<string, number[]>();
    const catPass = new Map<string, number>();
    for (const a of allDone) {
      (catMap.get(a.category) ?? catMap.set(a.category, []).get(a.category)!).push(a.percentage as number);
      if (a.passed) catPass.set(a.category, (catPass.get(a.category) ?? 0) + 1);
    }
    const categories = [...catMap.entries()]
      .map(([category, xs]) => ({
        category,
        attempts: xs.length,
        avgPercentage: Math.round(avg(xs) as number),
        passRate: Math.round(((catPass.get(category) ?? 0) / xs.length) * 100),
      }))
      .sort((a, b) => b.attempts - a.attempts);

    const weakMap = new Map<string, { students: Set<string>; occurrences: number }>();
    for (const [sid, list] of attemptsBy) {
      for (const a of list) {
        for (const w of a.weakAreas) {
          const e = weakMap.get(w) ?? { students: new Set<string>(), occurrences: 0 };
          e.students.add(sid);
          e.occurrences++;
          weakMap.set(w, e);
        }
      }
    }
    const weakAreas = [...weakMap.entries()]
      .map(([name, v]) => ({ name, students: v.students.size, occurrences: v.occurrences }))
      .sort((a, b) => b.students - a.students || b.occurrences - a.occurrences)
      .slice(0, 8);

    const daily: ClassReport['daily'] = [];
    for (let i = 13; i >= 0; i--) {
      const day = dayKey(new Date(now - i * DAY_MS));
      const todays = [...attemptsBy.entries()].flatMap(([sid, list]) =>
        list.filter((a) => dayKey(new Date(a.submittedAt ?? a.startedAt)) === day).map(() => sid),
      );
      daily.push({ date: day, attempts: todays.length, activeStudents: new Set(todays).size });
    }

    const scored = students.filter((s) => s.attempts > 0);
    const totalPassed = students.reduce((s, x) => s + x.passed, 0);
    const totalAttempts = students.reduce((s, x) => s + x.attempts, 0);
    return {
      batch,
      passMark,
      generatedAt: new Date().toISOString(),
      kpis: {
        students: students.length,
        activeLast7Days: students.filter((s) => s.activeDays7 > 0).length,
        totalAttempts,
        avgPercentage: round(avg(scored.map((s) => s.avgPercentage as number))),
        passRate: totalAttempts ? Math.round((totalPassed / totalAttempts) * 100) : null,
        needAttention: statusCounts.AT_RISK + statusCounts.NEEDS_ATTENTION + statusCounts.INACTIVE,
        totalTimeSec: students.reduce((s, x) => s + x.timeSpentSec, 0),
        overdueAssignments: students.reduce((s, x) => s + x.assignmentsOverdue, 0),
      },
      statusCounts,
      distribution,
      categories,
      weakAreas,
      daily,
      students,
    };
  }

  /** The single place that turns numbers into a status + the reasons for it. */
  private classify(s: StudentSummary, passMark: number, now: number): { status: StudentStatus; flags: string[] } {
    const flags: string[] = [];
    const idleDays = s.lastActiveAt ? Math.floor((now - new Date(s.lastActiveAt).getTime()) / DAY_MS) : null;
    if (idleDays === null) flags.push('No activity recorded yet');
    else if (idleDays >= 14) flags.push(`Inactive for ${idleDays} days`);
    if (s.attempts > 0 && s.avgPercentage !== null && s.avgPercentage < passMark) flags.push(`Average ${s.avgPercentage}% is below the ${passMark}% pass mark`);
    else if (s.avgPercentage !== null && s.avgPercentage < passMark + 15) flags.push(`Average ${s.avgPercentage}% is only just above the ${passMark}% pass mark`);
    if (s.attempts >= 3 && s.failed / s.attempts > 0.6) flags.push(`Failed ${s.failed} of ${s.attempts} tests`);
    if (s.trend !== null && s.trend <= -10) flags.push(`Scores falling (${s.trend} pts)`);
    if (s.assignmentsOverdue > 0) flags.push(`${s.assignmentsOverdue} overdue assignment${s.assignmentsOverdue > 1 ? 's' : ''}`);

    let status: StudentStatus;
    if (s.attempts === 0 && idleDays === null) status = 'NOT_STARTED';
    else if (idleDays !== null && idleDays >= 14) status = 'INACTIVE';
    else if (
      (s.attempts > 0 && (s.avgPercentage as number) < passMark) ||
      (s.attempts >= 3 && s.failed / s.attempts > 0.6) ||
      s.assignmentsOverdue >= 2
    )
      status = 'AT_RISK';
    else if (
      (s.attempts > 0 && (s.avgPercentage as number) < passMark + 15) ||
      (s.trend !== null && s.trend <= -10) ||
      s.assignmentsOverdue >= 1
    )
      status = 'NEEDS_ATTENTION';
    else if (s.attempts >= 3 && (s.avgPercentage as number) >= 85) status = 'EXCELLING';
    else if (s.attempts === 0) status = 'NOT_STARTED';
    else status = 'ON_TRACK';
    return { status, flags };
  }

  // ---------------------------------------------------------------- student

  async studentReport(user: JwtPayload, studentId: string, passMark = DEFAULT_PASS_MARK): Promise<StudentReport> {
    const student = await this.prisma.user.findFirst({
      where: { id: studentId, role: UserRole.STUDENT },
      select: {
        id: true,
        serviceNumber: true,
        fullName: true,
        rank: true,
        active: true,
        createdAt: true,
        enrollments: { select: { enrolledAt: true, batch: { select: { id: true, code: true, name: true } } } },
      },
    });
    if (!student) throw new NotFoundException('Student not found');

    // A teacher may open a student only through a class they teach.
    if (user.role !== UserRole.ADMIN) {
      const allowed = new Set(await this.access.batchIdsForTeacher(user.sub));
      if (!student.enrollments.some((e) => allowed.has(e.batch.id))) {
        throw new ForbiddenException('This student is not in any of your classes');
      }
    }

    const now = Date.now();
    const [attemptsBy, assignments, lookups, skillRows, claims, recordings, overrides, events] = await Promise.all([
      this.loadAttempts([student], passMark, true),
      this.prisma.assignment.findMany({
        where: { studentId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          createdAt: true,
          dueAt: true,
          exercise: {
            select: {
              title: true,
              type: true,
              config: true,
              itemBank: { select: { items: { orderBy: { order: 'asc' }, take: 1, select: { prompt: true } } } },
            },
          },
          attempts: {
            orderBy: { startedAt: 'desc' },
            select: {
              id: true,
              status: true,
              rawScore: true,
              maxScore: true,
              submittedAt: true,
              scoreOverride: {
                select: { newScore: true, maxScore: true, grade: true, reason: true, teacherAnswer: true },
              },
            },
          },
        },
      }),
      this.prisma.dictionaryLookup.findMany({ where: { studentId }, orderBy: { at: 'desc' }, take: 2000 }),
      this.prisma.skillProgress.findMany({ where: { studentId }, orderBy: { recordedAt: 'asc' } }),
      this.prisma.auditLog.findMany({
        where: { action: 'station.claim', detail: { path: ['userId'], equals: studentId } },
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true, stationId: true, detail: true },
      }),
      this.prisma.recording.count({ where: { studentIds: { has: studentId } } }),
      this.prisma.scoreOverride.findMany({
        where: { attempt: { studentId } },
        select: { createdAt: true, newScore: true, oldScore: true, reason: true, attempt: { select: { exercise: { select: { title: true } } } } },
      }),
      this.prisma.studentActivityEvent.findMany({
        where: { studentId, kind: { not: 'TEST_ATTEMPT' } },
        orderBy: { occurredAt: 'desc' },
        take: 500,
        select: { kind: true, title: true, category: true, occurredAt: true, durationSec: true },
      }),
    ]);

    const attempts = (attemptsBy.get(studentId) ?? []).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
    const done = attempts.filter((a) => a.status === 'COMPLETED' && a.percentage !== null);
    const chrono = [...done].reverse();
    const pcts = chrono.map((a) => a.percentage as number);

    // Live class participation, across every class the student is in.
    const live: ClassActivityEntry[] = [];
    for (const e of student.enrollments) {
      try {
        const h = await this.classHistory.forStudent(studentId, e.batch.id);
        live.push(...h.activities);
      } catch (err) {
        this.logger.warn(`class history for ${studentId}/${e.batch.id} failed: ${String(err)}`);
      }
    }
    live.sort((a, b) => b.date.localeCompare(a.date));

    // ---- seat sessions: pair each sign-in with the next release at that seat.
    const stationIds = [...new Set(claims.flatMap((c) => (c.stationId ? [c.stationId] : [])))];
    const releases = stationIds.length
      ? await this.prisma.auditLog.findMany({
          where: { action: { in: ['station.release', 'station.release_forced'] }, stationId: { in: stationIds } },
          orderBy: { createdAt: 'asc' },
          select: { createdAt: true, stationId: true },
        })
      : [];
    const seatNos = stationIds.length
      ? new Map((await this.prisma.station.findMany({ where: { id: { in: stationIds } }, select: { id: true, seatNo: true } })).map((s) => [s.id, s.seatNo]))
      : new Map<string, number | null>();
    const sessions: StudentReport['sessions'] = claims.map((c, i) => {
      const nextClaimHere = claims.slice(i + 1).find((x) => x.stationId === c.stationId)?.createdAt.getTime() ?? Infinity;
      const rel = releases.find((r) => r.stationId === c.stationId && r.createdAt >= c.createdAt && r.createdAt.getTime() <= nextClaimHere);
      return {
        signedInAt: c.createdAt.toISOString(),
        signedOutAt: rel ? rel.createdAt.toISOString() : null,
        seatNo: c.stationId ? (seatNos.get(c.stationId) ?? null) : null,
        durationSec: rel ? Math.round((rel.createdAt.getTime() - c.createdAt.getTime()) / 1000) : null,
      };
    });
    sessions.reverse();

    // ---- assignments
    const assignmentRows: StudentReport['assignments'] = assignments.map((a) => {
      type AssignmentAttemptRow = {
        id?: string;
        status: string;
        rawScore: number | null;
        maxScore: number | null;
        submittedAt: Date | null;
        scoreOverride?: {
          newScore: number;
          maxScore?: number | null;
          grade?: string | null;
          reason: string;
          teacherAnswer?: string | null;
        } | null;
      };
      const attemptList = a.attempts as unknown as AssignmentAttemptRow[];
      const finished = attemptList.filter((t) => t.status !== 'IN_PROGRESS');
      const best = finished
        .map((t) => {
          const eff = t.scoreOverride?.newScore ?? t.rawScore;
          const max = t.scoreOverride?.maxScore ?? t.maxScore;
          return eff !== null && max ? Math.round((eff / max) * 100) : null;
        })
        .filter((x): x is number => x !== null);
      const last = finished
        .map((t) => t.submittedAt)
        .filter((x): x is Date => !!x)
        .sort((x, y) => y.getTime() - x.getTime())[0];
      const overdue = a.dueAt && a.dueAt.getTime() < now && finished.length === 0;
      const exExt = a.exercise as unknown as {
        title: string;
        type: string;
        config?: unknown;
        itemBank?: { items?: Array<{ prompt: string }> } | null;
      };
      const cfg = exExt.config && typeof exExt.config === 'object' ? (exExt.config as Record<string, unknown>) : null;
      const reviewedAttempt = finished.find((t) => t.status === 'SCORED' || Boolean(t.scoreOverride)) ?? null;
      const latestAttempt = finished[0] ?? attemptList[0] ?? null;
      const ov = (reviewedAttempt ?? latestAttempt)?.scoreOverride ?? null;
      const marks = ov?.newScore ?? reviewedAttempt?.rawScore ?? null;
      const maxMarks = ov?.maxScore ?? reviewedAttempt?.maxScore ?? null;
      const bestPct = best.length ? Math.max(...best) : null;
      const derivedPct = marks !== null && maxMarks ? clampPct((marks / maxMarks) * 100) : bestPct;
      return {
        id: a.id,
        title: a.exercise.title,
        type: labelFor(a.exercise.type),
        assignedAt: a.createdAt.toISOString(),
        dueAt: a.dueAt?.toISOString() ?? null,
        status: finished.length ? 'COMPLETED' : overdue ? 'OVERDUE' : a.attempts.length ? 'IN_PROGRESS' : 'PENDING',
        attempts: a.attempts.length,
        bestPercentage: bestPct,
        lastSubmittedAt: last?.toISOString() ?? null,
        prompt: exExt.itemBank?.items?.[0]?.prompt ?? null,
        instructions: str(cfg?.instructions),
        latestAttemptId: latestAttempt?.id ?? null,
        attemptStatus: latestAttempt?.status ?? null,
        marks,
        maxMarks,
        grade: ov?.grade ?? (derivedPct !== null ? gradeFromPercentage(derivedPct) : null),
        remarks: ov?.reason && ov.reason !== NO_WRITTEN_FEEDBACK ? ov.reason : null,
        teacherAnswer: ov?.teacherAnswer ?? null,
      };
    });
    const assignmentStats = {
      total: assignmentRows.length,
      completed: assignmentRows.filter((a) => a.status === 'COMPLETED').length,
      inProgress: assignmentRows.filter((a) => a.status === 'IN_PROGRESS').length,
      pending: assignmentRows.filter((a) => a.status === 'PENDING').length,
      overdue: assignmentRows.filter((a) => a.status === 'OVERDUE').length,
    };

    // ---- categories
    const catMap = new Map<string, AttemptView[]>();
    for (const a of done) (catMap.get(a.category) ?? catMap.set(a.category, []).get(a.category)!).push(a);
    const categories = [...catMap.entries()]
      .map(([category, list]) => {
        const p = list.map((a) => a.percentage as number);
        return {
          category,
          attempts: list.length,
          avgPercentage: Math.round(avg(p) as number),
          bestPercentage: Math.max(...p),
          passRate: Math.round((list.filter((a) => a.passed).length / list.length) * 100),
          timeSpentSec: list.reduce((s, a) => s + (a.durationSec ?? 0), 0),
        };
      })
      .sort((a, b) => b.attempts - a.attempts);

    // ---- weak areas: flagged by tests, plus any section scored under the pass mark
    const weakMap = new Map<string, { occurrences: number; lastSeenAt: string }>();
    const bump = (name: string, at: string) => {
      const cur = weakMap.get(name);
      weakMap.set(name, { occurrences: (cur?.occurrences ?? 0) + 1, lastSeenAt: cur && cur.lastSeenAt > at ? cur.lastSeenAt : at });
    };
    for (const a of done) {
      for (const w of a.weakAreas) bump(w, a.startedAt);
      for (const s of a.sections) if (s.percentage < passMark && !a.weakAreas.includes(s.name)) bump(s.name, a.startedAt);
    }
    const weakAreas = [...weakMap.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.occurrences - a.occurrences)
      .slice(0, 12);

    // ---- skills
    const skillMap = new Map<string, Array<{ at: string; score: number }>>();
    for (const r of skillRows) (skillMap.get(r.skill) ?? skillMap.set(r.skill, []).get(r.skill)!).push({ at: r.recordedAt.toISOString(), score: r.score });
    const skills = [...skillMap.entries()].map(([skill, history]) => ({
      skill,
      latest: (history[history.length - 1] as { score: number }).score,
      first: (history[0] as { score: number }).score,
      samples: history.length,
      history: history.slice(-20),
    }));

    // ---- dictionary
    const wordCounts = new Map<string, number>();
    for (const l of lookups) {
      const w = (l.resolvedHeadword ?? l.word).toLowerCase();
      wordCounts.set(w, (wordCounts.get(w) ?? 0) + 1);
    }
    const dictionary = {
      total: lookups.length,
      found: lookups.filter((l) => l.found).length,
      notFound: lookups.filter((l) => !l.found).length,
      top: [...wordCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([word, count]) => ({ word, count })),
      recent: lookups.slice(0, 12).map((l) => ({ word: l.word, found: l.found, at: l.at.toISOString() })),
    };

    // ---- activity heatmap (last 84 days)
    const byDay = new Map<string, { events: number; sec: number }>();
    const touch = (d: Date, sec = 0) => {
      const k = dayKey(d);
      const cur = byDay.get(k) ?? { events: 0, sec: 0 };
      byDay.set(k, { events: cur.events + 1, sec: cur.sec + sec });
    };
    for (const a of attempts) touch(new Date(a.submittedAt ?? a.startedAt), a.durationSec ?? 0);
    for (const e of events) touch(e.occurredAt, e.durationSec ?? 0);
    for (const l of lookups) touch(l.at);
    for (const c of claims) touch(c.createdAt);
    for (const s of sessions) if (s.durationSec) touch(new Date(s.signedInAt), 0);
    const activityByDay: StudentReport['activityByDay'] = [];
    for (let i = 83; i >= 0; i--) {
      const k = dayKey(new Date(now - i * DAY_MS));
      const v = byDay.get(k);
      activityByDay.push({ date: k, events: v?.events ?? 0, minutes: Math.round((v?.sec ?? 0) / 60) });
    }
    let streak = 0;
    for (let i = activityByDay.length - 1; i >= 0; i--) {
      if ((activityByDay[i] as { events: number }).events > 0) streak++;
      else if (i === activityByDay.length - 1) continue; // today may simply not have started yet
      else break;
    }

    // ---- timeline
    const timeline: TimelineEntry[] = [];
    for (const a of attempts) {
      if (a.status === 'COMPLETED' && a.percentage !== null) {
        timeline.push({
          at: a.submittedAt ?? a.startedAt,
          kind: 'TEST',
          title: `${a.passed ? 'Passed' : 'Failed'} · ${a.title}`,
          detail: `${a.percentage}%${a.score !== null && a.total !== null ? ` (${a.score}/${a.total})` : ''}${a.errorCount ? ` · ${a.errorCount} wrong` : ''}`,
          tone: a.passed ? 'good' : 'bad',
        });
      } else {
        timeline.push({ at: a.startedAt, kind: 'TEST_STARTED', title: `Started · ${a.title}`, detail: 'Not submitted', tone: 'neutral' });
      }
    }
    for (const e of events) {
      const label =
        e.kind === 'MODULE_OPEN' ? 'Opened' : e.kind === 'TEST_START' ? 'Started test' : e.kind === 'TEST_ABANDON' ? 'Left test unfinished' : e.kind;
      timeline.push({
        at: e.occurredAt.toISOString(),
        kind: e.kind,
        title: `${label} · ${e.title ?? e.category ?? 'Lingo workspace'}`,
        detail: e.category && e.title ? e.category : null,
        tone: e.kind === 'TEST_ABANDON' ? 'bad' : 'info',
      });
    }
    for (const a of assignmentRows) {
      timeline.push({
        at: a.assignedAt,
        kind: 'ASSIGNMENT',
        title: `Assigned · ${a.title}`,
        detail: a.dueAt ? `Due ${a.dueAt.slice(0, 10)}` : null,
        tone: 'info',
      });
    }
    for (const s of sessions) {
      timeline.push({
        at: s.signedInAt,
        kind: 'SIGN_IN',
        title: `Signed in${s.seatNo ? ` at seat ${s.seatNo}` : ''}`,
        detail: s.durationSec ? `Session lasted ${Math.round(s.durationSec / 60)} min` : null,
        tone: 'neutral',
      });
    }
    for (const l of live) {
      timeline.push({ at: l.date, kind: 'LIVE', title: `Live activity · ${l.activityLabel}`, detail: `${l.sessionTitle}${l.topic ? ` — ${l.topic}` : ''}`, tone: 'info' });
    }
    for (const o of overrides) {
      timeline.push({
        at: o.createdAt.toISOString(),
        kind: 'OVERRIDE',
        title: `Teacher changed a score · ${o.attempt.exercise.title}`,
        detail: `${o.oldScore ?? '—'} → ${o.newScore} (${o.reason})`,
        tone: 'neutral',
      });
    }
    for (const l of lookups.slice(0, 40)) {
      timeline.push({ at: l.at.toISOString(), kind: 'DICTIONARY', title: `Looked up “${l.word}”`, detail: l.found ? null : 'Not found in dictionary', tone: 'neutral' });
    }
    timeline.sort((a, b) => b.at.localeCompare(a.at));

    // ---- summary + status
    const touchedAt = [
      ...attempts.map((a) => a.submittedAt ?? a.startedAt),
      ...events.map((e) => e.occurredAt.toISOString()),
      ...lookups.map((l) => l.at.toISOString()),
      ...sessions.map((s) => s.signedInAt),
    ].sort();
    const last3 = pcts.slice(-3);
    const prev3 = pcts.slice(-6, -3);
    const trend = pcts.length >= 4 && prev3.length ? round((avg(last3) as number) - (avg(prev3) as number)) : null;
    const lastAssignmentOverdue = assignmentStats.overdue;
    const asSummary: StudentSummary = {
      id: student.id,
      serviceNumber: student.serviceNumber,
      fullName: student.fullName,
      active: student.active,
      status: 'NOT_STARTED',
      attempts: done.length,
      passed: done.filter((a) => a.passed).length,
      failed: done.filter((a) => a.passed === false).length,
      avgPercentage: round(avg(pcts)),
      bestPercentage: pcts.length ? Math.max(...pcts) : null,
      lastPercentage: pcts.length ? (pcts[pcts.length - 1] as number) : null,
      trend,
      spark: pcts.slice(-10),
      timeSpentSec: attempts.reduce((s, a) => s + (a.durationSec ?? 0), 0),
      lastActiveAt: touchedAt.length ? (touchedAt[touchedAt.length - 1] as string) : null,
      activeDays7: activityByDay.slice(-7).filter((d) => d.events > 0).length,
      assignmentsTotal: assignmentStats.total,
      assignmentsCompleted: assignmentStats.completed,
      assignmentsOverdue: lastAssignmentOverdue,
      dictionaryLookups: lookups.length,
      flags: [],
    };
    const { status, flags } = this.classify(asSummary, passMark, now);

    return {
      student: {
        id: student.id,
        serviceNumber: student.serviceNumber,
        fullName: student.fullName,
        rank: student.rank,
        active: student.active,
        createdAt: student.createdAt.toISOString(),
        classes: student.enrollments.map((e) => ({ ...e.batch, enrolledAt: e.enrolledAt.toISOString() })),
      },
      passMark,
      generatedAt: new Date().toISOString(),
      status,
      flags,
      summary: {
        attempts: done.length,
        passed: asSummary.passed,
        failed: asSummary.failed,
        inProgress: attempts.filter((a) => a.status === 'IN_PROGRESS').length,
        avgPercentage: asSummary.avgPercentage,
        bestPercentage: asSummary.bestPercentage,
        worstPercentage: pcts.length ? Math.min(...pcts) : null,
        trend,
        timeSpentSec: asSummary.timeSpentSec,
        activeDays: activityByDay.filter((d) => d.events > 0).length,
        streakDays: streak,
        firstActivityAt: touchedAt[0] ?? null,
        lastActivityAt: asSummary.lastActiveAt,
        totalErrors: attempts.reduce((s, a) => s + a.errorCount, 0),
        signIns: sessions.length,
        liveActivities: live.length,
        recordings,
      },
      assignmentStats,
      scoreTrend: chrono.map((a) => ({ at: a.submittedAt ?? a.startedAt, percentage: a.percentage as number, title: a.title, passed: !!a.passed })),
      categories,
      weakAreas,
      attempts,
      assignments: assignmentRows,
      liveActivities: live,
      dictionary,
      skills,
      activityByDay,
      sessions,
      timeline: timeline.slice(0, 300),
    };
  }

  // --------------------------------------------------------------- attempts

  /**
   * Every finished or abandoned test for these students, from all three
   * sources, normalised to one shape. `detail` adds the per-question errors
   * (heavier — one student's report only, never the class roster).
   */
  private async loadAttempts(
    people: Array<{ id: string; serviceNumber: string }>,
    passMark: number,
    detail: boolean,
  ): Promise<Map<string, AttemptView[]>> {
    const out = new Map<string, AttemptView[]>(people.map((p) => [p.id, []]));
    if (!people.length) return out;
    const ids = people.map((p) => p.id);
    const byService = new Map(people.map((p) => [p.serviceNumber, p.id]));

    const [exerciseAttempts, events, legacy] = await Promise.all([
      this.prisma.attempt.findMany({
        where: { studentId: { in: ids } },
        orderBy: { startedAt: 'asc' },
        select: {
          id: true,
          studentId: true,
          status: true,
          rawScore: true,
          maxScore: true,
          startedAt: true,
          submittedAt: true,
          exercise: { select: { title: true, type: true, ...(detail ? { config: true } : {}) } },
          scoreOverride: {
            select: { oldScore: true, newScore: true, maxScore: true, grade: true, reason: true, teacherAnswer: true },
          },
          ...(detail
            ? {
                itemOrder: true,
                served: true,
                answers: true,
                itemResponses: {
                  orderBy: { order: 'asc' },
                  select: {
                    order: true,
                    given: true,
                    correct: true,
                    score: true,
                    item: { select: { type: true, prompt: true, answer: true, explanation: true, cefrTag: true } },
                  },
                },
                recordings: {
                  where: { status: 'ready' },
                  orderBy: { createdAt: 'asc' },
                  select: { id: true, kind: true, durationMs: true, createdAt: true },
                },
              }
            : {}),
        },
      }),
      this.prisma.studentActivityEvent.findMany({
        where: { studentId: { in: ids }, kind: { in: ['TEST_ATTEMPT', 'TEST_START', 'TEST_ABANDON', 'PRACTICE'] } },
        orderBy: { occurredAt: 'asc' },
      }),
      this.loadLegacy([...byService.keys()]),
    ]);

    // 1. exercise attempts
    const ordinal = new Map<string, number>();
    for (const a of exerciseAttempts) {
      const done = a.status !== 'IN_PROGRESS';
      const key = `${a.studentId}:${a.exercise.title}`;
      const n = (ordinal.get(key) ?? 0) + 1;
      ordinal.set(key, n);
      const finalScore = a.scoreOverride?.newScore ?? a.rawScore;
      const effectiveMaxScore =
        (a.scoreOverride as { maxScore?: number | null } | null)?.maxScore ?? a.maxScore;
      const pct = done && finalScore !== null && effectiveMaxScore ? clampPct((finalScore / effectiveMaxScore) * 100) : null;

      type RawItemRow = {
        order: number;
        given: string;
        correct: boolean | null;
        score: number | null;
        item: { type: string; prompt: string; answer: string; explanation: string | null; cefrTag: string | null };
      };
      type RawRecordingRow = { id: string; kind: string; durationMs: number | null; createdAt: Date };

      const ext = a as unknown as {
        itemOrder?: string[];
        served?: unknown;
        answers?: unknown;
        itemResponses?: RawItemRow[];
        recordings?: RawRecordingRow[];
        exercise: { title: string; type: string; config?: unknown };
      };
      const rows = detail ? (ext.itemResponses ?? []) : [];
      const isOralRecordingType = a.exercise.type === 'READING_TEST' || a.exercise.type === 'PRONUNCIATION_TEST';
      const isFreeResponseType = isOralRecordingType || a.exercise.type === 'WRITING_TEST';

      let responses: AttemptItemResponseView[] = rows.slice(0, 200).map((r, idx) => ({
        order: (typeof r.order === 'number' ? r.order : idx) + 1,
        prompt: r.item.prompt,
        given: isOralRecordingType ? null : (r.given || null),
        correctAnswer: isFreeResponseType ? null : (r.item.answer || null),
        correct: r.correct,
        score: r.score,
        section: r.item.cefrTag,
        explanation: r.item.explanation,
        recordingId: isOralRecordingType && r.given ? r.given : null,
      }));

      let errors: AttemptError[] = rows
        .filter((r) => r.correct === false)
        .slice(0, 100)
        .map((r) => ({
          prompt: r.item.prompt,
          given: r.given || null,
          correct: r.item.answer,
          section: r.item.cefrTag,
          explanation: r.item.explanation,
        }));

      // Reconstruct inline VOCABULARY_TEST item responses & errors from served + answers snapshot
      if (detail && responses.length === 0 && a.exercise.type === 'VOCABULARY_TEST' && (ext.itemOrder?.length ?? 0) > 0) {
        const servedArr = asArray(ext.served);
        const servedById = new Map<string, Record<string, unknown>>();
        for (const s of servedArr) {
          if (s && typeof s === 'object' && typeof (s as Record<string, unknown>).id === 'string') {
            servedById.set((s as Record<string, unknown>).id as string, s as Record<string, unknown>);
          }
        }
        const answersMap = (ext.answers && typeof ext.answers === 'object' ? ext.answers : {}) as Record<string, unknown>;
        const cfgItems = asArray((ext.exercise.config as Record<string, unknown> | undefined)?.items);

        ext.itemOrder!.forEach((itemId, idx) => {
          const servedItem = servedById.get(itemId);
          const cfgIdx = itemId.startsWith('inline:') ? Number(itemId.split(':')[1]) : -1;
          const cfgItem = cfgIdx >= 0 && cfgItems[cfgIdx] && typeof cfgItems[cfgIdx] === 'object'
            ? (cfgItems[cfgIdx] as Record<string, unknown>)
            : undefined;
          const prompt = str(servedItem?.prompt) ?? str(cfgItem?.prompt);
          if (!prompt) return;
          const correctAnswer = str(cfgItem?.answer);
          const explanation = str(cfgItem?.explanation);
          const given = typeof answersMap[itemId] === 'string' && answersMap[itemId] ? (answersMap[itemId] as string) : null;
          const isCorrect =
            done && correctAnswer !== null
              ? (given ?? '').trim().toLowerCase() === correctAnswer.trim().toLowerCase()
              : null;
          responses.push({
            order: idx + 1,
            prompt,
            given,
            correctAnswer,
            correct: isCorrect,
            score: isCorrect === null ? null : isCorrect ? 1 : 0,
            section: str(cfgItem?.cefrTag),
            explanation,
          });
          if (isCorrect === false) {
            errors.push({
              prompt,
              given,
              correct: correctAnswer,
              section: str(cfgItem?.cefrTag),
              explanation,
            });
          }
        });
        responses = responses.slice(0, 200);
        errors = errors.slice(0, 100);
      } else if (detail && responses.length === 0 && a.exercise.type === 'CONTENT_EXERCISE' && ext.answers && typeof ext.answers === 'object') {
        const ansSummary = JSON.stringify(ext.answers);
        if (ansSummary && ansSummary !== '{}') {
          responses = [
            {
              order: 1,
              prompt: `${a.exercise.title} — Submitted Content Payload`,
              given: ansSummary,
              correctAnswer: null,
              correct: null,
              score: done ? finalScore : null,
            },
          ];
        }
      }

      const recordings: AttemptRecordingView[] = detail
        ? (ext.recordings ?? []).map((rec) => ({
            id: rec.id,
            kind: rec.kind,
            durationMs: rec.durationMs,
            createdAt: rec.createdAt.toISOString(),
          }))
        : [];

      const wrongCount =
        done && effectiveMaxScore && finalScore !== null ? Math.max(0, Math.round(effectiveMaxScore - finalScore)) : 0;
      const ovExt = a.scoreOverride as {
        oldScore: number | null;
        newScore: number;
        maxScore?: number | null;
        grade?: string | null;
        reason: string;
        teacherAnswer?: string | null;
      } | null;
      const resolvedGrade = ovExt?.grade?.trim() || (pct !== null ? gradeFromPercentage(pct) : null);
      out.get(a.studentId)?.push({
        id: a.id,
        source: 'EXERCISE',
        title: a.exercise.title,
        category: labelFor(a.exercise.type),
        status: done ? 'COMPLETED' : 'IN_PROGRESS',
        attemptStatus: a.status,
        exerciseType: a.exercise.type,
        percentage: pct,
        score: done ? finalScore : null,
        total: done ? effectiveMaxScore : null,
        passed: pct === null ? null : pct >= passMark,
        grade: resolvedGrade,
        difficulty: null,
        startedAt: a.startedAt.toISOString(),
        submittedAt: a.submittedAt?.toISOString() ?? null,
        durationSec: a.submittedAt ? Math.max(0, Math.round((a.submittedAt.getTime() - a.startedAt.getTime()) / 1000)) : null,
        attemptNo: n,
        sections: [],
        weakAreas: [...new Set(errors.map((e) => e.section).filter((s): s is string => !!s))],
        recommendations: null,
        teacherNotes: ovExt?.reason && ovExt.reason !== NO_WRITTEN_FEEDBACK ? ovExt.reason : null,
        override: ovExt
          ? {
              oldScore: ovExt.oldScore,
              newScore: ovExt.newScore,
              maxScore: ovExt.maxScore ?? a.maxScore,
              grade: ovExt.grade ?? null,
              reason: ovExt.reason,
              teacherAnswer: ovExt.teacherAnswer ?? null,
            }
          : null,
        errorCount: errors.length || wrongCount,
        errors,
        ...(detail ? { responses, recordings } : {}),
      });
    }

    // 2. Lingo workspace tests (+ starts/abandons & standalone PRACTICE with writtenSubmission)
    const testAttemptKeys = events
      .filter((e) => e.kind === 'TEST_ATTEMPT')
      .map((e) => {
        const ep = (e.payload && typeof e.payload === 'object' ? e.payload : {}) as Record<string, unknown>;
        const ws = (ep.writtenSubmission && typeof ep.writtenSubmission === 'object'
          ? (ep.writtenSubmission as Record<string, unknown>)
          : null);
        return {
          studentId: e.studentId,
          atMs: e.occurredAt.getTime(),
          text: typeof ws?.submittedText === 'string' ? ws.submittedText.trim() : '',
        };
      });

    const seenClientIds = new Set<string>();
    for (const e of events) {
      if (e.clientId) seenClientIds.add(e.clientId);
      const p = (e.payload && typeof e.payload === 'object' ? e.payload : {}) as Record<string, unknown>;
      const list = out.get(e.studentId);
      if (!list) continue;
      if (e.kind === 'TEST_ATTEMPT' || e.kind === 'PRACTICE') {
        const parsedWritten = parseWrittenSubmission(p.writtenSubmission);
        if (e.kind === 'PRACTICE') {
          if (!parsedWritten) continue;
          const dup = testAttemptKeys.some(
            (t) =>
              t.studentId === e.studentId &&
              Math.abs(t.atMs - e.occurredAt.getTime()) <= 5000 &&
              t.text === parsedWritten.submittedText.trim(),
          );
          if (dup) continue;
        }
        const pct = clampPct(e.percentage ?? (e.score !== null && e.total ? (e.score / e.total) * 100 : null));
        const errors = parseErrors(p.errors);
        const sections = parseSections(p.sections);
        const writtenSubmission = detail ? parsedWritten : undefined;
        const startedAt = new Date(e.occurredAt.getTime() - (e.durationSec ?? 0) * 1000);
        list.push({
          id: e.clientId ?? e.id,
          source: 'LINGO',
          title: e.title ?? 'Lingo test',
          category: e.category ?? 'Practice',
          status: 'COMPLETED',
          percentage: pct,
          score: e.score,
          total: e.total,
          passed: pct === null ? null : pct >= passMark,
          grade: str(p.grade),
          difficulty: str(p.difficulty),
          startedAt: startedAt.toISOString(),
          submittedAt: e.occurredAt.toISOString(),
          durationSec: e.durationSec,
          attemptNo: num(p.attemptNumber),
          sections,
          weakAreas: strings(p.weakAreas),
          recommendations: str(p.recommendations),
          teacherNotes: str(p.teacherNotes),
          override: null,
          errorCount: num(p.errorCount) ?? errors.length,
          errors: detail ? errors : [],
          spaceId: str(p.spaceId),
          spaceName: str(p.spaceName),
          unitName: str(p.unitName),
          paperType: str(p.paperType),
          cefrLevel: str(p.cefrLevel),
          ...(detail && writtenSubmission ? { writtenSubmission } : {}),
        });
      } else if (e.kind === 'TEST_ABANDON') {
        list.push({
          id: e.clientId ?? e.id,
          source: 'LINGO',
          title: e.title ?? 'Lingo test',
          category: e.category ?? 'Practice',
          status: 'IN_PROGRESS',
          percentage: null,
          score: null,
          total: null,
          passed: null,
          grade: null,
          difficulty: null,
          startedAt: e.occurredAt.toISOString(),
          submittedAt: null,
          durationSec: e.durationSec,
          attemptNo: null,
          sections: [],
          weakAreas: [],
          recommendations: null,
          teacherNotes: null,
          override: null,
          errorCount: 0,
          errors: [],
        });
      }
    }

    // 3. legacy imported score rows, unless the same attempt already synced.
    for (const r of legacy) {
      const sid = r.student_id ? byService.get(r.student_id) : undefined;
      if (!sid || seenClientIds.has(r.attempt_id)) continue;
      const pct = clampPct(r.percentage !== null ? Number(r.percentage) : r.score !== null && r.total ? (r.score / r.total) * 100 : null);
      const at = r.timestamp !== null ? new Date(Number(r.timestamp)) : new Date(0);
      const dur = r.time_spent_seconds !== null ? Number(r.time_spent_seconds) : null;
      let sections: AttemptSection[] = [];
      let weak: string[] = [];
      try {
        sections = parseSections(r.section_breakdown_json ? JSON.parse(r.section_breakdown_json) : []);
        weak = strings(r.weak_areas_json ? JSON.parse(r.weak_areas_json) : []);
      } catch {
        /* free-text columns from an import — keep the row, drop the breakdown */
      }
      out.get(sid)?.push({
        id: r.attempt_id,
        source: 'LEGACY',
        title: r.test_name ?? 'Test',
        category: r.test_category ?? 'Practice',
        status: 'COMPLETED',
        percentage: pct,
        score: r.score,
        total: r.total,
        passed: pct === null ? null : pct >= passMark,
        grade: r.grade,
        difficulty: r.difficulty,
        startedAt: new Date(at.getTime() - (dur ?? 0) * 1000).toISOString(),
        submittedAt: at.toISOString(),
        durationSec: dur,
        attemptNo: null,
        sections,
        weakAreas: weak,
        recommendations: r.recommendations,
        teacherNotes: r.teacher_notes,
        override: null,
        errorCount: 0,
        errors: [],
      });
    }

    for (const list of out.values()) list.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
    return out;
  }

  /** Rows imported into `student_score_records` (not a Prisma model). Absent or odd → none. */
  private async loadLegacy(serviceNumbers: string[]): Promise<RawLegacyRow[]> {
    if (!serviceNumbers.length) return [];
    try {
      return await this.prisma.$queryRaw<RawLegacyRow[]>`
        SELECT attempt_id, student_id, test_name, test_category, score, total, percentage, grade, difficulty,
               time_spent_seconds, "timestamp", section_breakdown_json, weak_areas_json, recommendations, teacher_notes
        FROM student_score_records
        WHERE student_id = ANY(${serviceNumbers})`;
    } catch (err) {
      this.logger.debug(`student_score_records unavailable: ${String(err)}`);
      return [];
    }
  }
}
