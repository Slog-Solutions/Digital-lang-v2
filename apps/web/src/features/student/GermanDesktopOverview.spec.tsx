import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { isValidElement, type ReactElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type {
  LearningCourseProgressView,
  LearningSearchResultView,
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
      __LAB__: { platform: 'desktop', serverUrl: 'http://127.0.0.1:3010' },
      location: { origin: 'http://localhost:5173' },
      innerWidth: 1366,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
    configurable: true,
  });
  return { localStorage, sessionStorage };
});

import { queryKeys } from '../../lib/query-keys';
import { setGermanLabContent } from './content/german-lab-content';
import type { GermanCourseSpace, GermanUnitItem } from './content/types/german-syllabus-data';
import { GermanLabWorkspace } from './GermanLabWorkspace';
import { DesktopGermanOverview } from './desktop/DesktopGermanOverview';
import { type DesktopLessonChromeProps } from './desktop/DesktopHeader';
import {
  getSpaceRailBadge,
  getSpaceSummaryCounts,
  resolveGermanPrimaryAction,
  resolveValidCrossLevelResume,
} from './desktop/germanOverviewModel';

const SAMPLE_CHROME: DesktopLessonChromeProps = {
  systemLabel: '1',
  connected: true,
  onOpenStationDetails: vi.fn(),
  hasLiveClass: false,
  onLiveClassAction: vi.fn(),
  micOn: false,
  onToggleMic: vi.fn(),
  unreadCount: 0,
  onOpenNotifications: vi.fn(),
};

function makeUnit(
  id: string,
  displayName: string,
  moduleKey?: string,
  moduleTitle?: string,
  type: GermanUnitItem['type'] = 'lesson',
  cefr: string | null = 'A1',
): GermanUnitItem {
  return {
    id,
    folderName: id,
    displayName,
    type,
    cefr,
    moduleKey,
    moduleTitle,
    renderer: id.startsWith('01__') ? 'legacy_markdown' : 'german_structured_lesson',
  };
}

const INTRO_SPACE: GermanCourseSpace = {
  id: '00_COURSE_INTRODUCTION',
  folderName: '00_COURSE_INTRODUCTION',
  sidebarLabel: '00 Course Introduction',
  displayName: 'Course Introduction',
  tag: 'Course Guide',
  description: 'Course overview and German language background.',
  iconKey: 'intro',
  cefr: null,
  units: [
    makeUnit('00__01_Course_Overview', 'Course Overview', '00_mod_overview', 'Course Overview', 'resource', null),
  ],
  modules: [
    {
      id: 'm0',
      key: '00_mod_overview',
      title: 'Course Overview',
      description: 'Course structure and objectives.',
      skill: 'orientation',
      objectives: [],
      sortOrder: 0,
      units: [
        makeUnit('00__01_Course_Overview', 'Course Overview', '00_mod_overview', 'Course Overview', 'resource', null),
      ],
    },
  ],
};

const A1_MOD1_UNITS: GermanUnitItem[] = [
  makeUnit('01__01_Alphabet_and_Pronunciation', 'Alphabet and Pronunciation', '01_mod_foundations', 'Alphabet, Greetings & Self-Introduction'),
  makeUnit('01__02_Greetings_and_Basic_Expressions', 'Greetings and Basic Expressions', '01_mod_foundations', 'Alphabet, Greetings & Self-Introduction'),
  makeUnit('01__03_Self_Introduction', 'Self Introduction', '01_mod_foundations', 'Alphabet, Greetings & Self-Introduction'),
  makeUnit('01__05_Personal_Information', 'Personal Information', '01_mod_foundations', 'Alphabet, Greetings & Self-Introduction'),
];

const A1_MOD2_UNITS: GermanUnitItem[] = [
  makeUnit('01__04_Numbers_Dates_and_Time', 'Numbers, Dates and Time', '01_mod_numbers_nouns', 'Numbers & Nouns'),
  makeUnit('01__07_German_Nouns_and_Gender', 'German Nouns and Gender', '01_mod_numbers_nouns', 'Numbers & Nouns'),
];

