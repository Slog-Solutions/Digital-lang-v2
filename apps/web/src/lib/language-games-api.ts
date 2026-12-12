import type {
  LanguageGameDetailView,
  LanguageGameLaunchResponse,
  LanguageGameListResponse,
  LanguageGameProgressResponse,
  LanguageGamesQuery,
  RecordLanguageGameProgressDto,
} from '@lab/shared';
import { ApiError } from './api-client';
import { getRuntimeConfig } from './runtime-config';
import { useAuthStore } from '../stores/auth-store';
import { useStudentSession } from '../stores/student-session-store';

/**
 * Resolve the caller token for Language Games endpoints.
 * A seated student's progress belongs to their current session, including
 * when a dashboard account is also signed in on this workstation.
 */
export function resolveLanguageGamesToken(stationToken?: string | null): string | null {
  const studentToken = useStudentSession.getState().token;
  if (studentToken) return studentToken;
  return useAuthStore.getState().accessToken ?? stationToken ?? null;
}

/** Build an absolute or origin-relative URL targeting the configured backend server. */
export function resolveServerUrl(relativePath: string): string {
  const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
  if (!/^\/api\/language-games(?:[/?]|$)/.test(cleanPath)) {
    throw new Error('Unexpected Language Games API path');
  }
  const serverUrl = typeof window !== 'undefined' ? getRuntimeConfig().serverUrl : '';
  const base = (serverUrl || '').replace(/\/+$/, '');
  return `${base}${cleanPath}`;
}

async function gamesFetch<T>(
  path: string,
  stationToken: string | null | undefined,
  init?: RequestInit,
): Promise<T> {
  const token = resolveLanguageGamesToken(stationToken);
  const res = await fetch(resolveServerUrl(`/api${path}`), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    throw new ApiError(
      res.status,
      typeof body.message === 'string' ? body.message : res.statusText,
      typeof body.code === 'string' ? body.code : undefined,
      body,
    );
  }

  return res.json() as Promise<T>;
}

export const languageGamesApi = {
  listGames: (stationToken: string | null | undefined, query?: LanguageGamesQuery) => {
    const params = new URLSearchParams();
    if (query?.language) params.set('language', query.language);
    if (query?.category) params.set('category', query.category);
    if (query?.level) params.set('level', query.level);
    if (query?.q?.trim()) params.set('q', query.q.trim());
    if (query?.includeDrafts !== undefined) params.set('includeDrafts', String(query.includeDrafts));
    const qs = params.toString();
    return gamesFetch<LanguageGameListResponse>(
      `/language-games${qs ? `?${qs}` : ''}`,
      stationToken,
    );
  },

  getGame: (stationToken: string | null | undefined, idOrSlug: string) =>
    gamesFetch<LanguageGameDetailView>(
      `/language-games/${encodeURIComponent(idOrSlug)}`,
      stationToken,
    ),

  launchGame: (stationToken: string | null | undefined, idOrSlug: string) =>
    gamesFetch<LanguageGameLaunchResponse>(
      `/language-games/${encodeURIComponent(idOrSlug)}/launch`,
      stationToken,
      { method: 'POST' },
    ),

  recordProgress: (
    stationToken: string | null | undefined,
    idOrSlug: string,
    dto: RecordLanguageGameProgressDto,
  ) =>
    gamesFetch<LanguageGameProgressResponse>(
      `/language-games/${encodeURIComponent(idOrSlug)}/progress`,
      stationToken,
      {
        method: 'POST',
        body: JSON.stringify(dto),
      },
    ),

  fetchThumbnailBlobUrl: async (
    stationToken: string | null | undefined,
    thumbnailUrl: string,
    signal?: AbortSignal,
  ): Promise<string> => {
    const token = resolveLanguageGamesToken(stationToken);
    const res = await fetch(resolveServerUrl(thumbnailUrl), {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      signal,
    });
    if (!res.ok) {
      throw new Error(`Thumbnail request failed (${res.status})`);
    }
    return URL.createObjectURL(await res.blob());
  },
};
