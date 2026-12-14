import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  LearningCourseProgressView,
  LearningCurriculumGuideView,
  LearningExerciseView,
  LearningLessonView,
  LearningSyllabusView,
} from '@lab/shared';

const storageState = vi.hoisted(() => {
  const makeStorage = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
      setItem: (k: string, v: string) => map.set(k, String(v)),
      removeItem: (k: string) => map.delete(k),
      clear: () => map.clear(),
    };
  };
  const localStorage = makeStorage();
  const sessionStorage = makeStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: sessionStorage, configurable: true });
  Object.defineProperty(globalThis, 'window', {
    value: {
      __LAB__: { platform: 'web', serverUrl: 'http://127.0.0.1:3000' },
      location: { origin: 'http://localhost:5173' },
    },
    configurable: true,
  });
  return { localStorage, sessionStorage };
});

import { learningApi, resolveLearningToken } from '../../lib/learning-api';
import { queryKeys } from '../../lib/query-keys';
import { useAuthStore } from '../../stores/auth-store';
import { useStudentSession } from '../../stores/student-session-store';
import { setGermanLabContent } from './content/german-lab-content';
import { germanUnitKeysWithContent, toGermanSpaces } from './content/syllabus-adapters';
import { GermanCourseGuideModal } from './GermanCourseGuideModal';
import { GermanLabWorkspace } from './GermanLabWorkspace';
import { GermanStructuredLessonView } from './GermanStructuredLessonView';