const A1_SPACE: GermanCourseSpace = {
  id: '01_A1_BEGINNER',
  folderName: '01_A1_BEGINNER',
  sidebarLabel: '01 A1 Beginner',
  displayName: 'A1 Beginner',
  tag: 'CEFR A1',
  description: 'Foundational German: alphabet, pronunciation, greetings, self-introduction, numbers, and nouns with gender.',
  iconKey: 'a1',
  cefr: 'A1',
  modules: [
    {
      id: 'm1',
      key: '01_mod_foundations',
      title: 'Alphabet, Greetings & Self-Introduction',
      description: 'Master German sounds, umlauts, greetings, and introducing yourself.',
      skill: 'foundations',
      objectives: [],
      sortOrder: 0,
      units: A1_MOD1_UNITS,
    },
    {
      id: 'm2',
      key: '01_mod_numbers_nouns',
      title: 'Numbers & Nouns',
      description: 'Count in German and learn noun genders.',
      skill: 'vocabulary',
      objectives: [],
      sortOrder: 1,
      units: A1_MOD2_UNITS,
    },
  ],
  units: [...A1_MOD1_UNITS, ...A1_MOD2_UNITS],
};

const B1_ADV_VOCAB = makeUnit(
  '03__12_Advanced_German_Vocabulary',
  'Advanced German Vocabulary',
  '03_mod_thematic_vocab',
  'Thematic Vocabulary & Communication',
  'lesson',
  'B1',
);

const B1_SPACE: GermanCourseSpace = {
  id: '03_B1_INTERMEDIATE',
  folderName: '03_B1_INTERMEDIATE',
  sidebarLabel: '03 B1 Intermediate',
  displayName: 'B1 Intermediate',
  tag: 'CEFR B1',
  description: 'Intermediate German grammar and thematic vocabulary.',
  iconKey: 'b1',
  cefr: 'B1',
  modules: [
    {
      id: 'm3',
      key: '03_mod_thematic_vocab',
      title: 'Thematic Vocabulary & Communication',
      description: 'Expand B1 vocabulary.',
      skill: 'vocabulary',
      objectives: [],
      sortOrder: 0,
      units: [B1_ADV_VOCAB],
    },
  ],
  units: [B1_ADV_VOCAB],
};

function makeProgress(overrides: Partial<LearningCourseProgressView> = {}): LearningCourseProgressView {
  return {
    courseKey: 'german-lab',
    enrolledAt: '2026-12-15T09:00:00Z',
    completedLessons: 0,
    inProgressLessons: 0,
    totalLessons: 7,
    percentage: 0,
    lastAccessedLesson: null,
    levels: [
      {
        levelId: 'lvl-a1',
        levelKey: '01_A1_BEGINNER',
        levelCode: 'a1',
        title: 'A1 Beginner',
        cefr: 'A1',
        completedLessons: 0,
        inProgressLessons: 0,
        totalLessons: 6,
        percentage: 0,
      },
    ],
    modules: [
      {
        moduleId: 'm1',
        moduleKey: '01_mod_foundations',
        title: 'Alphabet, Greetings & Self-Introduction',
        levelKey: '01_A1_BEGINNER',
        completedLessons: 0,
        inProgressLessons: 0,
        totalLessons: 4,
        percentage: 0,
      },
      {
        moduleId: 'm2',
        moduleKey: '01_mod_numbers_nouns',
        title: 'Numbers & Nouns',
        levelKey: '01_A1_BEGINNER',
        completedLessons: 0,
        inProgressLessons: 0,
        totalLessons: 2,
        percentage: 0,
      },
    ],
    lessons: {},
    ...overrides,
  };
}

function collectElements(node: ReactNode, predicate: (el: ReactElement) => boolean): ReactElement[] {
  const out: ReactElement[] = [];
  const visit = (cur: ReactNode) => {
    if (Array.isArray(cur)) {
      cur.forEach(visit);
      return;
    }
    if (!isValidElement(cur)) return;
    if (predicate(cur)) out.push(cur);
    const props = cur.props as { children?: ReactNode } | null;
    if (props?.children !== undefined) visit(props.children);
  };
  visit(node);
  return out;
}

