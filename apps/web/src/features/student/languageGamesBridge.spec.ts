import { describe, expect, it } from 'vitest';
import {
  buildLanguageGameCards,
  extractVerifiedGameProgressMessage,
  filterLanguageGames,
  formatBestBadge,
  formatGameLanguageLabel,
  formatSessionFeedback,
  isSafeGameRuntimePath,
  scopeCatalogueToLanguage,
} from './languageGamesBridge';
import {
  deriveGameScoreDisplayKind as scoreDisplayKindFromGame,
  scoreDisplayKindFromEnvelope,
  type LanguageGameListResponse,
  type LanguageGameSummaryView,
} from '@lab/shared';

describe('languageGamesBridge', () => {
  const expectedIframeWindow = { tag: 'iframe-window' } as unknown as Window;
  const otherWindow = { tag: 'other-window' } as unknown as Window;

  const validEvent = {
    origin: 'null',
    source: expectedIframeWindow,
    data: {
      source: 'lab-language-game',
      type: 'session-complete',
      payload: {
        submissionId: 'bridge-sub-1',
        score: 120,
        totalQuestions: 10,
        correctAnswers: 9,
        wrongAnswers: 1,
        maxStreak: 5,
        durationSec: 42,
        difficulty: 'medium',
        mode: 'timed',
      },
    },
  } as unknown as MessageEvent;

  it('accepts strictly verified progress messages from the active sandboxed iframe', () => {
    const parsed = extractVerifiedGameProgressMessage(validEvent, expectedIframeWindow);
    expect(parsed).toEqual({
      submissionId: 'bridge-sub-1',
      score: 120,
      totalQuestions: 10,
      correctAnswers: 9,
      wrongAnswers: 1,
      maxStreak: 5,
      durationSec: 42,
      difficulty: 'medium',
      mode: 'timed',
    });
  });

  it('rejects messages with mismatched window source or non-opaque origin', () => {
    expect(
      extractVerifiedGameProgressMessage(
        { ...validEvent, source: otherWindow } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();

    expect(
      extractVerifiedGameProgressMessage(
        { ...validEvent, source: null } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();

    expect(
      extractVerifiedGameProgressMessage(validEvent, null),
    ).toBeNull();

    expect(
      extractVerifiedGameProgressMessage(
        { ...validEvent, origin: 'http://localhost:5173' } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();

    expect(
      extractVerifiedGameProgressMessage(
        { ...validEvent, origin: 'https://evil.example' } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();
  });

  it('rejects invalid envelopes, negative values, and oversized metadata payloads', () => {
    expect(
      extractVerifiedGameProgressMessage(
        {
          ...validEvent,
          data: { source: 'other-app', type: 'session-complete', payload: { score: 10 } },
        } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();

    expect(
      extractVerifiedGameProgressMessage(
        {
          ...validEvent,
          data: {
            source: 'lab-language-game',
            type: 'session-complete',
            payload: {
              submissionId: 'sub-1',
              score: -5,
            },
          },
        } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();

    // Missing, empty, invalid-charset, or oversized submissionIds must be rejected
    for (const badId of [undefined, '', '   ', 'bad/slash', 'x'.repeat(129)]) {
      expect(
        extractVerifiedGameProgressMessage(
          {
            ...validEvent,
            data: {
              source: 'lab-language-game',
              type: 'session-complete',
              payload: {
                ...(badId !== undefined ? { submissionId: badId } : {}),
                score: 50,
              },
            },
          } as MessageEvent,
          expectedIframeWindow,
        ),
      ).toBeNull();
    }

    expect(
      extractVerifiedGameProgressMessage(
        {
          ...validEvent,
          data: {
            source: 'lab-language-game',
            type: 'session-complete',
            payload: {
              submissionId: 'sub-1',
              score: 50,
              metadata: { blob: 'x'.repeat(9000) },
            },
          },
        } as MessageEvent,
        expectedIframeWindow,
      ),
    ).toBeNull();
  });

  it('validates runtime launchUrl paths and formats language codes', () => {
    expect(
      isSafeGameRuntimePath('/api/language-games/runtime/tok123/site/games/artikel-drop.html'),
    ).toBe(true);
    expect(isSafeGameRuntimePath('/api/language-games/runtime/tok/../secret')).toBe(false);
    expect(isSafeGameRuntimePath('https://evil.example/game.html')).toBe(false);
    expect(isSafeGameRuntimePath('/api/users/me')).toBe(false);

    expect(formatGameLanguageLabel('de')).toBe('German');
    expect(formatGameLanguageLabel('es')).toBe('Spanish');
    expect(formatGameLanguageLabel('pt')).toBe('Portuguese');
    expect(formatGameLanguageLabel('sw')).toBe('SW');
  });

  it('groups published games dynamically by normalized language across multiple packages and excludes drafts', () => {
    const makeGame = (overrides: Partial<LanguageGameSummaryView>): LanguageGameSummaryView => ({
      id: 'g-1',
      packageId: 'p-1',
      packageKey: 'pkg-1',
      slug: 'game-1',
      gameType: 'quiz',
      title: 'Game 1',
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
      ...overrides,
    });

    const cards = buildLanguageGameCards([
      makeGame({ id: 'de-1', languageCode: 'de', packageId: 'p-de', packageKey: 'german-suite' }),
      makeGame({ id: 'es-1', languageCode: 'es', packageId: 'p-es-1', packageKey: 'spanish-suite-1' }),
      makeGame({ id: 'es-2', languageCode: 'SPA', packageId: 'p-es-2', packageKey: 'spanish-suite-2' }),
      makeGame({ id: 'es-draft', languageCode: 'es', status: 'DRAFT' }),
      makeGame({ id: 'it-1', languageCode: 'it', packageId: 'p-it', packageKey: 'italian-suite' }),
    ]);

    const byCode = new Map(cards.map((c) => [c.code, c]));
    expect(byCode.get('de')?.gameCount).toBe(1);
    expect(byCode.get('es')?.gameCount).toBe(2);
    expect(byCode.get('it')).toEqual({ code: 'it', name: 'Italian', gameCount: 1 });
    expect(byCode.get('fr')?.gameCount).toBe(0);
    expect(byCode.get('en')?.gameCount).toBe(0);
    expect(byCode.get('ar')?.gameCount).toBe(0);
    expect(byCode.get('zh')?.gameCount).toBe(0);
    expect(byCode.get('ja')?.gameCount).toBe(0);
  });

  it('scopes categories, counts, and search strictly to the selected language without duplicating multi-category games', () => {
    const catNouns = { id: 'c-nouns', key: 'nouns', name: 'Nouns', description: null, sortOrder: 1 };
    const catVerbs = { id: 'c-verbs', key: 'verbs', name: 'Verbs', description: null, sortOrder: 2 };
    const catTravel = { id: 'c-travel', key: 'travel', name: 'Travel', description: null, sortOrder: 3 };

    const payload: LanguageGameListResponse = {
      available: true,
      unavailableReason: null,
      studentSignedIn: true,
      categories: [
        { ...catNouns, gameCount: 1 },
        { ...catVerbs, gameCount: 2 },
        { ...catTravel, gameCount: 1 },
      ],
      games: [
        {
          id: 'de-1',
          packageId: 'p-de',
          packageKey: 'german-suite',
          slug: 'artikel-drop',
          gameType: 'quiz',
          title: 'Artikel Drop',
          description: 'German noun articles',
          languageCode: 'de',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [catNouns, catVerbs],
          progress: null,
          publishedAt: null,
        },
        {
          id: 'es-1',
          packageId: 'p-es-1',
          packageKey: 'spanish-suite-1',
          slug: 'verbo-sprint',
          gameType: 'quiz',
          title: 'Verbo Sprint',
          description: 'Spanish verbs in motion',
          languageCode: 'es',
          cefrLevel: 'A1',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 1,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [catVerbs, catTravel],
          progress: null,
          publishedAt: null,
        },
        {
          id: 'es-2',
          packageId: 'p-es-2',
          packageKey: 'spanish-suite-2',
          slug: 'cafe-madrid',
          gameType: 'roleplay',
          title: 'Café Madrid',
          description: 'Order tapas in Spanish',
          languageCode: 'es',
          cefrLevel: 'A2',
          mobileFriendly: true,
          status: 'PUBLISHED',
          sortOrder: 2,
          hasThumbnail: false,
          thumbnailUrl: null,
          categories: [catTravel],
          progress: null,
          publishedAt: null,
        },
      ],
    };

    const spanish = scopeCatalogueToLanguage(payload, 'es');
    expect(spanish.games.map((g) => g.id)).toEqual(['es-1', 'es-2']);
    expect(spanish.categories.map((c) => `${c.key}:${c.gameCount}`)).toEqual([
      'verbs:1',
      'travel:2',
    ]);
    expect(filterLanguageGames(spanish.games, '', 'all')).toHaveLength(2);
    expect(filterLanguageGames(spanish.games, 'Artikel', 'all')).toHaveLength(0);
    expect(filterLanguageGames(spanish.games, 'Madrid', 'travel').map((g) => g.id)).toEqual(['es-2']);

    const german = scopeCatalogueToLanguage(payload, 'de');
    expect(german.games.map((g) => g.id)).toEqual(['de-1']);
    expect(german.categories.map((c) => `${c.key}:${c.gameCount}`)).toEqual([
      'nouns:1',
      'verbs:1',
    ]);
  });
});

describe('score display kinds', () => {
  it('classifies a reported session by its scoreKind', () => {
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'completion-only' })).toBe('completion');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'accuracy-percent' })).toBe('accuracy');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'pair-accuracy-percent' })).toBe('accuracy');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'on-screen-score' })).toBe('points');
    expect(scoreDisplayKindFromEnvelope({ scoreKind: 'correct-answers' })).toBe('points');
    expect(scoreDisplayKindFromEnvelope(undefined)).toBe('points');
    expect(scoreDisplayKindFromEnvelope(null)).toBe('points');
  });

  it('classifies a game by its progress adapter configuration; games without one stay points', () => {
    expect(scoreDisplayKindFromGame(null)).toBe('points');
    expect(scoreDisplayKindFromGame({})).toBe('points');
    expect(scoreDisplayKindFromGame({ progress: { supported: true, adapter: 'whichone-save-score' } })).toBe('points');
    expect(scoreDisplayKindFromGame({ progress: { supported: true, adapter: 'match-save-score' } })).toBe('accuracy');
    expect(
      scoreDisplayKindFromGame({
        progress: { supported: true, adapter: 'arcade-game-over', signal: { scoreSelector: '#score' } },
      }),
    ).toBe('points');
    expect(
      scoreDisplayKindFromGame({
        progress: { supported: true, adapter: 'arcade-game-over', signal: { scoreSelector: '#a', scoreKind: 'accuracy-percent' } },
      }),
    ).toBe('accuracy');
    expect(
      scoreDisplayKindFromGame({
        progress: { supported: true, adapter: 'arcade-game-over', signal: { completeModalIds: ['m'] } },
      }),
    ).toBe('completion');
  });

  it('never presents completion or accuracy as points', () => {
    expect(formatSessionFeedback('points', { saved: true, lastScore: 90, bestScore: 100 })).toBe('Saved · Score 90 (Best 100)');
    expect(formatSessionFeedback('points', { saved: false, lastScore: 90 })).toBe('Score 90 (Sign in to save)');
    expect(formatSessionFeedback('accuracy', { saved: true, lastScore: 75, bestScore: 100 })).toBe('Saved · Accuracy 75% (Best 100%)');
    expect(formatSessionFeedback('completion', { saved: true, lastScore: 0, durationSec: 83 })).toBe('Saved · Completed in 1:23');
    expect(formatSessionFeedback('completion', { saved: true, lastScore: 0 })).toBe('Saved · Completed');
    expect(formatSessionFeedback('completion', { saved: false, lastScore: 0, durationSec: 5 })).toBe('Completed in 0:05 (Sign in to save)');
    expect(formatBestBadge('points', 100)).toBe('Best 100');
    expect(formatBestBadge('accuracy', 80)).toBe('Best 80%');
    expect(formatBestBadge('completion', 0)).toBe('Completed');
  });
});
