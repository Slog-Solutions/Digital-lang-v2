import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LanguageGameListResponse } from '@lab/shared';

vi.hoisted(() => {
  const makeStorage = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
      setItem: (k: string, v: string) => map.set(k, String(v)),
      removeItem: (k: string) => map.delete(k),
      clear: () => map.clear(),
    };
  };
  Object.defineProperty(globalThis, 'localStorage', { value: makeStorage(), configurable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: makeStorage(), configurable: true });
});

import { queryKeys } from '../../lib/query-keys';
import { LanguageGamesPanel } from './LanguageGamesPanel';
import { BrowseLanguagesView } from './dashboard/BrowseLanguagesView';
import { StudentHome } from './StudentHome';
import { setEnglishLabContent } from './content/english-lab-content';

function renderWithQueryClient(
  node: ReactElement,
  client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  }),
) {
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>{node}</QueryClientProvider>,
  );
}

afterEach(() => {
  setEnglishLabContent({ spaces: [] });
});

describe('LanguageGamesPanel & navigation UI', () => {
  it('renders loading skeleton state cleanly while catalogue query is pending', () => {
    const html = renderWithQueryClient(
      <LanguageGamesPanel studentId={null} stationToken="sta-1" onBack={vi.fn()} />,
    );
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-label="Loading Language Games"');
    expect(html).toContain('Language Games');
  });

  it('renders error state with Retry button when catalogue request fails', async () => {
    const client = new QueryClient({
      defaultOptions: {
        queries: { retry: false, retryOnMount: false, staleTime: Infinity, enabled: false },
      },
    });
    await client
      .fetchQuery({
        queryKey: queryKeys.languageGames('catalogue', null),
        queryFn: () => Promise.reject(new Error('Connection refused')),
      })
      .catch(() => undefined);

    const html = renderWithQueryClient(
      <LanguageGamesPanel studentId={null} stationToken="sta-1" onBack={vi.fn()} />,
      client,
    );
    expect(html).toContain('Could not load Language Games');
    expect(html).toContain('Connection refused');
    expect(html).toContain('Retry');
  });

  it('renders unavailable storage notice and empty state honestly when private storage is missing', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const payload: LanguageGameListResponse = {
      available: false,
      unavailableReason: 'Language games storage directory is currently unavailable.',
      studentSignedIn: false,
      categories: [],
      games: [],
    };
    client.setQueryData(queryKeys.languageGames('catalogue', null), payload);

    const html = renderWithQueryClient(
      <LanguageGamesPanel studentId={null} stationToken="sta-1" onBack={vi.fn()} />,
      client,
    );
    expect(html).toContain('Language Games storage is unavailable');
    expect(html).toContain('Language games storage directory is currently unavailable.');
    expect(html).toContain('No published Language Games available yet');
    expect(html).toContain('Sign in with your student account to save scores');
  });

  it('renders language-selection landing page with dynamic per-language counts and Coming Soon empty languages', () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const payload: LanguageGameListResponse = {
      available: true,
      unavailableReason: null,
      studentSignedIn: true,
      categories: [
        { id: 'c1', key: 'nouns', name: 'Nouns', description: null, sortOrder: 1, gameCount: 1 },
        { id: 'c2', key: 'verbs', name: 'Verbs', description: null, sortOrder: 2, gameCount: 2 },
        { id: 'c3', key: 'travel', name: 'Travel', description: null, sortOrder: 3, gameCount: 2 },
      ],
      games: [
        {
          id: 'g-de-1',
          packageId: 'p-de',
          packageKey: 'german-suite',
          slug: 'artikel-drop',
          gameType: 'artikel-drop',
          title: 'Artikel Drop',
          description: 'Practise der, die, and das nouns quickly.',
          languageCode: 'de',
          cefrLevel: 'A1-B1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: true,
          thumbnailUrl: '/api/language-games/g-de-1/thumbnail',
          categories: [{ id: 'c1', key: 'nouns', name: 'Nouns', description: null, sortOrder: 1 }],
          progress: {
            gameId: 'g-de-1',
            sessionsCount: 3,
            bestScore: 180,
            lastScore: 140,
            totalQuestions: 30,
            correctAnswers: 27,
            wrongAnswers: 3,
            maxStreak: 7,
            totalDurationSec: 120,
            lastDifficulty: 'medium',
            lastMode: 'classic',
            lastPlayedAt: '2026-12-07T06:00:00.000Z',
          },
          publishedAt: '2026-12-07T05:00:00.000Z',
        },
        {
          id: 'g-es-1',
          packageId: 'p-es-1',
          packageKey: 'spanish-pkg-1',
          slug: 'verbo-sprint',
          gameType: 'verb-sprint',
          title: 'Verbo Sprint',
          description: 'Master Spanish verb conjugation.',
          languageCode: 'es',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [
            { id: 'c2', key: 'verbs', name: 'Verbs', description: null, sortOrder: 2 },
            { id: 'c3', key: 'travel', name: 'Travel', description: null, sortOrder: 3 },
          ],
          progress: null,
          publishedAt: '2026-12-10T05:00:00.000Z',
        },
        {
          id: 'g-es-2',
          packageId: 'p-es-2',
          packageKey: 'spanish-pkg-2',
          slug: 'cafe-madrid',
          gameType: 'roleplay',
          title: 'Café Madrid',
          description: 'Practise Spanish ordering phrases.',
          languageCode: 'es',
          cefrLevel: 'A2',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 2,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [{ id: 'c3', key: 'travel', name: 'Travel', description: null, sortOrder: 3 }],
          progress: null,
          publishedAt: '2026-12-10T05:00:00.000Z',
        },
        {
          id: 'g-es-draft',
          packageId: 'p-es-2',
          packageKey: 'spanish-pkg-2',
          slug: 'hidden-spanish-draft',
          gameType: 'quiz',
          title: 'Hidden Draft',
          description: 'Should not appear',
          languageCode: 'es',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'DRAFT',
          sortOrder: 3,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [],
          progress: null,
          publishedAt: null,
        },
      ],
    };
    client.setQueryData(queryKeys.languageGames('catalogue', 'student-a'), payload);

    const landingHtml = renderWithQueryClient(
      <LanguageGamesPanel studentId="student-a" stationToken="sta-1" onBack={vi.fn()} />,
      client,
    );
    expect(landingHtml).toContain('Language Games');
    expect(landingHtml).toContain('Choose a language to explore interactive learning games.');
    expect(landingHtml).toContain('German — 1 game');
    expect(landingHtml).toContain('Spanish — 2 games');
    expect(landingHtml).toContain('English — Coming Soon');
    expect(landingHtml).toContain('French — Coming Soon');
    expect(landingHtml).toContain('Arabic — Coming Soon');
    expect(landingHtml).toContain('Chinese — Coming Soon');
    expect(landingHtml).toContain('Japanese — Coming Soon');
    expect(landingHtml).not.toContain('Artikel Drop');
    expect(landingHtml).not.toContain('Verbo Sprint');
    expect(landingHtml).not.toContain('Hidden Draft');
    expect(landingHtml).not.toMatch(/\b(?:src|href)=["']https?:\/\//i);

    // Selecting German scopes categories, counts, and progress strictly to German
    const germanHtml = renderWithQueryClient(
      <LanguageGamesPanel
        studentId="student-a"
        stationToken="sta-1"
        onBack={vi.fn()}
        initialLanguage="de"
      />,
      client,
    );
    expect(germanHtml).toContain('German Games');
    expect(germanHtml).toContain('Back to Languages');
    expect(germanHtml).toContain('All (1)');
    expect(germanHtml).toContain('Nouns (1)');
    expect(germanHtml).not.toContain('Travel');
    expect(germanHtml).toContain('Artikel Drop');
    expect(germanHtml).not.toContain('Verbo Sprint');
    expect(germanHtml).not.toContain('Café Madrid');
    expect(germanHtml).toContain('Best 180');
    expect(germanHtml).toContain('Streak 7');
    expect(germanHtml).toContain('3 plays');

    // Student B must not see Student A's cached progress on either landing or language view
    const studentBGermanHtml = renderWithQueryClient(
      <LanguageGamesPanel
        studentId="student-b"
        stationToken="sta-1"
        onBack={vi.fn()}
        initialLanguage="de"
      />,
      client,
    );
    expect(studentBGermanHtml).not.toContain('Best 180');
    expect(studentBGermanHtml).toContain('Loading Language Games');

    // Selecting Spanish groups games across spanish-pkg-1 and spanish-pkg-2, excludes German and drafts
    const spanishHtml = renderWithQueryClient(
      <LanguageGamesPanel
        studentId="student-a"
        stationToken="sta-1"
        onBack={vi.fn()}
        initialLanguage="es"
      />,
      client,
    );
    expect(spanishHtml).toContain('Spanish Games');
    expect(spanishHtml).toContain('All (2)');
    expect(spanishHtml).toContain('Verbs (1)');
    expect(spanishHtml).toContain('Travel (2)');
    expect(spanishHtml).not.toContain('Nouns');
    expect(spanishHtml).toContain('Verbo Sprint');
    expect(spanishHtml).toContain('Café Madrid');
    expect(spanishHtml).not.toContain('Artikel Drop');
    expect(spanishHtml).not.toContain('Hidden Draft');

    // Selecting a language without published games shows an honest empty state and no Play Game buttons
    const frenchHtml = renderWithQueryClient(
      <LanguageGamesPanel
        studentId="student-a"
        stationToken="sta-1"
        onBack={vi.fn()}
        initialLanguage="fr"
      />,
      client,
    );
    expect(frenchHtml).toContain('French Games');
    expect(frenchHtml).toContain('No published French Games available yet');
    expect(frenchHtml).toContain('Back to Languages');
    expect(frenchHtml).not.toContain('Play Game');
  });

  it('removes outdated 49 Game Languages wording from BrowseLanguagesView and StudentHome', () => {
    setEnglishLabContent({
      spaces: [
        {
          id: 'space-a1',
          slug: 'a1',
          sidebarLabel: 'A1',
          displayName: 'A1 Foundation',
          cefrBadge: 'A1',
          subtitle: 'Starter Course',
          description: 'Core beginner units',
          pickup: { unit: 'Unit 1', lesson: 'Greetings', progressPercent: 0 },
          units: [],
          sections: [],
        } as never,
      ],
    });

    const browseClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const browseHtml = renderWithQueryClient(
      <BrowseLanguagesView
        onBack={vi.fn()}
        onNavigate={vi.fn()}
        onOpenSpeakingLanguage={vi.fn()}
      />,
      browseClient,
    );
    expect(browseHtml).toContain('Language Games');
    expect(browseHtml).toContain('Play Games');
    expect(browseHtml).not.toContain('49 Game Languages');
    expect(browseHtml).not.toContain('49 language game sets');

    // When backend catalogue reports both German and Spanish games, BrowseLanguagesView
    // renders Play Games dynamically for both languages (and not French with 0 games).
    browseClient.setQueryData(queryKeys.languageGames('catalogue', 'student-a'), {
      available: true,
      unavailableReason: null,
      studentSignedIn: true,
      categories: [],
      games: [
        {
          id: 'g-de',
          packageId: 'p-de',
          packageKey: 'german-suite',
          slug: 'artikel-drop',
          gameType: 'artikel-drop',
          title: 'Artikel Drop',
          description: null,
          languageCode: 'de',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [],
          progress: null,
          publishedAt: null,
        },
        {
          id: 'g-es',
          packageId: 'p-es',
          packageKey: 'spanish-suite',
          slug: 'verbo-sprint',
          gameType: 'quiz',
          title: 'Verbo Sprint',
          description: null,
          languageCode: 'es',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [],
          progress: null,
          publishedAt: null,
        },
      ],
    } satisfies LanguageGameListResponse);
    const dynamicBrowseHtml = renderWithQueryClient(
      <BrowseLanguagesView
        onBack={vi.fn()}
        onNavigate={vi.fn()}
        onOpenSpeakingLanguage={vi.fn()}
        onOpenGamesLanguage={vi.fn()}
        studentId="student-a"
      />,
      browseClient,
    );
    expect(dynamicBrowseHtml.match(/Play Games/g)).toHaveLength(2);

    const homeClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: Infinity } },
    });
    const fakeControl = { getToken: () => 'sta-1' } as never;
    const homeHtml = renderWithQueryClient(
      <StudentHome
        control={fakeControl}
        student={{ id: 's1', serviceNumber: 'S001', fullName: 'Student One' }}
        liveClass={null}
        active={false}
        onNavigate={vi.fn()}
        onOpenSpeakingLanguage={vi.fn()}
      />,
      homeClient,
    );
    expect(homeHtml).toContain('Play Games');
    expect(homeHtml).toContain('play interactive Language Games');
    expect(homeHtml).not.toContain('49 Game Languages');
  });

  it('renders isolated sandboxed viewer iframe with scoped runtime launchUrl and no LingoHut', () => {
    const game = {
      id: 'g1',
      packageId: 'p1',
      packageKey: 'synth-suite',
      slug: 'artikel-drop',
      gameType: 'artikel-drop',
      title: 'Artikel Drop',
      description: 'Practise der/die/das',
      languageCode: 'de',
      cefrLevel: 'A1-B1',
      mobileFriendly: true,
      status: 'PUBLISHED' as const,
      sortOrder: 1,
      hasThumbnail: true,
      thumbnailUrl: '/api/language-games/g1/thumbnail',
      categories: [],
      progress: null,
      publishedAt: null,
    };

    Object.defineProperty(globalThis, 'window', {
      value: {
        __LAB__: { platform: 'web', serverUrl: 'http://192.168.1.100:3000' },
        location: { origin: 'http://localhost:5173' },
      },
      configurable: true,
    });

    const html = renderWithQueryClient(
      <LanguageGamesPanel
        studentId={null}
        stationToken="sta-1"
        onBack={vi.fn()}
        initialLaunch={{
          game,
          launch: {
            gameId: 'g1',
            slug: 'artikel-drop',
            title: 'Artikel Drop',
            launchUrl: '/api/language-games/runtime/tok-abc/site/games/artikel-drop.html',
            expiresAt: '2026-12-07T10:00:00.000Z',
            runtimeMode: 'nextjs-bundle',
          },
        }}
      />,
    );

    expect(html).toContain('<iframe');
    expect(html).toContain(
      'http://192.168.1.100:3000/api/language-games/runtime/tok-abc/site/games/artikel-drop.html',
    );
    expect(html).toContain('sandbox="allow-scripts"');
    expect(html).not.toContain('allow-same-origin');
    expect(html.toLowerCase()).toContain('referrerpolicy="no-referrer"');
    expect(html).toContain('Back to Games');
    expect(html).not.toContain('LingoHut');
  });
});
