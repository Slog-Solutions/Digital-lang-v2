import type { RefObject } from 'react';
import type {
  LearningCourseProgressView,
  LearningSearchHitView,
  LearningSearchResultView,
} from '@lab/shared';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
} from 'lucide-react';
import type {
  GermanCourseSpace,
  GermanModuleGroup,
  GermanUnitItem,
} from '../content/types/german-syllabus-data';
import { ContentStatus } from '../content/ContentStatus';
import { LanguageFlag } from '../dashboard/LanguageFlag';
import { DesktopHeader, type DesktopLessonChromeProps } from './DesktopHeader';
import {
  buildLessonRowGroups,
  getModuleProgressCounts,
  getSpaceRailAriaLabel,
  getSpaceRailBadge,
  getSpaceSummaryCounts,
  getUnitStatusInfo,
  getUnitSubtitle,
  resolveGermanPrimaryAction,
  resolveValidCrossLevelResume,
} from './germanOverviewModel';

interface DesktopGermanOverviewProps {
  desktopChrome: DesktopLessonChromeProps;
  spaces: GermanCourseSpace[];
  currentSpace: GermanCourseSpace;
  visibleModules: GermanModuleGroup[];
  activeModule: GermanModuleGroup | null;
  selectedModuleKey: string | null;
  displayedUnits: GermanUnitItem[];
  progressData?: LearningCourseProgressView;
  isRailExpanded: boolean;
  onToggleRail: () => void;
  onSelectSpace: (spaceId: string) => void;
  onSelectModule: (moduleKey: string | null) => void;
  onOpenUnit: (spaceId: string, unit: GermanUnitItem) => void;
  onExit?: () => void;
  onOpenCourseGuide: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults?: LearningSearchResultView;
  searchLoading: boolean;
  searchError: boolean;
  onRetrySearch: () => void;
  onSelectSearchHit: (hit: LearningSearchHitView) => void;
  unitNotice: string | null;
  onDismissUnitNotice: () => void;
  mainRef: RefObject<HTMLElement | null>;
}

