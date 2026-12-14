import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Gamepad2,
  Play,
  RefreshCw,
  Search,
  Trophy,
} from 'lucide-react';
import {
  normalizeLanguageGameCode,
  scoreDisplayKindFromEnvelope,
  type LanguageGameLaunchResponse,
  type LanguageGameListResponse,
  type LanguageGameSummaryView,
  type ScoreDisplayKind,
} from '@lab/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { languageGamesApi, resolveServerUrl } from '../../lib/language-games-api';
import { queryKeys } from '../../lib/query-keys';
import { LanguageFlag } from './dashboard/LanguageFlag';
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

export interface LanguageGamesPanelProps {
  studentId: string | null;
  stationToken: string | null;
  onBack: () => void;
  /** Controlled selected language code (lowercase ISO-639-1, e.g. 'de' or 'es'), or null for landing page. */
  selectedLanguage?: string | null;
  /** Callback when the user navigates between the language-selection landing page and a language catalogue. */
  onSelectLanguage?: (languageCode: string | null) => void;
  /** Initial language code when used uncontrolled (tests/deep-links). */
  initialLanguage?: string | null;
  /** Notifies parent (StudentConsole) when a game viewer opens or closes for breadcrumb updates. */
  onActiveGameChange?: (game: LanguageGameSummaryView | null) => void;
  /** Incrementing signal from parent to exit the active game viewer back to the language catalogue. */
  exitGameNonce?: number;
  /** Optional initial launched session (used for direct deep-link/tests). */
  initialLaunch?: {
    game: LanguageGameSummaryView;
    launch: LanguageGameLaunchResponse;
  } | null;
}

interface ProgressFeedback {
  gameId: string;
  saved: boolean;
  studentSignedIn: boolean;
  lastScore: number;
  bestScore?: number;
  sessionsCount?: number;
  durationSec?: number;
  scoreKind: ScoreDisplayKind;
}

function GameThumbnail({
  stationToken,
  thumbnailUrl,
  title,
}: {
  stationToken: string | null;
  thumbnailUrl: string | null;
  title: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!thumbnailUrl) {
      setBlobUrl(null);
      setFailed(false);
      return;
    }

    let cancelled = false;
    let allocatedUrl: string | null = null;
    const controller = new AbortController();

    languageGamesApi
      .fetchThumbnailBlobUrl(stationToken, thumbnailUrl, controller.signal)
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }
        allocatedUrl = url;
        setBlobUrl(url);
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) {
          setBlobUrl(null);
          setFailed(true);
        }
      });

    return () => {
      cancelled = true;
      controller.abort();
      if (allocatedUrl) {
        URL.revokeObjectURL(allocatedUrl);
      }
    };
  }, [stationToken, thumbnailUrl]);

  if (!thumbnailUrl || failed || !blobUrl) {
    return (
      <div className="flex h-36 w-full items-center justify-center bg-gradient-to-br from-student-soft to-student-canvas text-student-primary/70">
        <Gamepad2 className="h-10 w-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={blobUrl}
      alt={title}
      onError={() => setFailed(true)}
      className="h-36 w-full object-cover"
    />
  );
}

/**
 * API-driven Language Games landing page, language-scoped catalogue, and
 * sandboxed viewer. All metadata/categories/scores load from PostgreSQL via
 * `/api/language-games`; launched games run inside `<iframe sandbox="allow-scripts">`
 * (opaque origin) with parent-verified postMessage score persistence.
 */