function renderWorkspaceWithDesktopChrome(progress?: LearningCourseProgressView) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity, enabled: false } },
  });
  if (progress) {
    client.setQueryData(queryKeys.learningProgress('german-lab'), progress);
  }
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <GermanLabWorkspace
        student={{ id: 's1', serviceNumber: 'STU-001', fullName: 'Trainee 1' }}
        desktopChrome={SAMPLE_CHROME}
        onExit={vi.fn()}
      />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  storageState.localStorage.clear();
  storageState.sessionStorage.clear();
});

afterEach(() => {
  setGermanLabContent([], {});
  vi.restoreAllMocks();
});

describe('German Desktop Course Overview', () => {
  it('renders full-width desktop header, pine course rail, real 2 modules / 6 lessons summary, and removes slop', () => {
    setGermanLabContent([A1_SPACE, INTRO_SPACE, B1_SPACE], {});
    const progress = makeProgress({
      inProgressLessons: 2,
      levels: [
        {
          levelId: 'lvl-a1',
          levelKey: '01_A1_BEGINNER',
          levelCode: 'a1',
          title: 'A1 Beginner',
          cefr: 'A1',
          completedLessons: 0,
          inProgressLessons: 2,
          totalLessons: 6,
          percentage: 0,
        },
      ],
      lessons: {
        '01__01_Alphabet_and_Pronunciation': {
          lessonId: 'l1',
          lessonKey: '01__01_Alphabet_and_Pronunciation',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-15T09:00:00Z',
          lastAccessedAt: '2026-12-15T09:05:00Z',
          completedAt: null,
          timeSpentSec: 60,
          latestAttempt: null,
        },
        '01__02_Greetings_and_Basic_Expressions': {
          lessonId: 'l2',
          lessonKey: '01__02_Greetings_and_Basic_Expressions',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-15T09:10:00Z',
          lastAccessedAt: '2026-12-15T09:12:00Z',
          completedAt: null,
          timeSpentSec: 45,
          latestAttempt: null,
        },
      },
    });

    const html = renderWorkspaceWithDesktopChrome(progress);

    expect(html).toContain('sd-german-overview');
    expect(html).toContain('sd-crumb-static');
    expect(html).not.toContain('disabled=""');
    expect(html).toContain('German · A1 Beginner');
    expect(html).toContain('CEFR A1 · 2 modules · 6 lessons');
    expect(html).toContain('0 of 6 lessons completed');
    expect(html).toContain('2 in progress');
    expect(html).toContain('Course Guide');
    expect(html).toContain('All lessons');
    expect(html).toContain('(6)');
    expect(html).toContain('Alphabet, Greetings &amp; Self-Introduction');
    expect(html).toContain('(0/4)');
    expect(html).toContain('Numbers &amp; Nouns');
    expect(html).toContain('(0/2)');
    expect(html).toContain('Continue Alphabet and Pronunciation');

    // Slop removal verification
    expect(html).not.toContain('Übung macht den Meister');
    expect(html).not.toContain('SELECTED COURSE FOLDER');
    expect(html).not.toContain('01_A1_BEGINNER');
    expect(html).not.toContain('All Modules');
    expect(html).not.toContain('Continue lesson');
    expect(html).not.toContain('GERMAN SYLLABUS');
  });

  it('prevents cross-level resume hijack on A1 and places a quiet level-labelled link in B1 navigation', () => {
    setGermanLabContent([A1_SPACE, B1_SPACE], {});
    const progress = makeProgress({
      lastAccessedLesson: {
        lessonId: 'l-b1',
        lessonKey: B1_ADV_VOCAB.id,
        title: B1_ADV_VOCAB.displayName,
        levelKey: B1_SPACE.id,
        levelCode: 'b1',
        moduleKey: '03_mod_thematic_vocab',
        accessedAt: '2026-12-16T10:00:00Z',
      },
    });

    const html = renderWorkspaceWithDesktopChrome(progress);
    expect(html).toContain('Start Alphabet and Pronunciation');
    expect(html).not.toContain('Resume: Advanced German Vocabulary');

    const crossLevel = resolveValidCrossLevelResume({
      spaces: [A1_SPACE, B1_SPACE],
      currentSpaceId: A1_SPACE.id,
      progressData: progress,
    });
    expect(crossLevel?.space.id).toBe(B1_SPACE.id);
    expect(crossLevel?.unit.id).toBe(B1_ADV_VOCAB.id);
    expect(crossLevel?.badge).toBe('B1');

    const onOpenUnit = vi.fn();
    const element = DesktopGermanOverview({
      desktopChrome: SAMPLE_CHROME,
      spaces: [A1_SPACE, B1_SPACE],
      currentSpace: A1_SPACE,
      visibleModules: A1_SPACE.modules ?? [],
      activeModule: null,
      selectedModuleKey: null,
      displayedUnits: A1_SPACE.units,
      progressData: progress,
      isRailExpanded: true,
      onToggleRail: vi.fn(),
      onSelectSpace: vi.fn(),
      onSelectModule: vi.fn(),
      onOpenUnit,
      onOpenCourseGuide: vi.fn(),
      searchQuery: '',
      onSearchChange: vi.fn(),
      searchLoading: false,
      searchError: false,
      onRetrySearch: vi.fn(),
      onSelectSearchHit: vi.fn(),
      unitNotice: null,
      onDismissUnitNotice: vi.fn(),
      mainRef: { current: null },
    });

    const resumeButtons = collectElements(
      element,
      (el) => el.type === 'button' && String((el.props as { className?: string }).className ?? '').includes('sd-de-rail-resume'),
    );
    expect(resumeButtons).toHaveLength(1);
    const props = resumeButtons[0]!.props as { 'aria-label'?: string; onClick: () => void };
    expect(props['aria-label']).toBe('Resume B1: Advanced German Vocabulary');
    props.onClick();
    expect(onOpenUnit).toHaveBeenCalledWith(B1_SPACE.id, B1_ADV_VOCAB);
  });

  it('prefers last-accessed in-progress lesson in scope, updates cleanly on module change, and opens exact target lesson', () => {
    const progress = makeProgress({
      lastAccessedLesson: {
        lessonId: 'l2',
        lessonKey: '01__02_Greetings_and_Basic_Expressions',
        title: 'Greetings and Basic Expressions',
        levelKey: A1_SPACE.id,
        levelCode: 'a1',
        moduleKey: '01_mod_foundations',
        accessedAt: '2026-12-16T11:00:00Z',
      },
      lessons: {
        '01__01_Alphabet_and_Pronunciation': {
          lessonId: 'l1',
          lessonKey: '01__01_Alphabet_and_Pronunciation',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-15T09:00:00Z',
          lastAccessedAt: '2026-12-15T09:05:00Z',
          completedAt: null,
          timeSpentSec: 60,
          latestAttempt: null,
        },
        '01__02_Greetings_and_Basic_Expressions': {
          lessonId: 'l2',
          lessonKey: '01__02_Greetings_and_Basic_Expressions',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-16T11:00:00Z',
          lastAccessedAt: '2026-12-16T11:05:00Z',
          completedAt: null,
          timeSpentSec: 40,
          latestAttempt: null,
        },
        '01__07_German_Nouns_and_Gender': {
          lessonId: 'l7',
          lessonKey: '01__07_German_Nouns_and_Gender',
          status: 'IN_PROGRESS',
          startedAt: '2026-12-16T10:00:00Z',
          lastAccessedAt: '2026-12-16T10:02:00Z',
          completedAt: null,
          timeSpentSec: 30,
          latestAttempt: null,
        },
      },
    });

    // All lessons in A1: should prefer lastAccessedLesson in scope (Greetings)
    const allAction = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: A1_SPACE.units,
      progressData: progress,
    });
    expect(allAction.verb).toBe('Continue');
    expect(allAction.label).toBe('Continue Greetings and Basic Expressions');
    expect(allAction.unit?.id).toBe('01__02_Greetings_and_Basic_Expressions');

    // Switched to Module 2 (Numbers & Nouns): should ignore Module 1's lastAccessed and pick Module 2's in-progress lesson
    const mod2Action = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: A1_MOD2_UNITS,
      progressData: progress,
    });
    expect(mod2Action.verb).toBe('Continue');
    expect(mod2Action.label).toBe('Continue German Nouns and Gender');
    expect(mod2Action.unit?.id).toBe('01__07_German_Nouns_and_Gender');

    // Verify rendered CTA button click opens exact same target unit
    const onOpenUnit = vi.fn();
    const tree = DesktopGermanOverview({
      desktopChrome: SAMPLE_CHROME,
      spaces: [A1_SPACE],
      currentSpace: A1_SPACE,
      visibleModules: A1_SPACE.modules ?? [],
      activeModule: A1_SPACE.modules![1]!,
      selectedModuleKey: '01_mod_numbers_nouns',
      displayedUnits: A1_MOD2_UNITS,
      progressData: progress,
      isRailExpanded: false,
      onToggleRail: vi.fn(),
      onSelectSpace: vi.fn(),
      onSelectModule: vi.fn(),
      onOpenUnit,
      onOpenCourseGuide: vi.fn(),
      searchQuery: '',
      onSearchChange: vi.fn(),
      searchLoading: false,
      searchError: false,
      onRetrySearch: vi.fn(),
      onSelectSearchHit: vi.fn(),
      unitNotice: null,
      onDismissUnitNotice: vi.fn(),
      mainRef: { current: null },
    });

    const primaryBtns = collectElements(
      tree,
      (el) => el.type === 'button' && String((el.props as { className?: string }).className ?? '').includes('sd-de-primary-cta'),
    );
    expect(primaryBtns).toHaveLength(1);
    (primaryBtns[0]!.props as { onClick: () => void }).onClick();
    expect(onOpenUnit).toHaveBeenCalledWith(A1_SPACE.id, A1_MOD2_UNITS[1]);
  });

  it('ignores stale saved IDs safely without breaking primary action or cross-level navigation', () => {
    const progress = makeProgress({
      lastAccessedLesson: {
        lessonId: 'stale-id',
        lessonKey: '99__Missing_Lesson',
        title: 'Deleted Lesson',
        levelKey: '99_DELETED_LEVEL',
        levelCode: 'x',
        moduleKey: 'stale-mod',
        accessedAt: '2026-12-10T10:00:00Z',
      },
    });

    expect(
      resolveValidCrossLevelResume({
        spaces: [A1_SPACE, B1_SPACE],
        currentSpaceId: A1_SPACE.id,
        progressData: progress,
      }),
    ).toBeNull();

    const action = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: A1_SPACE.units,
      progressData: progress,
    });
    expect(action.verb).toBe('Start');
    expect(action.unit?.id).toBe(A1_SPACE.units[0]!.id);
  });

  it('offers Review for all-completed selections and handles empty selections and missing progress cleanly', () => {
    const completedLessons: LearningCourseProgressView['lessons'] = {};
    for (const unit of A1_MOD2_UNITS) {
      completedLessons[unit.id] = {
        lessonId: unit.id,
        lessonKey: unit.id,
        status: 'COMPLETED',
        startedAt: '2026-12-14T10:00:00Z',
        lastAccessedAt: '2026-12-14T10:05:00Z',
        completedAt: '2026-12-14T10:05:00Z',
        timeSpentSec: 120,
        latestAttempt: null,
      };
    }
    const allCompletedProgress = makeProgress({ lessons: completedLessons });
    const reviewAction = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: A1_MOD2_UNITS,
      progressData: allCompletedProgress,
    });
    expect(reviewAction.verb).toBe('Review');
    expect(reviewAction.label).toBe('Review Numbers, Dates and Time');
    expect(reviewAction.unit?.id).toBe(A1_MOD2_UNITS[0]!.id);

    const missingProgressAction = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: A1_SPACE.units,
      progressData: undefined,
    });
    expect(missingProgressAction.verb).toBe('Start');
    expect(missingProgressAction.unit?.id).toBe(A1_SPACE.units[0]!.id);

    const emptyAction = resolveGermanPrimaryAction({
      currentSpace: A1_SPACE,
      displayedUnits: [],
      progressData: undefined,
    });
    expect(emptyAction.unit).toBeNull();
    expect(emptyAction.label).toBe('No lessons available');

    const emptyHtml = renderToStaticMarkup(
      <DesktopGermanOverview
        desktopChrome={SAMPLE_CHROME}
        spaces={[A1_SPACE]}
        currentSpace={A1_SPACE}
        visibleModules={A1_SPACE.modules ?? []}
        activeModule={null}
        selectedModuleKey={null}
        displayedUnits={[]}
        progressData={undefined}
        isRailExpanded={false}
        onToggleRail={vi.fn()}
        onSelectSpace={vi.fn()}
        onSelectModule={vi.fn()}
        onOpenUnit={vi.fn()}
        onOpenCourseGuide={vi.fn()}
        searchQuery=""
        onSearchChange={vi.fn()}
        searchLoading={false}
        searchError={false}
        onRetrySearch={vi.fn()}
        onSelectSearchHit={vi.fn()}
        unitNotice={null}
        onDismissUnitNotice={vi.fn()}
        mainRef={{ current: null }}
      />,
    );
    expect(emptyHtml).toContain('No lessons available');
    expect(emptyHtml).toContain('No German lessons imported in this section yet');
  });

  it('derives level rail badges dynamically and renders search loading, error, empty, and result states', () => {
    expect(getSpaceRailBadge(INTRO_SPACE)).toBe('Intro');
    expect(getSpaceRailBadge(A1_SPACE)).toBe('A1');
    expect(getSpaceRailBadge(B1_SPACE)).toBe('B1');

    const summary = getSpaceSummaryCounts(A1_SPACE, undefined);
    expect(summary).toEqual({
      moduleCount: 2,
      totalLessons: 6,
      completedLessons: 0,
      inProgressLessons: 0,
      percentage: 0,
    });

    const searchData: LearningSearchResultView = {
      query: 'akkusativ',
      total: 1,
      hits: [
        {
          kind: 'lesson',
          lessonId: 'l-akk',
          lessonKey: '02__08_Akkusativ_Case',
          lessonTitle: 'Akkusativ Case',
          levelKey: '02_A2_ELEMENTARY',
          levelCode: 'a2',
          levelTitle: 'A2 Elementary',
          moduleTitle: 'Cases',
          cefr: 'A2',
          skill: 'grammar',
          snippet: 'Masculine direct object forms',
        },
      ],
    };

    const hitsHtml = renderToStaticMarkup(
      <DesktopGermanOverview
        desktopChrome={SAMPLE_CHROME}
        spaces={[INTRO_SPACE, A1_SPACE, B1_SPACE]}
        currentSpace={A1_SPACE}
        visibleModules={A1_SPACE.modules ?? []}
        activeModule={null}
        selectedModuleKey={null}
        displayedUnits={A1_SPACE.units}
        progressData={undefined}
        isRailExpanded={true}
        onToggleRail={vi.fn()}
        onSelectSpace={vi.fn()}
        onSelectModule={vi.fn()}
        onOpenUnit={vi.fn()}
        onOpenCourseGuide={vi.fn()}
        searchQuery="akkusativ"
        onSearchChange={vi.fn()}
        searchResults={searchData}
        searchLoading={false}
        searchError={false}
        onRetrySearch={vi.fn()}
        onSelectSearchHit={vi.fn()}
        unitNotice={null}
        onDismissUnitNotice={vi.fn()}
        mainRef={{ current: null }}
      />,
    );
    expect(hitsHtml).toContain('Akkusativ Case');
    expect(hitsHtml).toContain('A2');
    expect(hitsHtml).toContain('Clear search');
    expect(hitsHtml).toContain('Course Introduction');
    expect(hitsHtml).toContain('B1 Intermediate');

    const errorHtml = renderToStaticMarkup(
      <DesktopGermanOverview
        desktopChrome={SAMPLE_CHROME}
        spaces={[A1_SPACE]}
        currentSpace={A1_SPACE}
        visibleModules={A1_SPACE.modules ?? []}
        activeModule={null}
        selectedModuleKey={null}
        displayedUnits={A1_SPACE.units}
        progressData={undefined}
        isRailExpanded={false}
        onToggleRail={vi.fn()}
        onSelectSpace={vi.fn()}
        onSelectModule={vi.fn()}
        onOpenUnit={vi.fn()}
        onOpenCourseGuide={vi.fn()}
        searchQuery="akkusativ"
        onSearchChange={vi.fn()}
        searchResults={undefined}
        searchLoading={false}
        searchError={true}
        onRetrySearch={vi.fn()}
        onSelectSearchHit={vi.fn()}
        unitNotice={null}
        onDismissUnitNotice={vi.fn()}
        mainRef={{ current: null }}
      />,
    );
    expect(errorHtml).toContain('Could not search lessons right now.');
    expect(errorHtml).toContain('Try again');
  });
});
