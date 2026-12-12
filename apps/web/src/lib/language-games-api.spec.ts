import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const storageState = vi.hoisted(() => {
  const makeStorage = () => {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
      setItem: (k: string, v: string) => {
        map.set(k, String(v));
      },
      removeItem: (k: string) => {
        map.delete(k);
      },
      clear: () => map.clear(),
    };
  };
  const localStorage = makeStorage();
  const sessionStorage = makeStorage();
  Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
  Object.defineProperty(globalThis, 'sessionStorage', { value: sessionStorage, configurable: true });
  return { localStorage, sessionStorage };
});

import {
  languageGamesApi,
  resolveLanguageGamesToken,
  resolveServerUrl,
} from './language-games-api';
import { useAuthStore } from '../stores/auth-store';
import { useStudentSession } from '../stores/student-session-store';

describe('language-games-api', () => {
  beforeEach(() => {
    storageState.localStorage.clear();
    storageState.sessionStorage.clear();
    useAuthStore.setState({ accessToken: null, user: null });
    useStudentSession.setState({ token: null, student: null });
    Object.defineProperty(globalThis, 'window', {
      value: {
        __LAB__: { platform: 'web', serverUrl: 'http://192.168.1.100:3000/' },
        location: { origin: 'http://localhost:5173' },
      },
      configurable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('resolves tokens with human/student JWT priority and falls back cleanly to stationToken', () => {
    expect(resolveLanguageGamesToken('station-tok')).toBe('station-tok');

    useStudentSession.setState({
      token: 'student-tok',
      student: { id: 's1', serviceNumber: 'S001', fullName: 'Student One' },
    });
    expect(resolveLanguageGamesToken('station-tok')).toBe('student-tok');

    useAuthStore.setState({
      accessToken: 'auth-tok',
      user: { id: 't1', role: 'TEACHER', fullName: 'Teacher One' },
    });
    expect(resolveLanguageGamesToken('station-tok')).toBe('student-tok');
    useStudentSession.getState().clear();
    expect(resolveLanguageGamesToken('station-tok')).toBe('auth-tok');
  });

  it('builds safe server URLs without leaking external origins', () => {
    expect(resolveServerUrl('/api/language-games')).toBe('http://192.168.1.100:3000/api/language-games');
    expect(() => resolveServerUrl('https://evil.example/api/foo')).toThrow();
    window.__LAB__ = { platform: 'web', serverUrl: '' };
    expect(() => resolveServerUrl('//fixture.invalid/thumbnail')).toThrow();
    expect(resolveServerUrl('/api/language-games')).toBe('/api/language-games');
  });

  it('sends authenticated list, launch (POST), progress (POST), and thumbnail requests', async () => {
    useStudentSession.setState({
      token: 'student-jwt',
      student: { id: 's1', serviceNumber: 'S001', fullName: 'Student One' },
    });

    const fetchMock = vi.fn().mockImplementation(async (url: string, init?: RequestInit) => {
      if (url.endsWith('/api/language-games/game-1/thumbnail')) {
        return {
          ok: true,
          status: 200,
          blob: async () => new Blob(['png-bytes'], { type: 'image/png' }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ ok: true, method: init?.method ?? 'GET' }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-thumb');

    await languageGamesApi.listGames('station-tok', { category: 'nouns', q: 'artikel' });
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://192.168.1.100:3000/api/language-games?category=nouns&q=artikel',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer student-jwt' }),
      }),
    );

    await languageGamesApi.launchGame('station-tok', 'game-1');
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://192.168.1.100:3000/api/language-games/game-1/launch',
      expect.objectContaining({ method: 'POST' }),
    );

    await languageGamesApi.recordProgress('station-tok', 'game-1', {
      submissionId: 'api-sub-1',
      score: 95,
      totalQuestions: 10,
      correctAnswers: 9,
      wrongAnswers: 1,
      maxStreak: 5,
      durationSec: 30,
    });
    expect(fetchMock).toHaveBeenLastCalledWith(
      'http://192.168.1.100:3000/api/language-games/game-1/progress',
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"score":95'),
      }),
    );

    const blobUrl = await languageGamesApi.fetchThumbnailBlobUrl(
      'station-tok',
      '/api/language-games/game-1/thumbnail',
    );
    expect(blobUrl).toBe('blob:mock-thumb');
  });
});
