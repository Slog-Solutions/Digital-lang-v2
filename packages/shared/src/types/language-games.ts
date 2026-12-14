export type LanguageGameStatusName = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type LanguageGameAssetKindName =
  | 'HTML'
  | 'JS'
  | 'CSS'
  | 'FONT'
  | 'IMAGE'
  | 'DATA'
  | 'RSC'
  | 'OTHER';

export interface LanguageGameCategoryView {
  id: string;
  key: string;
  name: string;
  description: string | null;
  sortOrder: number;
  gameCount?: number;
}

export interface LanguageGameProgressView {
  gameId: string;
  sessionsCount: number;
  bestScore: number;
  lastScore: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  maxStreak: number;
  totalDurationSec: number;
  lastDifficulty: string | null;
  lastMode: string | null;
  lastPlayedAt: string | null;
}

import type { ScoreDisplayKind } from '../language-games-scoring.js';

export interface LanguageGameSummaryView {
  id: string;
  packageId: string;
  packageKey: string;
  slug: string;
  gameType: string;
  title: string;
  description: string | null;
  languageCode: string;
  cefrLevel: string | null;
  mobileFriendly: boolean;
  status: LanguageGameStatusName;
  sortOrder: number;
  hasThumbnail: boolean;
  thumbnailUrl: string | null;
  categories: LanguageGameCategoryView[];
  progress: LanguageGameProgressView | null;
  /** What the stored score means (points, accuracy percent, or completion only). Absent on older servers = points. */
  scoreKind?: ScoreDisplayKind;
  publishedAt: string | null;
}

export interface LanguageGameDetailView extends LanguageGameSummaryView {
  entryHtmlPath: string;
  thumbnailAssetPath: string | null;
  externalDependencies: string[];
  assetCount: number;
  metadata: Record<string, unknown> | null;
  packageTitle: string;
  packageAvailable: boolean;
}

export interface LanguageGameListResponse {
  available: boolean;
  unavailableReason: string | null;
  studentSignedIn: boolean;
  categories: LanguageGameCategoryView[];
  games: LanguageGameSummaryView[];
}

export interface LanguageGameLaunchResponse {
  gameId: string;
  slug: string;
  title: string;
  launchUrl: string;
  expiresAt: string;
  runtimeMode: 'nextjs-bundle' | 'static-html';
}

export interface LanguageGameProgressResponse {
  saved: boolean;
  deduplicated?: boolean;
  studentSignedIn: boolean;
  progress: LanguageGameProgressView | null;
}
