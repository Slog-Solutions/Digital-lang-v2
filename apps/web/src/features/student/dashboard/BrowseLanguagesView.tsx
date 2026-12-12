import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, Gamepad2, Search, Volume2 } from 'lucide-react';
import { normalizeLanguageGameCode } from '@lab/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { languageGamesApi } from '../../../lib/language-games-api';
import { queryKeys } from '../../../lib/query-keys';
import type { StudentSection } from '../StudentDrawer';
import { buildLanguageGameCards } from '../languageGamesBridge';
import { LanguageFlag } from './LanguageFlag';
import { ALL_VERIFIED_LANGUAGES, type LanguageAvailability, type VerifiedLanguageItem } from './student-catalog';

type FilterMode = 'all' | 'courses' | 'studios';

function availabilityVariant(availability: LanguageAvailability): 'default' | 'secondary' | 'outline' {
  if (availability === 'full-course') return 'default';
  if (availability === 'course-workspace') return 'secondary';
  return 'outline';
}

/**
 * Language directory composing verified workspaces (English Lab/Course,
 * German Lab), the 54-language Speaking Studio, and the API-backed
 * Language Games catalogue with truthful availability labels.
 */
export function BrowseLanguagesView({
  onBack,
  onNavigate,
  onOpenSpeakingLanguage,
  onOpenGamesLanguage,
  stationToken = null,
  studentId = null,
}: {
  onBack: () => void;
  onNavigate: (section: StudentSection) => void;
  onOpenSpeakingLanguage: (loecsenKey: string | null) => void;
  onOpenGamesLanguage?: (languageCode: string) => void;
  stationToken?: string | null;
  studentId?: string | null;
}) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');

  const gamesCatalogueQuery = useQuery({
    queryKey: queryKeys.languageGames('catalogue', studentId),
    queryFn: () => languageGamesApi.listGames(stationToken),
  });

  const gameCountByCode = useMemo(() => {
    const cards = buildLanguageGameCards(gamesCatalogueQuery.data?.games ?? []);
    return new Map(cards.map((c) => [c.code, c.gameCount]));
  }, [gamesCatalogueQuery.data?.games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_VERIFIED_LANGUAGES.filter((lang) => {
      if (filter === 'courses' && lang.availability === 'studio-games') return false;
      if (filter === 'studios' && lang.availability !== 'studio-games') return false;
      if (!q) return true;
      return (
        lang.name.toLowerCase().includes(q) ||
        lang.tagline.toLowerCase().includes(q) ||
        lang.description.toLowerCase().includes(q)
      );
    });
  }, [query, filter]);

  function openPrimary(lang: VerifiedLanguageItem) {
    if (lang.key === 'english') {
      onNavigate('language-lab');
      return;
    }
    if (lang.key === 'german') {
      onNavigate('german-lab');
      return;
    }
    onOpenSpeakingLanguage(lang.loecsenKey ?? null);
  }

  return (
    <div className="w-full max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-student-muted transition-colors hover:text-student-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Home</span>
          </button>
          <h1 className="text-2xl font-semibold tracking-tight text-student-ink">Browse Languages</h1>
          <p className="text-sm text-student-muted">
            Full structured workspaces are available for English and German, alongside 54 offline phrase studios and interactive Language Games.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => onOpenSpeakingLanguage(null)} className="gap-1.5">
            <Volume2 className="h-4 w-4" />
            <span>All 54 Speaking Languages</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => onNavigate('language-games')} className="gap-1.5">
            <Gamepad2 className="h-4 w-4" />
            <span>Language Games</span>
          </Button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-card border border-student-border bg-student-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-student-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search languages…"
            aria-label="Search languages"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter language offerings">
          {(
            [
              { id: 'all', label: 'All Languages' },
              { id: 'courses', label: 'Full Courses (English & German)' },
              { id: 'studios', label: 'Speaking & Games' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                'rounded-pill border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                filter === item.id
                  ? 'border-student-primary bg-student-primary text-student-primary-ink'
                  : 'border-student-border bg-student-card text-student-ink hover:bg-student-soft',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Language Cards */}
      {filtered.length === 0 ? (
        <Card className="border-student-border bg-student-card text-center">
          <CardContent className="space-y-3 py-8">
            <p className="text-sm font-medium text-student-ink">No matching languages found for “{query}”.</p>
            <p className="text-xs text-student-muted">
              You can also browse all 54 offline speaking languages or interactive Language Games directly.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Button size="sm" onClick={() => setQuery('')}>
                Reset filter
              </Button>
              <Button size="sm" variant="outline" onClick={() => onOpenSpeakingLanguage(null)}>
                Open 54-Language Studio
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lang) => (
            <Card
              key={lang.key}
              className="flex flex-col justify-between border-student-border bg-student-card p-5 transition-colors hover:border-student-primary/40"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LanguageFlag code={lang.flagCode} label={lang.name} />
                    <div>
                      <h2 className="text-base font-semibold text-student-ink">{lang.name}</h2>
                      <p className="text-xs text-student-muted">{lang.cefrRange ?? 'Phrase Studio & Games'}</p>
                    </div>
                  </div>
                  <Badge variant={availabilityVariant(lang.availability)}>{lang.availabilityLabel}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-student-muted">{lang.description}</p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-student-border pt-3">
                <Button size="sm" onClick={() => openPrimary(lang)} className="gap-1.5">
                  <span>
                    {lang.key === 'english'
                      ? 'Open English Lab'
                      : lang.key === 'german'
                        ? 'Open German Lab'
                        : 'Open Speaking Studio'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>

                {lang.key === 'english' && (
                  <Button size="sm" variant="outline" onClick={() => onNavigate('course')} className="gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Skill Tracks</span>
                  </Button>
                )}

                {lang.key === 'german' && lang.loecsenKey && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onOpenSpeakingLanguage(lang.loecsenKey!)}
                  >
                    Speaking Studio
                  </Button>
                )}

                {(() => {
                  const langCode = normalizeLanguageGameCode(lang.flagCode);
                  const liveCount = gamesCatalogueQuery.data
                    ? (gameCountByCode.get(langCode) ?? 0)
                    : lang.key === 'german'
                      ? 1
                      : 0;
                  if (liveCount <= 0) return null;
                  return (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        onOpenGamesLanguage ? onOpenGamesLanguage(langCode) : onNavigate('language-games')
                      }
                    >
                      Play Games
                    </Button>
                  );
                })()}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