function renderWithQueryClient(
  node: ReactElement,
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } },
  }),
) {
  return renderToStaticMarkup(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
}

beforeEach(() => {
  storageState.localStorage.clear();
  storageState.sessionStorage.clear();
  useAuthStore.setState({ accessToken: null, user: null });
  useStudentSession.setState({ token: null, student: null });
});

afterEach(() => {
  setGermanLabContent([], {});
  vi.restoreAllMocks();
});

describe('German Learning Content Frontend Integration', () => {
  it('prioritizes seated student token cleanly and calls authenticated learning endpoints', async () => {
    expect(resolveLearningToken('sta-tok')).toBe('sta-tok');
    useAuthStore.setState({ accessToken: 'dash-tok', user: { id: 't1', role: 'TEACHER', fullName: 'T' } });
    expect(resolveLearningToken('sta-tok')).toBe('dash-tok');
    useStudentSession.setState({ token: 'stu-tok', student: { id: 's1', serviceNumber: 'S001', fullName: 'Ada' } });
    expect(resolveLearningToken('sta-tok')).toBe('stu-tok');

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ completedLessons: 1 }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    await learningApi.courseProgress('german-lab');
    expect(fetchMock).toHaveBeenCalledWith(
      'http://127.0.0.1:3000/api/learning/courses/german-lab/progress',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer stu-tok' }),
      }),
    );

    const blobMock = vi.fn().mockResolvedValue(new Response('Hallo Straße', { status: 200 }));
    vi.stubGlobal('fetch', blobMock);
    const blob = await learningApi.fetchProtectedAssetBlob('/api/learning/assets/media-1');
    expect(await blob.text()).toBe('Hallo Straße');
  });

  it('toGermanSpaces hides empty levels, keeps modules, and defers structured A2/B1 lessons', () => {
    const syllabus: LearningSyllabusView = {
      language: { code: 'de', slug: 'german', name: 'German' },
      course: { key: 'german-lab', title: 'German Lab', description: null, isDefault: true },
      version: 'v1',
      levels: [
        {
          id: 'lvl-a1',
          key: '01_A1_BEGINNER',
          code: 'a1',
          kind: 'CEFR',
          cefr: 'A1',
          title: 'A1 Beginner',
          sidebarLabel: '01 A1 Beginner',
          tag: 'CEFR A1',
          description: 'Foundations',
          iconKey: 'a1',
          sortOrder: 1,
          course: 'german-lab',
          moduleCount: 1,
          lessonCount: 1,
          metadata: {},
          modules: [
            {
              id: 'm1',
              key: '01_mod_foundations',
              title: 'Alphabet & Greetings',
              description: null,
              skill: 'foundations',
              objectives: [],
              sortOrder: 0,
              metadata: {},
              modules: [],
              lessons: [
                {
                  id: 'l1',
                  key: '01__01_Alphabet',
                  name: '01__01_Alphabet',
                  title: 'Alphabet',
                  nodeType: 'LESSON',
                  renderer: 'legacy_markdown',
                  action: null,
                  cefr: 'A1',
                  skill: 'pronunciation',
                  description: null,
                  objectives: [],
                  sortOrder: 0,
                  version: 1,
                  metadata: { hasContent: true },
                },
              ],
            },
          ],
          lessons: [],
        },
        {
          id: 'lvl-a2',
          key: '02_A2_ELEMENTARY',
          code: 'a2',
          kind: 'CEFR',
          cefr: 'A2',
          title: 'A2 Elementary',
          sidebarLabel: '02 A2 Elementary',
          tag: 'CEFR A2',
          description: 'Cases & Verbs',
          iconKey: 'a2',
          sortOrder: 2,
          course: 'german-lab',
          moduleCount: 1,
          lessonCount: 1,
          metadata: {},
          modules: [
            {
              id: 'm2',
              key: '02_mod_cases_articles',
              title: 'Cases & Prepositions',
              description: 'Akkusativ & Dativ',
              skill: 'grammar',
              objectives: [],
              sortOrder: 0,
              metadata: {},
              modules: [],
              lessons: [
                {
                  id: 'l2',
                  key: '02__08_Akkusativ_Case',
                  name: 'Akkusativ Case',
                  title: 'Akkusativ Case',
                  nodeType: 'lesson',
                  renderer: 'german_structured_lesson',
                  action: null,
                  cefr: 'A2',
                  skill: 'grammar',
                  description: 'Direct object forms',
                  objectives: [],
                  sortOrder: 0,
                  version: 1,
                  metadata: { hasContent: true },
                },
              ],
            },
          ],
          lessons: [],
        },
        {
          id: 'lvl-c2',
          key: '06_C2_PROFICIENCY',
          code: 'c2',
          kind: 'CEFR',
          cefr: 'C2',
          title: 'C2 Proficiency',
          sidebarLabel: '06 C2',
          tag: 'CEFR C2',
          description: 'Empty level',
          iconKey: 'c2',
          sortOrder: 6,
          course: 'german-lab',
          moduleCount: 0,
          lessonCount: 0,
          metadata: {},
          modules: [],
          lessons: [],
        },
      ],
    };

    const spaces = toGermanSpaces(syllabus);
    expect(spaces.map((s) => s.id)).toEqual(['01_A1_BEGINNER', '02_A2_ELEMENTARY']);
    expect(spaces[1]?.modules).toHaveLength(1);
    expect(spaces[1]?.units[0]?.renderer).toBe('german_structured_lesson');
    // Preloading skips structured A2/B1 lessons and keeps legacy Intro/A1 widgets only
    expect(germanUnitKeysWithContent(syllabus)).toEqual(['01__01_Alphabet']);
  });

  it('GermanLabWorkspace renders database modules, progress percentages, resume CTA, and Course Guide trigger', () => {
    setGermanLabContent(
      [
        {
          id: '02_A2_ELEMENTARY',
          folderName: '02_A2_ELEMENTARY',
          sidebarLabel: '02 A2 Elementary',
          displayName: 'A2 Elementary',
          tag: 'CEFR A2',
          description: 'Cases and daily topics',
          iconKey: 'a2',
          cefr: 'A2',
          modules: [
            {
              id: 'm2',
              key: '02_mod_cases_articles',
              title: 'Cases & Prepositions',
              description: 'Learn Akkusativ and Dativ.',
              skill: 'grammar',
              objectives: [],
              sortOrder: 0,
              units: [
                {
                  id: '02__08_Akkusativ_Case',
                  folderName: '02__08_Akkusativ_Case',
                  displayName: 'Akkusativ Case',
                  type: 'lesson',
                  cefr: 'A2',
                  moduleKey: '02_mod_cases_articles',
                  moduleTitle: 'Cases & Prepositions',
                  renderer: 'german_structured_lesson',
                },
                {
                  id: '02__09_Dativ_Case',
                  folderName: '02__09_Dativ_Case',
                  displayName: 'Dativ Case',
                  type: 'lesson',
                  cefr: 'A2',
                  moduleKey: '02_mod_cases_articles',
                  moduleTitle: 'Cases & Prepositions',
                  renderer: 'german_structured_lesson',
                },
              ],
            },
          ],
          units: [
            {
              id: '02__08_Akkusativ_Case',
              folderName: '02__08_Akkusativ_Case',
              displayName: 'Akkusativ Case',
              type: 'lesson',
              cefr: 'A2',
              moduleKey: '02_mod_cases_articles',
              moduleTitle: 'Cases & Prepositions',
              renderer: 'german_structured_lesson',
            },
            {
              id: '02__09_Dativ_Case',
              folderName: '02__09_Dativ_Case',
              displayName: 'Dativ Case',
              type: 'lesson',
              cefr: 'A2',
              moduleKey: '02_mod_cases_articles',
              moduleTitle: 'Cases & Prepositions',
              renderer: 'german_structured_lesson',
            },
          ],
        },
      ],
      {},
    );

    const progress: LearningCourseProgressView = {
      courseKey: 'german-lab',
      enrolledAt: '2026-12-14T10:00:00Z',
      completedLessons: 1,
      inProgressLessons: 1,
      totalLessons: 2,
      percentage: 50,
      lastAccessedLesson: {
        lessonId: 'l-dativ',
        lessonKey: '02__09_Dativ_Case',
        title: 'Dativ Case',
        levelKey: '02_A2_ELEMENTARY',
        levelCode: 'a2',
        moduleKey: '02_mod_cases_articles',
        accessedAt: '2026-12-14T10:05:00Z',
      },
      levels: [
        {
          levelId: 'lvl-a2',
          levelKey: '02_A2_ELEMENTARY',
          levelCode: 'a2',
          title: 'A2 Elementary',
          cefr: 'A2',
          completedLessons: 1,
          inProgressLessons: 1,
          totalLessons: 2,
          percentage: 50,
        },
      ],
      modules: [
        {
          moduleId: 'm2',
          moduleKey: '02_mod_cases_articles',
          title: 'Cases & Prepositions',
          levelKey: '02_A2_ELEMENTARY',
          completedLessons: 1,
          inProgressLessons: 1,
          totalLessons: 2,
          percentage: 50,
        },
      ],
      lessons: {
        '02__08_Akkusativ_Case': {
          lessonId: 'l-akk',
          lessonKey: '02__08_Akkusativ_Case',
          status: 'COMPLETED',
          startedAt: '2026-12-14T10:00:00Z',
          lastAccessedAt: '2026-12-14T10:03:00Z',
          completedAt: '2026-12-14T10:03:00Z',
          timeSpentSec: 180,
          latestAttempt: null,
        },
        '02__09_Dativ_Case': {
          lessonId: 'l-dativ',
          lessonKey: '02__09_Dativ_Case',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-14T10:05:00Z',
          lastAccessedAt: '2026-12-14T10:05:00Z',
          completedAt: null,
          timeSpentSec: 60,
          latestAttempt: null,
        },
      },
    };

    const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
    client.setQueryData(queryKeys.learningProgress('german-lab'), progress);

    const html = renderWithQueryClient(
      <GermanLabWorkspace student={{ id: 's1', serviceNumber: 'STU-01', fullName: 'Klara Weber' }} />,
      client,
    );

    expect(html).toContain('Course Guide');
    expect(html).toContain('Continue Learning: Dativ Case');
    expect(html).toContain('1 / 2 completed');
    expect(html).toContain('50% Completed');
    expect(html).toContain('Cases &amp; Prepositions');
    expect(html).toContain('Completed');
    expect(html).toContain('Review lesson');
    expect(html).toContain('Continue lesson');
  });

  it('GermanStructuredLessonView renders German characters, tables, dialogues, source assets, and unkeyed MCQ warning cleanly', () => {
    const lessonView: LearningLessonView = {
      id: 'les-akk',
      key: '02__08_Akkusativ_Case',
      name: 'Akkusativ Case',
      title: 'Akkusativ Case in German',
      nodeType: 'lesson',
      renderer: 'german_structured_lesson',
      action: null,
      cefr: 'A2',
      skill: 'grammar',
      description: 'Learn Akkusativ articles',
      objectives: ['Use den/einen correctly for masculine direct objects.'],
      sortOrder: 0,
      version: 1,
      metadata: {},
      language: 'de',
      course: 'german-lab',
      level: { key: '02_A2_ELEMENTARY', code: 'a2', title: 'A2 Elementary' },
      module: { key: '02_mod_cases_articles', title: 'Cases & Prepositions' },
      contentLessonKey: null,
      blocks: [
        {
          key: 'GERMAN_STRUCTURED_LESSON',
          blockType: 'data',
          title: 'Akkusativ Case',
          sortOrder: 0,
          data: {
            schemaVersion: 1,
            title: 'Akkusativ Case – Größe & Straße',
            subtitle: 'Niveau A2 · Grammar',
            cefr: 'A2',
            cefrRange: 'A2',
            topic: 'Akkusativ Case',
            skills: ['grammar'],
            objectives: ['Distinguish Nominativ vs Akkusativ.'],
            introEn: ['In German, masculine articles change in Akkusativ.'],
            introHi: ['जर्मन में पुल्लिंग शब्द बदलते हैं।'],
            sections: [
              {
                id: 'sec_1',
                kind: 'table',
                heading: 'Article Changes',
                paragraphsEn: [],
                paragraphsHi: [],
                items: [],
                table: { headers: ['Gender', 'Nominativ', 'Akkusativ'], rows: [['Masculine', 'der / ein', 'den / einen']] },
              },
              {
                id: 'sec_2',
                kind: 'dialogue',
                heading: 'At the Supermarket',
                paragraphsEn: [],
                paragraphsHi: [],
                items: [],
                dialogue: [{ speaker: 'Person A', german: 'Ich kaufe einen Apfel.', english: 'I buy an apple.' }],
              },
            ],
            sourceFilename: 'A2 elementry Akkusativ Case.txt',
            sourceSha256: 'abc',
            sourceSizeBytes: 5000,
            answerKeyStatus: 'MISSING_IN_SOURCE',
          },
        },
      ],
      media: [
        {
          id: 'med-1',
          kind: 'document',
          storage: 'LEARNING_PRIVATE',
          status: 'AVAILABLE',
          url: '/api/learning/assets/med-1',
          mimeType: 'text/plain; charset=utf-8',
          title: 'A2 elementry Akkusativ Case.txt',
          altText: null,
          transcript: null,
          blockKey: 'GERMAN_STRUCTURED_LESSON',
          path: 'source_document',
          role: 'source-document',
        },
      ],
      exercises: [],
    };

    const exercises: LearningExerciseView[] = [
      {
        id: 'ex-1',
        key: 'lesson_mcq_test',
        title: 'Akkusativ MCQ Test',
        instructions: 'Choose one answer.',
        kind: 'quiz',
        isAssessment: true,
        scoring: {},
        sortOrder: 0,
        questions: [
          {
            key: 'q1',
            kind: 'choice',
            prompt: 'Ich sehe ___ Mann.',
            options: ['der', 'den', 'dem', 'des'],
            answer: null,
            explanation: null,
            translations: {},
            tag: null,
            sortOrder: 0,
            media: null,
          },
        ],
      },
    ];

    const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
    client.setQueryData(queryKeys.learningLesson('german-lab', '02__08_Akkusativ_Case'), lessonView);
    client.setQueryData(['learning', 'exercises', 'les-akk'], exercises);

    const html = renderWithQueryClient(
      <GermanStructuredLessonView
        lessonKey="02__08_Akkusativ_Case"
        spaceTitle="A2 Elementary"
        moduleTitle="Cases & Prepositions"
        contentLang="both"
        onContentLangChange={vi.fn()}
        hasPrev={false}
        hasNext={true}
        onBackToModule={vi.fn()}
        onPrevLesson={vi.fn()}
        onNextLesson={vi.fn()}
      />,
      client,
    );

    expect(html).toContain('Akkusativ Case – Größe &amp; Straße');
    expect(html).toContain('Article Changes');
    expect(html).toContain('den / einen');
    expect(html).toContain('Ich kaufe einen Apfel.');
    expect(html).toContain('View Resource');
    expect(html).toContain('did not supply an answer key');
    expect(html).toContain('Mark as Complete');
  });

  it('GermanCourseGuideModal displays DB curriculum summary counts', () => {
    const guide: LearningCurriculumGuideView = {
      language: { code: 'de', slug: 'german', name: 'German', nativeName: 'Deutsch' },
      course: { key: 'german-lab', title: 'German Lab', description: null, isDefault: true },
      summary: {
        populatedLevels: 4,
        totalLevels: 12,
        totalModules: 11,
        totalLessons: 41,
        totalAssessments: 33,
        totalVocabulary: 2465,
      },
      completionRequirements: ['Study lessons in sequence.'],
      levels: [],
      assessments: [],
    };
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
    client.setQueryData(queryKeys.learningCurriculum('german-lab'), guide);

    const html = renderWithQueryClient(
      <GermanCourseGuideModal open={true} onClose={vi.fn()} onSelectLesson={vi.fn()} />,
      client,
    );
    expect(html).toContain('German Course Guide');
    expect(html).toContain('41');
    expect(html).toContain('33');
    expect(html).toContain('Study lessons in sequence.');
  });
});