export function LanguageGamesPanel({
  studentId,
  stationToken,
  onBack,
  selectedLanguage: controlledLanguage,
  onSelectLanguage,
  initialLanguage = null,
  onActiveGameChange,
  exitGameNonce = 0,
  initialLaunch = null,
}: LanguageGamesPanelProps) {
  const queryClient = useQueryClient();
  const isControlled = controlledLanguage !== undefined;
  const [internalLanguage, setInternalLanguage] = useState<string | null>(() => {
    if (initialLanguage) return normalizeLanguageGameCode(initialLanguage);
    if (initialLaunch?.game.languageCode) {
      return normalizeLanguageGameCode(initialLaunch.game.languageCode);
    }
    return null;
  });

  const effectiveLanguage = useMemo(() => {
    const raw = isControlled ? controlledLanguage : internalLanguage;
    if (!raw) return null;
    const normalized = normalizeLanguageGameCode(raw);
    return normalized || null;
  }, [isControlled, controlledLanguage, internalLanguage]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeLaunch, setActiveLaunch] = useState<{
    game: LanguageGameSummaryView;
    launch: LanguageGameLaunchResponse;
  } | null>(initialLaunch);
  const [launchingId, setLaunchingId] = useState<string | null>(null);
  const [launchError, setLaunchError] = useState<string | null>(null);
  const [progressFeedback, setProgressFeedback] = useState<ProgressFeedback | null>(null);
  const [progressError, setProgressError] = useState<string | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const savedScrollTopRef = useRef<number>(0);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const processedSubmissionsRef = useRef<Set<string>>(new Set());
  const prevLanguageRef = useRef<string | null>(effectiveLanguage);
  const lastExitNonceRef = useRef<number>(exitGameNonce);

  // Reset search/category/errors whenever the active language changes.
  useEffect(() => {
    if (prevLanguageRef.current !== effectiveLanguage) {
      prevLanguageRef.current = effectiveLanguage;
      setSearch('');
      setSelectedCategory('all');
      setLaunchError(null);
      setProgressError(null);
      setProgressFeedback(null);
      savedScrollTopRef.current = 0;
    }
  }, [effectiveLanguage]);

  // Allow parent breadcrumb/back controls to close the active game viewer.
  useEffect(() => {
    if (exitGameNonce !== lastExitNonceRef.current) {
      lastExitNonceRef.current = exitGameNonce;
      if (activeLaunch) {
        setActiveLaunch(null);
        setProgressError(null);
        onActiveGameChange?.(null);
        void queryClient.invalidateQueries({ queryKey: ['language-games'] });
      }
    }
  }, [exitGameNonce, activeLaunch, onActiveGameChange, queryClient]);

  // Full catalogue query powers the language-selection landing page (dynamic per-language counts).
  const catalogueQuery = useQuery({
    queryKey: queryKeys.languageGames('catalogue', studentId),
    queryFn: () => languageGamesApi.listGames(stationToken),
  });

  // Language-scoped query includes BOTH selected language and authenticated studentId in the query key.
  const languageQuery = useQuery({
    queryKey: queryKeys.languageGames(
      effectiveLanguage ? `language:${effectiveLanguage}` : 'language:none',
      studentId,
    ),
    queryFn: () =>
      languageGamesApi.listGames(stationToken, {
        language: effectiveLanguage ?? undefined,
      }),
    enabled: Boolean(effectiveLanguage),
  });

  const derivedLanguageData = useMemo<LanguageGameListResponse | undefined>(() => {
    if (!effectiveLanguage || !catalogueQuery.data) return undefined;
    return scopeCatalogueToLanguage(catalogueQuery.data, effectiveLanguage);
  }, [effectiveLanguage, catalogueQuery.data]);

  const scopedData = useMemo<LanguageGameListResponse | undefined>(() => {
    if (!effectiveLanguage) return undefined;
    if (languageQuery.data) {
      return scopeCatalogueToLanguage(languageQuery.data, effectiveLanguage);
    }
    return derivedLanguageData;
  }, [effectiveLanguage, languageQuery.data, derivedLanguageData]);

  const languageCards = useMemo(() => {
    return buildLanguageGameCards(catalogueQuery.data?.games ?? []);
  }, [catalogueQuery.data?.games]);

  const filteredGames = useMemo(() => {
    return filterLanguageGames(scopedData?.games ?? [], search, selectedCategory);
  }, [scopedData?.games, search, selectedCategory]);

  // Restore scroll position after exiting the game viewer back to the language catalogue.
  useEffect(() => {
    if (activeLaunch || !effectiveLanguage) return;
    const savedTop = savedScrollTopRef.current;
    if (savedTop <= 0) return;
    if (typeof requestAnimationFrame !== 'function') return;
    const raf = requestAnimationFrame(() => {
      const mainEl = rootRef.current?.closest('main');
      if (mainEl) {
        mainEl.scrollTop = savedTop;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [activeLaunch, effectiveLanguage]);

  // Listen for session completion events ONLY from the active sandboxed game iframe.
  useEffect(() => {
    if (!activeLaunch) return;

    const currentGameId = activeLaunch.game.id;
    const onMessage = (event: MessageEvent) => {
      const dto = extractVerifiedGameProgressMessage(event, iframeRef.current?.contentWindow);
      if (!dto) return;

      const subKey = dto.submissionId ? `${currentGameId}:${dto.submissionId}` : null;
      if (subKey && processedSubmissionsRef.current.has(subKey)) {
        return;
      }
      if (subKey) {
        processedSubmissionsRef.current.add(subKey);
      }

      setProgressError(null);
      void languageGamesApi
        .recordProgress(stationToken, currentGameId, dto)
        .then((res) => {
          setProgressFeedback({
            gameId: currentGameId,
            saved: res.saved,
            studentSignedIn: res.studentSignedIn,
            lastScore: dto.score,
            bestScore: res.progress?.bestScore,
            sessionsCount: res.progress?.sessionsCount,
            durationSec: dto.durationSec,
            scoreKind: scoreDisplayKindFromEnvelope(dto.metadata),
          });
          void queryClient.invalidateQueries({ queryKey: ['language-games'] });
        })
        .catch((err) => {
          if (subKey) {
            processedSubmissionsRef.current.delete(subKey);
          }
          setProgressError(
            err instanceof Error ? err.message : 'Could not save game score right now.',
          );
        });
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [activeLaunch, stationToken, queryClient]);

  function selectLanguage(nextCode: string | null): void {
    const normalized = nextCode ? normalizeLanguageGameCode(nextCode) : null;
    setSearch('');
    setSelectedCategory('all');
    setLaunchError(null);
    setProgressFeedback(null);
    setProgressError(null);
    savedScrollTopRef.current = 0;
    if (!isControlled) {
      setInternalLanguage(normalized);
    }
    onSelectLanguage?.(normalized);
  }

  async function handleLaunch(game: LanguageGameSummaryView): Promise<void> {
    setLaunchError(null);
    setProgressFeedback(null);
    setProgressError(null);
    setLaunchingId(game.id);
    try {
      const mainEl = rootRef.current?.closest('main');
      savedScrollTopRef.current = mainEl ? mainEl.scrollTop : 0;

      const launch = await languageGamesApi.launchGame(stationToken, game.id);
      if (!isSafeGameRuntimePath(launch.launchUrl)) {
        throw new Error('Server returned an unexpected game launch path.');
      }
      setActiveLaunch({ game, launch });
      onActiveGameChange?.(game);
    } catch (err) {
      setLaunchError(
        err instanceof Error ? err.message : 'Could not launch this game right now.',
      );
    } finally {
      setLaunchingId(null);
    }
  }

  function handleExitViewer(): void {
    setActiveLaunch(null);
    setProgressError(null);
    onActiveGameChange?.(null);
    void queryClient.invalidateQueries({ queryKey: ['language-games'] });
  }

  // 1. Active sandboxed game viewer
  if (activeLaunch) {
    const resolvedIframeSrc = resolveServerUrl(activeLaunch.launch.launchUrl);
    const activeLangCode = normalizeLanguageGameCode(
      activeLaunch.game.languageCode || effectiveLanguage || '',
    );
    return (
      <div
        ref={rootRef}
        data-section="language-games"
        className="flex min-h-[calc(100vh-8.5rem)] w-full max-w-[1440px] flex-1 flex-col overflow-hidden rounded-card border border-student-border bg-student-card shadow-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-student-sidebar-border bg-student-sidebar px-4 py-2.5 text-student-sidebar-ink">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExitViewer}
              className="border-white/15 bg-white/[0.06] text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Games
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="text-student-soft hover:bg-student-sidebar-hover hover:text-white"
            >
              Home
            </Button>
            {activeLangCode && (
              <LanguageFlag
                code={activeLangCode}
                label={formatGameLanguageLabel(activeLangCode)}
                className="h-6 w-6 border-white/20"
              />
            )}
            <span className="truncate text-sm font-bold text-student-sidebar-ink">
              {activeLaunch.game.title}
            </span>
            {activeLaunch.game.cefrLevel && (
              <Badge variant="outline" className="border-white/20 text-[11px] text-student-soft">
                {activeLaunch.game.cefrLevel}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            {progressFeedback && progressFeedback.gameId === activeLaunch.game.id && (
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-emerald-500/20 px-2.5 py-1 font-medium text-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {formatSessionFeedback(progressFeedback.scoreKind, progressFeedback)}
              </span>
            )}
            {progressError && (
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-amber-500/20 px-2.5 py-1 font-medium text-amber-200">
                <AlertTriangle className="h-3.5 w-3.5" />
                {progressError}
              </span>
            )}
          </div>
        </div>

        <iframe
          ref={iframeRef}
          src={resolvedIframeSrc}
          title={activeLaunch.launch.title}
          sandbox="allow-scripts"
          allow="autoplay"
          referrerPolicy="no-referrer"
          className="w-full flex-1 border-0 bg-white"
        />
      </div>
    );
  }

  // 2. Language-selection landing page (consistent with BrowseLanguagesView)
  if (!effectiveLanguage) {
    const landingData = catalogueQuery.data;
    const totalPublishedGames = languageCards.reduce((sum, card) => sum + card.gameCount, 0);

    return (
      <div
        ref={rootRef}
        data-section="language-games"
        className="w-full max-w-[1440px] space-y-6"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-student-muted transition-colors hover:text-student-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </button>
            <h1 className="text-2xl font-semibold tracking-tight text-student-ink">Language Games</h1>
            <p className="text-sm text-student-muted">
              Choose a language to explore interactive learning games.
            </p>
          </div>

          {landingData && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-pill border border-student-border bg-student-card px-3 py-1.5 text-xs text-student-muted">
                {landingData.studentSignedIn
                  ? 'Signed in — game scores saved automatically'
                  : 'Sign in with your student account to save scores'}
              </span>
            </div>
          )}
        </div>

        {landingData && !landingData.available && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-card border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-student-ink"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div className="space-y-0.5">
              <p className="font-semibold">Language Games storage is unavailable</p>
              <p className="text-xs text-student-muted">
                {landingData.unavailableReason ??
                  'Private game files are not currently mounted on the lab server.'}
              </p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {catalogueQuery.isPending && (
          <div
            className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-7"
            aria-busy="true"
            aria-label="Loading Language Games"
          >
            {Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 animate-pulse rounded-card border border-student-border bg-student-card/70"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {catalogueQuery.isError && !catalogueQuery.isPending && (
          <Card className="border-student-border bg-student-card">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-student-ink">
                  Could not load Language Games
                </p>
                <p className="text-xs text-student-muted">
                  {catalogueQuery.error instanceof Error
                    ? catalogueQuery.error.message
                    : 'Please check your connection to the lab server.'}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void catalogueQuery.refetch()}
                className="gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Language Cards Grid */}
        {landingData && !catalogueQuery.isPending && !catalogueQuery.isError && (
          <>
            {totalPublishedGames === 0 && (
              <Card className="border-student-border bg-student-card">
                <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
                  <Gamepad2 className="h-8 w-8 text-student-muted" aria-hidden="true" />
                  <p className="text-base font-semibold text-student-ink">
                    No published Language Games available yet
                  </p>
                  <p className="text-xs text-student-muted">
                    {landingData.unavailableReason ??
                      'Once Language Games are imported and published, they will appear under their language.'}
                  </p>
                </CardContent>
              </Card>
            )}

            <div
              className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-7"
              aria-label="Language game categories"
            >
              {languageCards.map((lang) => {
                const hasGames = lang.gameCount > 0;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    data-language-card={lang.code}
                    onClick={() => selectLanguage(lang.code)}
                    aria-label={
                      hasGames
                        ? `${lang.name} — ${lang.gameCount} ${lang.gameCount === 1 ? 'game' : 'games'}`
                        : `${lang.name} — Coming Soon`
                    }
                    className={cn(
                      'group flex h-full min-h-[176px] w-full cursor-pointer flex-col justify-between rounded-card border bg-student-card p-5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      hasGames
                        ? 'border-student-border hover:border-student-primary/60 hover:bg-student-soft/25'
                        : 'border-student-border bg-student-card/85 hover:border-student-border hover:bg-student-canvas',
                    )}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <LanguageFlag code={lang.code} label={lang.name} className="h-11 w-11" />
                        <span
                          className={cn(
                            'inline-flex shrink-0 items-center rounded-pill px-2.5 py-0.5 text-[11px] font-semibold',
                            hasGames
                              ? 'bg-student-soft text-student-primary'
                              : 'bg-muted text-student-muted',
                          )}
                        >
                          {hasGames
                            ? `${lang.gameCount} ${lang.gameCount === 1 ? 'game' : 'games'}`
                            : 'Coming Soon'}
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h2 className="truncate text-base font-semibold text-student-ink">
                          {lang.name}
                        </h2>
                        <p className="text-xs leading-relaxed text-student-muted">
                          {hasGames
                            ? `${lang.gameCount} interactive ${lang.gameCount === 1 ? 'game' : 'games'} ready`
                            : 'No games available yet'}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-student-border pt-3 text-xs font-medium">
                      <span className={cn(hasGames ? 'text-student-primary' : 'text-student-muted')}>
                        {hasGames ? 'Explore games' : 'Coming soon'}
                      </span>
                      <ArrowRight
                        className={cn(
                          'h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5',
                          hasGames ? 'text-student-primary' : 'text-student-muted',
                        )}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  // 3. Selected-language game catalogue
  const languageName = formatGameLanguageLabel(effectiveLanguage);
  const categories = scopedData?.categories ?? [];
  const totalCount = scopedData?.games.length ?? 0;
  const isLoadingScoped =
    !scopedData &&
    (languageQuery.isPending || (catalogueQuery.isPending && !languageQuery.isError));
  const isErrorScoped = !scopedData && !isLoadingScoped && (languageQuery.isError || catalogueQuery.isError);
  const scopedError = languageQuery.error ?? catalogueQuery.error;

  return (
    <div
      ref={rootRef}
      data-section="language-games"
      data-language={effectiveLanguage}
      className="flex min-h-[calc(100vh-8.5rem)] w-full max-w-[1440px] flex-1 flex-col overflow-hidden rounded-card border border-student-border bg-student-card shadow-card"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-student-sidebar-border bg-student-sidebar px-4 py-2.5 text-student-sidebar-ink">
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => selectLanguage(null)}
            className="border-white/15 bg-white/[0.06] text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Languages
          </Button>
          <LanguageFlag
            code={effectiveLanguage}
            label={languageName}
            className="h-6 w-6 border-white/20"
          />
          <h1 className="truncate text-sm font-bold text-student-sidebar-ink">
            {languageName} Games
          </h1>
          {scopedData && (
            <span className="hidden text-xs text-student-soft sm:inline">
              · {totalCount} {totalCount === 1 ? 'game' : 'games'}
            </span>
          )}
        </div>

        {scopedData && (
          <span className="text-xs text-student-soft">
            {scopedData.studentSignedIn
              ? 'Signed in — game scores saved automatically'
              : 'Sign in with your student account to save scores'}
          </span>
        )}
      </div>

      {/* Catalogue Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {scopedData && !scopedData.available && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-control border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-student-ink"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div className="space-y-0.5">
              <p className="font-semibold">Language Games storage is unavailable</p>
              <p className="text-xs text-student-muted">
                {scopedData.unavailableReason ??
                  'Private game files are not currently mounted on the lab server.'}
              </p>
            </div>
          </div>
        )}

        {launchError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 rounded-control border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <span>{launchError}</span>
            <Button type="button" size="sm" variant="ghost" onClick={() => setLaunchError(null)}>
              Dismiss
            </Button>
          </div>
        )}

        {/* Loading State */}
        {isLoadingScoped && (
          <div className="space-y-4" aria-busy="true" aria-label="Loading Language Games">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="h-10 w-full animate-pulse rounded-control bg-muted sm:max-w-xs" />
              <div className="flex gap-2">
                <div className="h-9 w-20 animate-pulse rounded-pill bg-muted" />
                <div className="h-9 w-24 animate-pulse rounded-pill bg-muted" />
                <div className="h-9 w-24 animate-pulse rounded-pill bg-muted" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-card border border-student-border bg-muted/60"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {isErrorScoped && (
          <Card className="border-student-border bg-student-canvas">
            <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
              <AlertTriangle className="h-8 w-8 text-destructive" />
              <div className="space-y-1">
                <p className="text-base font-semibold text-student-ink">
                  Could not load Language Games
                </p>
                <p className="text-xs text-student-muted">
                  {scopedError instanceof Error
                    ? scopedError.message
                    : 'Please check your connection to the lab server.'}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  void languageQuery.refetch();
                  void catalogueQuery.refetch();
                }}
                className="gap-1.5"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Ready State */}
        {scopedData && !isLoadingScoped && !isErrorScoped && (
          <>
            {/* Search & Language-Scoped Category Filters */}
            {totalCount > 0 && (
              <div className="flex flex-col gap-3 rounded-card border border-student-border bg-student-canvas p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${languageName} games…`}
                    aria-label={`Search ${languageName} language games`}
                    className="pl-9"
                  />
                </div>

                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label="Filter games by category"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('all')}
                    aria-pressed={selectedCategory === 'all'}
                    className={cn(
                      'rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      selectedCategory === 'all'
                        ? 'border-student-primary bg-student-primary text-student-primary-ink'
                        : 'border-student-border bg-student-card text-student-ink hover:bg-student-soft',
                    )}
                  >
                    All ({totalCount})
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setSelectedCategory(category.key)}
                      aria-pressed={selectedCategory === category.key}
                      className={cn(
                        'rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        selectedCategory === category.key
                          ? 'border-student-primary bg-student-primary text-student-primary-ink'
                          : 'border-student-border bg-student-card text-student-ink hover:bg-student-soft',
                      )}
                    >
                      {category.name}
                      {typeof category.gameCount === 'number' ? ` (${category.gameCount})` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {filteredGames.length === 0 ? (
              <Card className="border-student-border bg-student-canvas">
                <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
                  <Gamepad2 className="h-9 w-9 text-student-muted" />
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-student-ink">
                      {totalCount === 0
                        ? `No published ${languageName} Games available yet`
                        : 'No games match your current filter'}
                    </p>
                    <p className="text-xs text-student-muted">
                      {totalCount === 0
                        ? scopedData.unavailableReason ??
                          `Games for ${languageName} are coming soon. Once imported and published, they will appear here.`
                        : 'Try clearing your search or choosing another category.'}
                    </p>
                  </div>
                  {totalCount === 0 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => selectLanguage(null)}
                      className="gap-1.5"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Back to Languages
                    </Button>
                  ) : (
                    (search || selectedCategory !== 'all') && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSearch('');
                          setSelectedCategory('all');
                        }}
                      >
                        Reset Filters
                      </Button>
                    )
                  )}
                </CardContent>
              </Card>
            ) : (
              /* Catalogue Grid (existing game card visual appearance preserved) */
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGames.map((game) => {
                  const isLaunching = launchingId === game.id;
                  return (
                    <Card
                      key={game.id}
                      className="flex flex-col justify-between overflow-hidden border-student-border bg-student-card transition-colors hover:border-student-primary/40"
                    >
                      <div>
                        <div className="relative overflow-hidden border-b border-student-border">
                          <GameThumbnail
                            stationToken={stationToken}
                            thumbnailUrl={game.thumbnailUrl}
                            title={game.title}
                          />
                          <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                            <Badge className="bg-student-sidebar/85 text-[11px] text-white">
                              {formatGameLanguageLabel(game.languageCode)}
                            </Badge>
                            {game.cefrLevel && (
                              <Badge variant="outline" className="bg-student-card/90 text-[11px] text-student-ink">
                                {game.cefrLevel}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2.5 p-4">
                          <div>
                            <h2 className="text-base font-semibold leading-snug text-student-ink">
                              {game.title}
                            </h2>
                            {game.description && (
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-student-muted">
                                {game.description}
                              </p>
                            )}
                          </div>

                          {game.categories.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {game.categories.map((cat) => (
                                <span
                                  key={cat.id}
                                  className="rounded-pill bg-student-soft px-2 py-0.5 text-[11px] font-medium text-student-primary"
                                >
                                  {cat.name}
                                </span>
                              ))}
                            </div>
                          )}

                          {game.progress && (
                            <div className="flex flex-wrap items-center gap-3 rounded-control bg-student-soft/50 px-3 py-1.5 text-xs text-student-ink">
                              <span className="inline-flex items-center gap-1 font-medium">
                                <Trophy className="h-3.5 w-3.5 text-amber-500" />
                                {formatBestBadge(game.scoreKind ?? 'points', game.progress.bestScore)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-student-muted">
                                <Flame className="h-3.5 w-3.5 text-student-primary" />
                                Streak {game.progress.maxStreak}
                              </span>
                              <span className="text-student-muted">
                                {game.progress.sessionsCount}{' '}
                                {game.progress.sessionsCount === 1 ? 'play' : 'plays'}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-student-border px-4 py-3">
                        <Button
                          type="button"
                          size="sm"
                          disabled={!scopedData.available || isLaunching}
                          onClick={() => void handleLaunch(game)}
                          className="w-full gap-1.5 bg-student-primary text-student-primary-ink hover:bg-student-primary-hover"
                        >
                          <Play className="h-3.5 w-3.5" />
                          <span>{isLaunching ? 'Opening Game…' : 'Play Game'}</span>
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
