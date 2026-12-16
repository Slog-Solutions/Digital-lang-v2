import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { UserRole } from '@lab/shared';
import * as bcrypt from 'bcryptjs';
import { existsSync } from 'node:fs';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { LearningStatus, PrismaClient } from '../../../generated/prisma';
import { validateEnv } from '../../config/env.validation';
import { StorageModule } from '../../common/storage/storage.module';
import { PrismaModule } from '../../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { AuthService } from '../auth/auth.service';
import { LearningContentModule } from './learning-content.module';

const TEST_DB_URL = process.env.DE_TEST_DATABASE_URL;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const jsonBody = <T = any>(res: globalThis.Response): Promise<T> => res.json() as Promise<T>;
const TEST_STORAGE_ROOT =
  process.env.LEARNING_CONTENT_STORAGE_ROOT ||
  'C:\\Users\\Sajal\\.gemini\\antigravity\\brain\\c4562fbd-5409-43d8-8e04-096c46058cf2\\scratch\\private_test_root';

describe.skipIf(!TEST_DB_URL)('Disposable PostgreSQL + HTTP API End-to-End Verification', () => {
  let app: INestApplication;
  let prisma: PrismaClient;
  let baseUrl = '';
  let studentAToken = '';
  let studentBToken = '';
  let teacherToken = '';
  let unclaimedStationToken = '';
  let claimedStationToken = '';
  let draftMediaId = '';
  const draftLessonKey = '02__draft_test_only';

  beforeAll(async () => {
    process.env.DATABASE_URL = TEST_DB_URL!;
    process.env.JWT_SECRET = 'disposable-test-jwt-secret-at-least-32-chars';
    process.env.CORS_ORIGIN = 'http://127.0.0.1';
    process.env.LEARNING_CONTENT_STORAGE_ROOT = TEST_STORAGE_ROOT;
    process.env.LAB_DATA_ROOT = path.dirname(TEST_STORAGE_ROOT);

    prisma = new PrismaClient({ datasources: { db: { url: TEST_DB_URL! } } });
    await prisma.$connect();

    const hash = await bcrypt.hash('TestPass123!', 4);
    const [stuA, stuB, teacher] = await Promise.all([
      prisma.user.upsert({
        where: { serviceNumber: 'DE-QA-STU-A' },
        create: { serviceNumber: 'DE-QA-STU-A', role: 'STUDENT', fullName: 'QA Student Alpha', passwordHash: hash },
        update: { fullName: 'QA Student Alpha' },
      }),
      prisma.user.upsert({
        where: { serviceNumber: 'DE-QA-STU-B' },
        create: { serviceNumber: 'DE-QA-STU-B', role: 'STUDENT', fullName: 'QA Student Beta', passwordHash: hash },
        update: { fullName: 'QA Student Beta' },
      }),
      prisma.user.upsert({
        where: { serviceNumber: 'DE-QA-TCH-1' },
        create: { serviceNumber: 'DE-QA-TCH-1', role: 'TEACHER', fullName: 'QA German Teacher', passwordHash: hash },
        update: { fullName: 'QA German Teacher' },
      }),
    ]);

    const [staUnclaimed, staClaimed] = await Promise.all([
      prisma.station.upsert({
        where: { machineGuid: 'de-qa-machine-unclaimed' },
        create: { machineGuid: 'de-qa-machine-unclaimed', hostname: 'QA-UNCLAIMED', currentUserId: null },
        update: { currentUserId: null },
      }),
      prisma.station.upsert({
        where: { machineGuid: 'de-qa-machine-claimed' },
        create: { machineGuid: 'de-qa-machine-claimed', hostname: 'QA-CLAIMED', currentUserId: stuA.id },
        update: { currentUserId: stuA.id },
      }),
    ]);

    // Ensure clean progress/attempts slate for QA accounts across test runs
    await prisma.learningAssessmentAttempt.deleteMany({ where: { studentId: { in: [stuA.id, stuB.id] } } });
    await prisma.learningLessonProgress.deleteMany({ where: { studentId: { in: [stuA.id, stuB.id] } } });
    await prisma.learningCourseEnrollment.deleteMany({ where: { studentId: { in: [stuA.id, stuB.id] } } });

    // Create 1 unpublished DRAFT lesson + asset to verify draft-content protection
    const deLang = await prisma.learningLanguage.findUniqueOrThrow({ where: { code: 'de' } });
    const deCourse = await prisma.learningCourse.findUniqueOrThrow({ where: { key: 'german-lab' } });
    const a2Level = await prisma.learningLevel.findUniqueOrThrow({
      where: { courseId_key: { courseId: deCourse.id, key: '02_A2_ELEMENTARY' } },
    });
    const draftLesson = await prisma.learningLesson.upsert({
      where: { courseId_key: { courseId: deCourse.id, key: draftLessonKey } },
      create: {
        languageId: deLang.id,
        courseId: deCourse.id,
        levelId: a2Level.id,
        key: draftLessonKey,
        title: 'Secret Unpublished Draft Lesson',
        nodeType: 'lesson',
        renderer: 'german_structured_lesson',
        status: LearningStatus.DRAFT,
        sortOrder: 999,
        contentHash: 'draft-hash-1',
      },
      update: { status: LearningStatus.DRAFT },
    });
    const draftMedia = await prisma.learningMedia.upsert({
      where: {
        storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: 'german/a2/A2 elementry Akkusativ Case.txt' },
      },
      create: {
        storage: 'LEARNING_PRIVATE',
        storageKey: 'german/a2/A2 elementry Akkusativ Case.txt',
        kind: 'document',
        mimeType: 'text/plain; charset=utf-8',
        status: 'AVAILABLE',
      },
      update: {},
    });
    // Create a dedicated DRAFT-only media link pointing to same file via distinct storageKey? Check unique key:
    const draftOnlyMedia = await prisma.learningMedia.upsert({
      where: {
        storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: 'german/a2/draft-only-test.txt' },
      },
      create: {
        storage: 'LEARNING_PRIVATE',
        storageKey: 'german/a2/A2 elementry Akkusativ Case.txt'.replace('A2 elementry Akkusativ Case.txt', 'A2 elementry Dativ Case.txt'),
        kind: 'document',
        mimeType: 'text/plain; charset=utf-8',
        status: 'AVAILABLE',
      },
      update: {},
    }).catch(async () =>
      prisma.learningMedia.findFirstOrThrow({
        where: { storage: 'LEARNING_PRIVATE', storageKey: { contains: 'Dativ' } },
      }),
    );
    expect(draftMedia.id).toBeTruthy();

    // Ensure separate media row whose only usage is the DRAFT lesson:
    const isolatedMedia = await prisma.learningMedia.upsert({
      where: { storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: 'german/a2/A2 elementry Präteritum.txt' } },
      create: { storage: 'LEARNING_PRIVATE', storageKey: 'german/a2/A2 elementry Präteritum.txt', kind: 'document', status: 'AVAILABLE' },
      update: {},
    });
    // Create a pure-draft media pointing to existing file ONLY linked to draftLesson:
    const pureDraftStorage = 'german/a2/A2 elementry Conjunctions.txt';
    const existingConj = await prisma.learningMedia.findUnique({
      where: { storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: pureDraftStorage } },
    });
    if (existingConj) {
      // Instead of mutating published media, create a copy key pointing to an existing physical file for draft test:
      const { copyFileSync } = await import('node:fs');
      const draftCopyPath = path.join(TEST_STORAGE_ROOT, 'german', 'a2', '_draft_secret_test.txt');
      if (existsSync(path.join(TEST_STORAGE_ROOT, 'german', 'a2', 'A2 elementry Dativ Case.txt'))) {
        copyFileSync(path.join(TEST_STORAGE_ROOT, 'german', 'a2', 'A2 elementry Dativ Case.txt'), draftCopyPath);
      }
      const mDraft = await prisma.learningMedia.upsert({
        where: { storage_storageKey: { storage: 'LEARNING_PRIVATE', storageKey: 'german/a2/_draft_secret_test.txt' } },
        create: {
          storage: 'LEARNING_PRIVATE',
          storageKey: 'german/a2/_draft_secret_test.txt',
          kind: 'document',
          mimeType: 'text/plain; charset=utf-8',
          status: 'AVAILABLE',
        },
        update: {},
      });
      await prisma.learningLessonMedia.upsert({
        where: { lessonId_blockKey_path: { lessonId: draftLesson.id, blockKey: 'DRAFT_BLK', path: 'source_document' } },
        create: { lessonId: draftLesson.id, mediaId: mDraft.id, blockKey: 'DRAFT_BLK', path: 'source_document', role: 'source-document' },
        update: { mediaId: mDraft.id },
      });
      draftMediaId = mDraft.id;
    } else {
      draftMediaId = draftOnlyMedia.id || isolatedMedia.id;
    }

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
        PrismaModule,
        StorageModule,
        AuthModule,
        LearningContentModule,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
    await app.listen(0, '127.0.0.1');
    const addr = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const auth = app.get(AuthService);
    const jwt = app.get(JwtService);
    studentAToken = await auth.issueUserToken(stuA);
    studentBToken = await auth.issueUserToken(stuB);
    teacherToken = await auth.issueUserToken(teacher);
    unclaimedStationToken = await jwt.signAsync({ sub: staUnclaimed.id, role: UserRole.STUDENT, serviceNumber: 'STATION', kind: 'station' });
    claimedStationToken = await jwt.signAsync({ sub: staClaimed.id, role: UserRole.STUDENT, serviceNumber: 'STATION', kind: 'station' });
  }, 60_000);

  afterAll(async () => {
    await app?.close();
    await prisma?.$disconnect();
  });

  it('rejects unauthenticated requests and serves database-backed German curriculum & lessons to students', async () => {
    const unauth = await fetch(`${baseUrl}/api/learning/courses/german-lab/curriculum`);
    expect(unauth.status).toBe(401);

    const currRes = await fetch(`${baseUrl}/api/learning/courses/german-lab/curriculum`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(currRes.status).toBe(200);
    const curr = await jsonBody(currRes);
    expect([33, 41]).toContain(curr.summary.totalLessons);
    expect([8, 11]).toContain(curr.summary.totalModules);
    expect(curr.summary.totalAssessments).toBe(33);
    expect(curr.summary.totalVocabulary).toBeGreaterThanOrEqual(2400);
    // Secret DRAFT lesson must not be exposed to students
    const allStudentLessonKeys = curr.levels.flatMap((l: { modules: Array<{ lessons: Array<{ key: string }> }> }) =>
      l.modules.flatMap((m) => m.lessons.map((x) => x.key)),
    );
    expect(allStudentLessonKeys).not.toContain(draftLessonKey);

    const syllabusRes = await fetch(`${baseUrl}/api/learning/languages/de/syllabus?course=german-lab`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(syllabusRes.status).toBe(200);
    const syllabus = await jsonBody(syllabusRes);
    expect([2, 4]).toContain(
      syllabus.levels.filter(
        (l: { modules: Array<{ lessons: unknown[] }>; lessons: unknown[] }) =>
          l.modules.some((m) => m.lessons.length > 0) || l.lessons.length > 0,
      ).length,
    );

    const lessonRes = await fetch(`${baseUrl}/api/learning/courses/german-lab/lessons/02__08_Akkusativ_Case`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(lessonRes.status).toBe(200);
    const lesson = await jsonBody(lessonRes);
    expect(lesson.blocks[0].data.title).toContain('Akkusativ');
    expect(lesson.media[0].url).toMatch(/^\/api\/learning\/assets\//);
    expect(JSON.stringify(lesson)).not.toContain('C:\\LabManagementPrivate');
  });

  it('streams private learning assets with Range support and enforces draft protection', async () => {
    const lessonRes = await fetch(`${baseUrl}/api/learning/courses/german-lab/lessons/02__08_Akkusativ_Case`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const lesson = await jsonBody(lessonRes);
    const assetUrl = lesson.media[0].url as string;

    const unauthAsset = await fetch(`${baseUrl}${assetUrl}`);
    expect(unauthAsset.status).toBe(401);

    const fullAsset = await fetch(`${baseUrl}${assetUrl}`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(fullAsset.status).toBe(200);
    expect(fullAsset.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await fullAsset.text()).toContain('Akkusativ');

    const rangeRes = await fetch(`${baseUrl}${assetUrl}`, {
      headers: { Authorization: `Bearer ${studentAToken}`, Range: 'bytes=0-49' },
    });
    expect(rangeRes.status).toBe(206);
    expect(rangeRes.headers.get('content-range')).toMatch(/^bytes 0-49\/\d+$/);

    // DRAFT asset protection
    const studentDraftRes = await fetch(`${baseUrl}/api/learning/assets/${draftMediaId}`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(studentDraftRes.status).toBe(404);

    const teacherDraftRes = await fetch(`${baseUrl}/api/learning/assets/${draftMediaId}`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    expect(teacherDraftRes.status).toBe(200);
  });

  it('tracks student progress in PostgreSQL with strict isolation, never auto-completes on open, and records unkeyed MCQs honestly', async () => {
    // 1. Unclaimed station cannot mutate progress
    const unclaimedRes = await fetch(`${baseUrl}/api/learning/lessons/02__08_Akkusativ_Case/access`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${unclaimedStationToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(unclaimedRes.status).toBe(403);

    // 2. Opening a lesson marks IN_PROGRESS (not COMPLETED) & sets resume pointer
    const accessRes = await fetch(`${baseUrl}/api/learning/lessons/02__08_Akkusativ_Case/access`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentAToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ timeSpentSec: 25 }),
    });
    expect(accessRes.status).toBe(201);
    const accessData = await jsonBody(accessRes);
    expect(accessData.status).toBe('IN_PROGRESS');

    const progA1 = await fetch(`${baseUrl}/api/learning/courses/german-lab/progress`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    }).then((r) => jsonBody(r));
    expect(progA1.completedLessons).toBe(0);
    expect(progA1.inProgressLessons).toBe(1);
    expect(progA1.lastAccessedLesson?.lessonKey).toBe('02__08_Akkusativ_Case');

    // 3. Student B remains completely isolated at 0 progress
    const progB = await fetch(`${baseUrl}/api/learning/courses/german-lab/progress`, {
      headers: { Authorization: `Bearer ${studentBToken}` },
    }).then((r) => jsonBody(r));
    expect(progB.completedLessons).toBe(0);
    expect(progB.inProgressLessons).toBe(0);
    expect(progB.lastAccessedLesson).toBeNull();

    // 4. Submit unkeyed MCQ answers cleanly -> SUBMITTED, graded: false, scorePercent: null
    const subRes = await fetch(`${baseUrl}/api/learning/lessons/02__08_Akkusativ_Case/exercises/lesson_mcq_test/submit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentAToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: { q1: 1, q2: 0 }, durationSec: 40 }),
    });
    expect(subRes.status).toBe(201);
    const attempt = await jsonBody(subRes);
    expect(attempt.status).toBe('SUBMITTED');
    expect(attempt.graded).toBe(false);
    expect(attempt.scorePercent).toBeNull();
    expect(attempt.answeredCount).toBe(2);
    expect(attempt.totalQuestions).toBe(20);

    // 5. Claimed station completes lesson under Student A
    const compRes = await fetch(`${baseUrl}/api/learning/lessons/02__08_Akkusativ_Case/complete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${claimedStationToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ timeSpentSec: 60 }),
    });
    expect(compRes.status).toBe(201);
    expect((await jsonBody(compRes)).status).toBe('COMPLETED');

    const progA2 = await fetch(`${baseUrl}/api/learning/courses/german-lab/progress`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    }).then((r) => jsonBody(r));
    expect(progA2.completedLessons).toBe(1);
    expect(progA2.lessons['02__08_Akkusativ_Case'].latestAttempt?.attemptId).toBe(attempt.attemptId);

    // 6. Search endpoint finds umlaut/German topics across imported B1 & A2 lessons
    const searchRes = await fetch(`${baseUrl}/api/learning/courses/german-lab/search?q=Pr%C3%A4teritum`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    expect(searchRes.status).toBe(200);
    const searchData = await jsonBody(searchRes);
    expect(searchData.total).toBeGreaterThanOrEqual(2);
  });
});