export function DesktopGermanOverview({
  desktopChrome,
  spaces,
  currentSpace,
  visibleModules,
  activeModule,
  selectedModuleKey,
  displayedUnits,
  progressData,
  isRailExpanded,
  onToggleRail,
  onSelectSpace,
  onSelectModule,
  onOpenUnit,
  onExit,
  onOpenCourseGuide,
  searchQuery,
  onSearchChange,
  searchResults,
  searchLoading,
  searchError,
  onRetrySearch,
  onSelectSearchHit,
  unitNotice,
  onDismissUnitNotice,
  mainRef,
}: DesktopGermanOverviewProps) {
  const summary = getSpaceSummaryCounts(currentSpace, progressData);
  const primaryAction = resolveGermanPrimaryAction({
    currentSpace,
    displayedUnits,
    progressData,
  });
  const crossLevelResume = resolveValidCrossLevelResume({
    spaces,
    currentSpaceId: currentSpace.id,
    progressData,
  });
  const lessonGroups = buildLessonRowGroups({
    currentSpace,
    activeModule,
    displayedUnits,
    progressData,
  });

  const unitIndexMap = new Map<string, number>();
  currentSpace.units.forEach((u, idx) => {
    unitIndexMap.set(u.id, idx + 1);
  });

  const metaParts: string[] = [];
  if (currentSpace.cefr?.trim()) {
    metaParts.push(`CEFR ${currentSpace.cefr.trim().toUpperCase()}`);
  } else if (
    currentSpace.tag &&
    currentSpace.tag !== 'Course Guide' &&
    !currentSpace.displayName.toLowerCase().includes(currentSpace.tag.toLowerCase())
  ) {
    metaParts.push(currentSpace.tag);
  }
  if (summary.moduleCount > 0) {
    metaParts.push(`${summary.moduleCount} ${summary.moduleCount === 1 ? 'module' : 'modules'}`);
  }
  metaParts.push(`${summary.totalLessons} ${summary.totalLessons === 1 ? 'lesson' : 'lessons'}`);

  const trimmedSearch = searchQuery.trim();
  const showSearchResults = trimmedSearch.length >= 2;

  return (
    <div className="student-desktop sd-lesson-shell sd-german-overview font-sans antialiased">
      <DesktopHeader
        mode="lesson"
        onBackHome={onExit}
        breadcrumb={{
          language: 'German',
          flag: <LanguageFlag code="de" className="h-full w-full" />,
          lessonTitle: currentSpace.displayName,
        }}
        {...desktopChrome}
      />

      <div className="sd-de-body">
        <aside
          className={`sd-de-rail ${isRailExpanded ? 'is-expanded' : ''}`}
          aria-label="German course levels"
        >
          <div className="sd-de-rail-top">
            {isRailExpanded && <span className="sd-de-rail-heading">Course levels</span>}
            <button
              type="button"
              className="sd-btn sd-de-rail-toggle"
              aria-expanded={isRailExpanded}
              aria-label={isRailExpanded ? 'Collapse course levels' : 'Expand course levels'}
              title={isRailExpanded ? 'Collapse course levels' : 'Expand course levels'}
              onClick={onToggleRail}
            >
              {isRailExpanded ? (
                <PanelLeftClose className="sd-icon" aria-hidden="true" />
              ) : (
                <PanelLeftOpen className="sd-icon" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav className="sd-de-rail-nav" aria-label="Course levels">
            <ul className="sd-de-rail-list">
              {spaces.map((space) => {
                const isActive = space.id === currentSpace.id;
                const badge = getSpaceRailBadge(space);
                const hasResumeHere = crossLevelResume?.space.id === space.id;
                return (
                  <li key={space.id} className="sd-de-rail-item">
                    <button
                      type="button"
                      className={`sd-btn sd-de-rail-btn ${isActive ? 'active' : ''}`}
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={getSpaceRailAriaLabel(space)}
                      title={space.displayName}
                      onClick={() => onSelectSpace(space.id)}
                    >
                      <span className="sd-de-rail-badge">{badge}</span>
                      {isRailExpanded && (
                        <>
                          <span className="sd-de-rail-name">{space.displayName}</span>
                          <span className="sd-de-rail-count">{space.units.length}</span>
                        </>
                      )}
                    </button>

                    {hasResumeHere && crossLevelResume && (
                      <button
                        type="button"
                        className="sd-btn sd-de-rail-resume"
                        onClick={() => onOpenUnit(crossLevelResume.space.id, crossLevelResume.unit)}
                        aria-label={`Resume ${crossLevelResume.badge}: ${crossLevelResume.unit.displayName}`}
                        title={`Resume ${crossLevelResume.space.displayName}: ${crossLevelResume.unit.displayName}`}
                      >
                        {isRailExpanded && (
                          <ArrowRight className="sd-de-rail-resume-icon" aria-hidden="true" />
                        )}
                        <span className="sd-de-rail-resume-text">
                          {isRailExpanded
                            ? `Resume ${crossLevelResume.badge}: ${crossLevelResume.unit.displayName}`
                            : `Resume ${crossLevelResume.badge}`}
                        </span>
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main ref={mainRef} className="sd-de-main" id="sd-german-overview-main">
          <div className="sd-de-container">
            <section className="sd-de-summary" aria-label="Course summary">
              <div className="sd-de-summary-head">
                <div className="sd-de-summary-copy">
                  <h2>German · {currentSpace.displayName}</h2>
                  <p className="sd-de-summary-meta">{metaParts.join(' · ')}</p>
                  {currentSpace.description && (
                    <p className="sd-de-summary-desc">{currentSpace.description}</p>
                  )}
                </div>

                <button
                  type="button"
                  className="sd-btn sd-secondary sd-de-guide-btn"
                  onClick={onOpenCourseGuide}
                >
                  <BookOpen className="sd-icon" aria-hidden="true" />
                  <span>Course Guide</span>
                </button>
              </div>

              <div className="sd-de-summary-footer">
                <button
                  type="button"
                  className="sd-btn sd-primary sd-de-primary-cta"
                  disabled={!primaryAction.unit}
                  onClick={() => {
                    if (primaryAction.unit) {
                      onOpenUnit(currentSpace.id, primaryAction.unit);
                    }
                  }}
                >
                  <span>{primaryAction.label}</span>
                  {primaryAction.unit && <ArrowRight className="sd-icon" aria-hidden="true" />}
                </button>

                <div className="sd-de-progress">
                  <div
                    className="sd-meter sd-de-meter"
                    role="progressbar"
                    aria-label={`${currentSpace.displayName} completion`}
                    aria-valuenow={summary.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <span className="sd-meter-fill" style={{ width: `${summary.percentage}%` }} />
                  </div>
                  <span className="sd-de-progress-text">
                    {summary.completedLessons} of {summary.totalLessons}{' '}
                    {summary.totalLessons === 1 ? 'lesson' : 'lessons'} completed
                    {summary.inProgressLessons > 0 ? ` · ${summary.inProgressLessons} in progress` : ''}
                  </span>
                </div>
              </div>
            </section>

            {unitNotice && (
              <div className="sd-de-notice" role="status">
                <span className="sd-de-notice-copy">
                  <CheckCircle2 className="sd-icon" aria-hidden="true" />
                  <span>{unitNotice}</span>
                </span>
                <button
                  type="button"
                  className="sd-btn sd-text-link"
                  onClick={onDismissUnitNotice}
                >
                  Dismiss
                </button>
              </div>
            )}

            <div className="sd-de-controls">
              {visibleModules.length > 0 && (
                <div className="sd-de-tabs" role="group" aria-label="Filter by module">
                  <button
                    type="button"
                    className={`sd-btn sd-de-tab ${!selectedModuleKey ? 'active' : ''}`}
                    aria-pressed={!selectedModuleKey}
                    onClick={() => onSelectModule(null)}
                  >
                    <span>All lessons</span>
                    <span className="sd-de-tab-count">({currentSpace.units.length})</span>
                  </button>
                  {visibleModules.map((mod) => {
                    const counts = getModuleProgressCounts(mod, progressData);
                    const active = selectedModuleKey === mod.key;
                    return (
                      <button
                        key={mod.key}
                        type="button"
                        className={`sd-btn sd-de-tab ${active ? 'active' : ''}`}
                        aria-pressed={active}
                        onClick={() => onSelectModule(mod.key)}
                      >
                        <span>{mod.title}</span>
                        <span className="sd-de-tab-count">
                          ({counts.completed}/{counts.total})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="sd-de-search-box">
                <Search className="sd-de-search-icon" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search lessons or topics"
                  aria-label="Search German lessons or topics"
                  className="sd-de-search-input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="sd-btn sd-de-search-clear"
                    onClick={() => onSearchChange('')}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {showSearchResults && (
              <section className="sd-de-search-panel" aria-label="Search results">
                {searchLoading && !searchResults ? (
                  <p className="sd-de-search-state" role="status">
                    Searching German course…
                  </p>
                ) : searchError ? (
                  <div className="sd-de-search-error" role="alert">
                    <span>Could not search lessons right now.</span>
                    <button
                      type="button"
                      className="sd-btn sd-text-link"
                      onClick={onRetrySearch}
                    >
                      Try again
                    </button>
                  </div>
                ) : searchResults ? (
                  <>
                    <div className="sd-de-search-head">
                      <span>
                        {searchResults.total} {searchResults.total === 1 ? 'match' : 'matches'} for “
                        {searchResults.query}”
                      </span>
                      <button
                        type="button"
                        className="sd-btn sd-text-link"
                        onClick={() => onSearchChange('')}
                      >
                        Clear search
                      </button>
                    </div>
                    {searchResults.hits.length === 0 ? (
                      <p className="sd-de-search-state">
                        No matching German lessons or vocabulary found.
                      </p>
                    ) : (
                      <div className="sd-de-search-list">
                        {searchResults.hits.map((hit, idx) => (
                          <button
                            key={`${hit.lessonKey}-${idx}`}
                            type="button"
                            className="sd-btn sd-de-search-hit"
                            onClick={() => onSelectSearchHit(hit)}
                          >
                            <span className="sd-de-hit-level">
                              {hit.cefr ?? hit.levelTitle}
                            </span>
                            <span className="sd-de-hit-body">
                              <span className="sd-de-hit-title">{hit.lessonTitle}</span>
                              {hit.snippet && (
                                <span className="sd-de-hit-snippet">{hit.snippet}</span>
                              )}
                            </span>
                            <ChevronRight className="sd-de-row-arrow" aria-hidden="true" />
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                ) : null}
              </section>
            )}

            <section className="sd-de-lessons" aria-label="Lessons">
              {lessonGroups.length === 0 ? (
                <ContentStatus
                  kind="empty"
                  title="No German lessons imported in this section yet"
                  detail="Select an available level or open Course Guide to view populated CEFR modules."
                  compact
                />
              ) : (
                <div className="sd-de-list-card">
                  {lessonGroups.map((group) => (
                    <div key={group.key} className="sd-de-group">
                      {group.title ? (
                        <div className="sd-de-group-head">
                          <div className="sd-de-group-copy">
                            <h3>{group.title}</h3>
                            {group.description && <p>{group.description}</p>}
                          </div>
                          <span className="sd-de-group-meta">
                            {group.completedLessons} of {group.totalLessons} completed
                          </span>
                        </div>
                      ) : (
                        <div className="sd-de-group-head">
                          <div className="sd-de-group-copy">
                            <h3>{currentSpace.displayName} lessons</h3>
                          </div>
                          <span className="sd-de-group-meta">
                            {group.completedLessons} of {group.totalLessons} completed
                          </span>
                        </div>
                      )}

                      <div className="sd-de-rows">
                        {group.units.map((unit) => {
                          const seq = unitIndexMap.get(unit.id) ?? 0;
                          const seqLabel = String(seq > 0 ? seq : 1).padStart(2, '0');
                          const statusInfo = getUnitStatusInfo(progressData?.lessons[unit.id]?.status);
                          const subtitle = getUnitSubtitle(unit);
                          return (
                            <button
                              key={unit.id}
                              type="button"
                              className="sd-btn sd-de-row"
                              onClick={() => onOpenUnit(currentSpace.id, unit)}
                            >
                              <span className="sd-de-row-num" aria-hidden="true">
                                {seqLabel}
                              </span>
                              <span className="sd-de-row-main">
                                <span className="sd-de-row-title">{unit.displayName}</span>
                                {subtitle && <span className="sd-de-row-sub">{subtitle}</span>}
                              </span>
                              <span className={`sd-de-row-status is-${statusInfo.kind}`}>
                                {statusInfo.kind === 'completed' ? (
                                  <CheckCircle2 className="sd-de-status-icon" aria-hidden="true" />
                                ) : (
                                  <span className="sd-de-status-dot" aria-hidden="true" />
                                )}
                                <span>{statusInfo.label}</span>
                              </span>
                              <ChevronRight className="sd-de-row-arrow" aria-hidden="true" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
