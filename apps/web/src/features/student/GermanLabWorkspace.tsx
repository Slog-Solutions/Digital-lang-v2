import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookMarked,
  CheckCircle2,
  ClipboardList,
  Clock,
  Compass,
  FileText,
  FolderOpen,
  GraduationCap,
  Headphones,
  Languages,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { learningApi } from '../../lib/learning-api';
import { queryKeys } from '../../lib/query-keys';
import { ContentStatus } from './content/ContentStatus';
import { GermanCourseGuideModal } from './GermanCourseGuideModal';
import { GermanStructuredLessonView } from './GermanStructuredLessonView';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import type { StudentSessionUser } from '../../stores/student-session-store';
import { BellIcon, QuestionIcon } from './LingoWorkspace';
import { GermanAlphabetWidget } from './GermanAlphabetWidget';
import { GermanGreetingsLessonView } from './GermanGreetingsLessonView';
import { GermanSelfIntroLessonView } from './GermanSelfIntroLessonView';
import { GermanNumbersLessonView } from './GermanNumbersLessonView';
import { GermanNounsLessonView } from './GermanNounsLessonView';
import { GERMAN_COURSE_SPACES, GERMAN_UNIT_CONTENT } from './content/german-lab-content';
import { resolveStudentStorageId } from './dashboard/student-catalog';
import { LanguageFlag } from './dashboard/LanguageFlag';
import { DesktopGermanOverview } from './desktop/DesktopGermanOverview';
import { DesktopHeader, type DesktopLessonChromeProps } from './desktop/DesktopHeader';
import type { GermanCourseSpace, GermanUnitItem } from './content/types/german-syllabus-data';
// Content now comes from the database (loaded by content/LearningContentGate).
// Original import, kept for reference:
// import {
//   GERMAN_COURSE_SPACES,
//   GERMAN_UNIT_CONTENT,
//   type GermanCourseSpace,
//   type GermanUnitItem,
// } from './german-syllabus-data';

interface GermanLabWorkspaceProps {
  student: StudentSessionUser;
  seatText?: string | null;
  isActive?: boolean;
  desktopChrome?: DesktopLessonChromeProps;
  onOpenDrawer?: () => void;
  onExit?: () => void;
  onSignOut?: () => void;
  onOpenDictionary?: () => void;
  onOpenAssignments?: () => void;
}

function findGermanAlphabetLocation(): { spaceId: string; moduleKey: string | null; unitId: string } | null {
  for (const space of GERMAN_COURSE_SPACES) {
    const unit = space.units.find((u) => Boolean(GERMAN_UNIT_CONTENT[u.id]?.alphabetWidget));
    if (unit) {
      return { spaceId: space.id, moduleKey: unit.moduleKey ?? null, unitId: unit.id };
    }
  }
  return null;
}

const EMPTY_GERMAN_SPACE: GermanCourseSpace = {
  id: 'empty',
  folderName: 'empty',
  sidebarLabel: 'German',
  displayName: 'German Course',
  tag: 'German',
  description: '',
  iconKey: 'intro',
  units: [],
  modules: [],
};

function getGermanSpaceIcon(iconKey: GermanCourseSpace['iconKey']) {
  switch (iconKey) {
    case 'intro':
      return Compass;
    case 'a1':
    case 'a2':
    case 'b1':
    case 'b2':
    case 'c1':
    case 'c2':
      return Languages;
    case 'resources':
      return BookMarked;
    case 'exam':
      return ClipboardList;
    case 'media':
      return Headphones;
    case 'teacher':
      return Users;
    case 'student':
      return FileText;
    default:
      return FolderOpen;
  }
}

export function GermanLabWorkspace({
  student,
  seatText,
  isActive: _isActive = true,
  desktopChrome,
  onOpenDrawer,
  onExit,
  onSignOut,
  onOpenDictionary,
  onOpenAssignments,
}: GermanLabWorkspaceProps) {
  const desktopDefaultAlphabet = desktopChrome ? findGermanAlphabetLocation() : null;
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>(
    desktopDefaultAlphabet?.spaceId ?? (GERMAN_COURSE_SPACES[0]?.id ?? '00_COURSE_INTRODUCTION'),
  );
  const [selectedModuleKey, setSelectedModuleKey] = useState<string | null>(
    desktopDefaultAlphabet?.moduleKey ?? null,
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(
    desktopDefaultAlphabet?.unitId ?? null,
  );
  const [contentLang, setContentLang] = useState<'en' | 'hi' | 'both'>('en');
  const [isSidebarExpanded, setIsSidebarExpanded] = useState<boolean>(false);
  const [isDesktopRailExpanded, setIsDesktopRailExpanded] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.innerWidth !== 'number') {
      return false;
    }
    return window.innerWidth >= 1440;
  });
  const hasUserToggledDesktopRailRef = useRef(false);
  const [unitNotice, setUnitNotice] = useState<string | null>(null);
  const [isHeaderBellOpen, setIsHeaderBellOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isCourseGuideOpen, setIsCourseGuideOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const headerBellRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const queryClient = useQueryClient();

  const progressQuery = useQuery({
    queryKey: queryKeys.learningProgress('german-lab'),
    queryFn: () => learningApi.courseProgress('german-lab'),
    staleTime: 30_000,
  });

  const searchResultsQuery = useQuery({
    queryKey: queryKeys.learningSearch('german-lab', searchQuery.trim()),
    queryFn: () => learningApi.searchCourse('german-lab', { q: searchQuery.trim(), limit: 12 }),
    enabled: searchQuery.trim().length >= 2,
    staleTime: 30_000,
  });

  const legacyAccessMutation = useMutation({
    mutationFn: (lessonIdOrKey: string) => learningApi.accessLesson(lessonIdOrKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.learningProgress('german-lab') });
    },
  });

  const legacyCompleteMutation = useMutation({
    mutationFn: (lessonIdOrKey: string) => learningApi.completeLesson(lessonIdOrKey),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.learningProgress('german-lab') });
    },
  });

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [selectedUnitId, selectedSpaceId]);

  useEffect(() => {
    if (!desktopChrome || typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
      return;
    }
    const handleResize = () => {
      if (!hasUserToggledDesktopRailRef.current && typeof window.innerWidth === 'number') {
        setIsDesktopRailExpanded(window.innerWidth >= 1440);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [desktopChrome]);

  useEffect(() => {
    if (!isHeaderBellOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (headerBellRef.current && !headerBellRef.current.contains(e.target as Node)) {
        setIsHeaderBellOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isHeaderBellOpen]);

  const currentSpace =
    GERMAN_COURSE_SPACES.find((s) => s.id === selectedSpaceId) || GERMAN_COURSE_SPACES[0];
  const activeUnit = selectedUnitId && currentSpace
    ? currentSpace.units.find((u) => u.id === selectedUnitId) || null
    : null;
  const activeUnitContent =
    activeUnit && activeUnit.renderer !== 'german_structured_lesson'
      ? GERMAN_UNIT_CONTENT[activeUnit.id] || null
      : null;
  const isStructuredUnit = Boolean(
    activeUnit && (activeUnit.renderer === 'german_structured_lesson' || !activeUnitContent),
  );
  const activeUnitIndex = activeUnit && currentSpace
    ? currentSpace.units.findIndex((u) => u.id === activeUnit.id)
    : -1;

  const progressData = progressQuery.data;
  const levelProgress = currentSpace
    ? progressData?.levels.find((l) => l.levelKey === currentSpace.id)
    : undefined;
  const levelCompleted = levelProgress?.completedLessons ?? 0;
  const levelTotal = levelProgress?.totalLessons ?? (currentSpace?.units.length ?? 0);
  const levelPercent = levelProgress?.percentage ?? 0;
  const visibleModules = currentSpace?.modules ?? [];
  const activeModule = selectedModuleKey
    ? visibleModules.find((m) => m.key === selectedModuleKey) ?? null
    : null;
  const displayedUnits = activeModule ? activeModule.units : (currentSpace?.units ?? []);

  const displayStudentId = student.fullName || student.serviceNumber || 'Student';
  const displaySystemNo = seatText || 'Lab Station';
  const desktopStorageId = resolveStudentStorageId(student);
  const isDesktopAlphabetView = Boolean(desktopChrome && activeUnitContent?.alphabetWidget);

  const openUnit = (spaceId: string, unit: GermanUnitItem) => {
    setSelectedSpaceId(spaceId);
    setSelectedModuleKey(unit.moduleKey ?? null);
    setSelectedUnitId(unit.id);
    setUnitNotice(null);
    if (GERMAN_UNIT_CONTENT[unit.id] && unit.renderer !== 'german_structured_lesson') {
      legacyAccessMutation.mutate(unit.lessonId ?? unit.id);
    }
  };

  const handleUnitClick = (unit: GermanUnitItem | undefined) => {
    if (!unit || !currentSpace) return;
    openUnit(currentSpace.id, unit);
  };

  const handleGuideSelectLesson = (lvlKey: string, lessonKey: string) => {
    const targetSpace = GERMAN_COURSE_SPACES.find((s) => s.id === lvlKey);
    const targetUnit = targetSpace?.units.find((u) => u.id === lessonKey);
    if (targetUnit) {
      openUnit(lvlKey, targetUnit);
      return;
    }
    setSelectedSpaceId(lvlKey);
    setSelectedModuleKey(null);
    setSelectedUnitId(lessonKey);
    setUnitNotice(null);
  };

  if (desktopChrome && !activeUnit) {
    const resolvedSpace = currentSpace ?? EMPTY_GERMAN_SPACE;
    return (
      <>
        <DesktopGermanOverview
          desktopChrome={desktopChrome}
          spaces={GERMAN_COURSE_SPACES}
          currentSpace={resolvedSpace}
          visibleModules={visibleModules}
          activeModule={activeModule}
          selectedModuleKey={selectedModuleKey}
          displayedUnits={displayedUnits}
          progressData={progressData}
          isRailExpanded={isDesktopRailExpanded}
          onToggleRail={() => {
            hasUserToggledDesktopRailRef.current = true;
            setIsDesktopRailExpanded((prev) => !prev);
          }}
          onSelectSpace={(spaceId) => {
            setSelectedSpaceId(spaceId);
            setSelectedModuleKey(null);
            setSelectedUnitId(null);
            setUnitNotice(null);
          }}
          onSelectModule={(modKey) => setSelectedModuleKey(modKey)}
          onOpenUnit={(spaceId, unit) => openUnit(spaceId, unit)}
          onExit={onExit}
          onOpenCourseGuide={() => setIsCourseGuideOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchResults={searchResultsQuery.data}
          searchLoading={searchResultsQuery.isLoading || searchResultsQuery.isFetching}
          searchError={searchResultsQuery.isError}
          onRetrySearch={() => void searchResultsQuery.refetch()}
          onSelectSearchHit={(hit) => {
            setSearchQuery('');
            handleGuideSelectLesson(hit.levelKey, hit.lessonKey);
          }}
          unitNotice={unitNotice}
          onDismissUnitNotice={() => setUnitNotice(null)}
          mainRef={mainRef}
        />
        <GermanCourseGuideModal
          open={isCourseGuideOpen}
          onClose={() => setIsCourseGuideOpen(false)}
          progress={progressData}
          onSelectLesson={handleGuideSelectLesson}
        />
      </>
    );
  }

  if (isDesktopAlphabetView && desktopChrome) {
    return (
      <div className="student-desktop sd-lesson-shell h-full w-full overflow-y-auto">
        <div className="sd-main">
          <DesktopHeader
            mode="lesson"
            onBackHome={onExit}
            breadcrumb={{
              language: 'German',
              flag: <LanguageFlag code="de" className="h-full w-full" />,
              lessonTitle: 'A1 · Pronunciation',
              onLanguageClick: () => {
                setSelectedUnitId(null);
                setUnitNotice(null);
              },
            }}
            {...desktopChrome}
          />
          <GermanAlphabetWidget
            desktopProps={{
              studentId: desktopStorageId,
              onOpenDictionary,
              onOpenAllUnits: () => {
                setSelectedUnitId(null);
                setUnitNotice(null);
              },
              onBackHome: onExit,
            }}
          />
        </div>
        <GermanCourseGuideModal
          open={isCourseGuideOpen}
          onClose={() => setIsCourseGuideOpen(false)}
          progress={progressData}
          onSelectLesson={(lvlKey, lessonKey) => {
            setSelectedSpaceId(lvlKey);
            setSelectedModuleKey(null);
            setSelectedUnitId(lessonKey);
          }}
        />
      </div>
    );
  }

  return (
    <div
      className={
        desktopChrome
          ? 'student-desktop sd-lesson-shell relative flex flex-col flex-1 h-full w-full overflow-hidden font-sans antialiased'
          : 'student-shell relative flex flex-col flex-1 h-screen w-screen overflow-hidden bg-student-canvas text-student-ink font-sans antialiased'
      }
    >
      {/* ── TOP HEADER (FULL PAGE LENGTH / WIDTH — Matches Home & English Lab) */}
      {desktopChrome ? (
        <DesktopHeader
          mode="lesson"
          onBackHome={onExit}
          breadcrumb={{
            language: 'German',
            flag: <LanguageFlag code="de" className="h-full w-full" />,
            lessonTitle: activeUnit
              ? activeUnitContent?.title ?? activeUnit.displayName
              : currentSpace.displayName,
            onLanguageClick: activeUnit
              ? () => {
                  setSelectedUnitId(null);
                  setUnitNotice(null);
                }
              : undefined,
          }}
          {...desktopChrome}
        />
      ) : (
      <header className="flex h-16 w-full items-center justify-between border-b border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink px-4 sm:px-6 shrink-0 z-30">
        {/* Navigation / Mobile Menu Hamburger + Language Lab Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenDrawer ? onOpenDrawer : () => setIsSidebarExpanded((v) => !v)}
            aria-label="Open menu"
            className="flex h-9 w-9 items-center justify-center -ml-1.5 rounded-control text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink active:scale-95 transition-all cursor-pointer"
            title="Open navigation menu"
          >
            <Menu className="h-[22px] w-[22px] stroke-[2.2] text-student-sidebar-ink" />
          </button>

          <div className="flex items-center gap-2.5 select-none ml-1">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-student-soft">
              <BrandLogo variant="mark" className="h-7 w-7 object-contain shrink-0" decorative />
            </span>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-student-sidebar-ink">Language Lab</span>
          </div>
        </div>

        {/* Account Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Notification Bell */}
          <div ref={headerBellRef} className="relative">
            <button
              type="button"
              onClick={() => setIsHeaderBellOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative rounded-full p-2 text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-student-soft transition-colors cursor-pointer"
              title="Teacher assignments & notifications"
            >
              <BellIcon className="h-[22px] w-[22px]" />
            </button>

            {isHeaderBellOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-card border border-student-border bg-student-card text-student-ink p-3 shadow-lg z-50 space-y-2.5 max-h-96 overflow-y-auto">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-student-ink">Notifications</span>
                  {onOpenAssignments && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsHeaderBellOpen(false);
                        onOpenAssignments();
                      }}
                      className="text-[11px] font-semibold text-student-primary hover:underline cursor-pointer"
                    >
                      Open Assignments
                    </button>
                  )}
                </div>
                <div className="rounded-control border border-dashed border-student-border bg-student-canvas px-3 py-4 text-center text-xs text-student-muted">
                  No assignments from your teacher yet.
                </div>
              </div>
            )}
          </div>

          {/* Help & Learning Support Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsHelpOpen((prev) => !prev)}
              aria-label="Help & learning support"
              className="rounded-full p-1.5 text-student-sidebar-ink hover:bg-student-sidebar-hover hover:text-student-soft transition-colors cursor-pointer"
              title="Help & learning support"
            >
              <QuestionIcon className="h-6 w-6" />
            </button>

            {isHelpOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-card border border-student-border bg-student-card text-student-ink p-3.5 shadow-lg z-50 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-student-ink">German Language Lab</span>
                  <button
                    type="button"
                    onClick={() => setIsHelpOpen(false)}
                    className="text-[11px] font-semibold text-student-primary hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <p className="text-xs text-student-muted leading-relaxed">
                  Browse the 12 course folders in the left sidebar from Course Introduction through A1–C2 and Student Resources.
                </p>
              </div>
            )}
          </div>

          <div className="h-5 w-[1px] bg-student-sidebar-border" />

          {/* Student Profile & Station Info HoverCard */}
          <HoverCard>
            <HoverCardTrigger
              delay={10}
              closeDelay={100}
              render={
                <button
                  type="button"
                  className="flex h-9 w-9 items-center justify-center rounded-full ring-2 ring-white/15 hover:ring-student-soft/60 hover:shadow-xs transition-all cursor-pointer focus:outline-none"
                  title="Student Profile & Station Info"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarImage src="" alt={displayStudentId} />
                    <AvatarFallback className="bg-student-sidebar-active text-student-soft font-bold text-xs">
                      <User className="h-4.5 w-4.5" />
                    </AvatarFallback>
                  </Avatar>
                </button>
              }
            />
            <HoverCardContent align="end" className="flex w-64 flex-col gap-2.5 border-student-border bg-student-card text-student-ink">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src="" alt={displayStudentId} />
                  <AvatarFallback className="bg-student-primary text-white font-bold text-xs">
                    <User className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col min-w-0">
                  <div className="font-bold text-sm text-student-ink truncate">{displayStudentId}</div>
                  <div className="text-xs font-semibold text-student-primary bg-student-soft px-2 py-0.5 rounded-md w-fit mt-0.5">
                    {displaySystemNo}
                  </div>
                </div>
              </div>

              <div className="h-px bg-student-border my-0.5" />

              <div className="flex flex-col gap-1.5">
                {onExit && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onExit}
                    className="flex w-full items-center justify-center gap-2 h-8 px-2.5 text-xs text-student-ink hover:bg-student-soft hover:text-student-primary cursor-pointer text-center"
                  >
                    <ArrowLeft className="h-3.5 w-3.5 text-student-muted" />
                    <span>Exit Lab</span>
                  </Button>
                )}

                {onSignOut && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onSignOut}
                    className="flex w-full items-center justify-center gap-2 h-8 px-2.5 text-xs font-semibold text-red-600 border-red-200 bg-red-50/50 hover:bg-red-100 hover:text-red-700 cursor-pointer text-center"
                  >
                    <LogOut className="h-3.5 w-3.5 text-red-500" />
                    <span>Sign out</span>
                  </Button>
                )}
              </div>
            </HoverCardContent>
          </HoverCard>
        </div>
      </header>
      )}

      {/* ── BODY ROW: SIDEBAR + MAIN CONTENT AREA ─────────────────────────── */}
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <aside
          onMouseEnter={() => setIsSidebarExpanded(true)}
          onMouseLeave={() => setIsSidebarExpanded(false)}
          style={{
            width: isSidebarExpanded ? '288px' : '68px',
            minWidth: isSidebarExpanded ? '288px' : '68px',
          }}
          className="relative flex flex-col justify-between border-r border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink select-none shrink-0 h-full z-20 px-2.5 py-3 transition-[width,min-width] duration-300 ease-in-out overflow-x-hidden"
        >
          <div className="space-y-3 flex flex-col min-h-0 flex-1">
            {/* Primary Navigation */}
            <nav className="space-y-1 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUnitNotice(null);
                  setSelectedUnitId(null);
                  setSelectedModuleKey(null);
                  setSelectedSpaceId(GERMAN_COURSE_SPACES[0]?.id ?? '00_COURSE_INTRODUCTION');
                }}
                title="My dashboard"
                className="relative flex items-center h-10 w-full rounded-control transition-colors cursor-pointer bg-student-sidebar-active text-student-sidebar-ink font-semibold"
              >
                {isSidebarExpanded && (
                  <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                )}
                <div className="relative flex shrink-0 items-center justify-center h-10 w-10">
                  <LayoutDashboard className="h-5 w-5 text-student-soft" />
                </div>
                <span
                  className={`truncate text-sm font-semibold transition-all duration-200 ${
                    isSidebarExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                  }`}
                >
                  My dashboard
                </span>
              </button>
            </nav>

            {/* Syllabus Heading & Scrollable Folder List */}
            <div className="flex-1 min-h-0 flex flex-col pt-1">
              <div className="h-6 shrink-0 flex items-center px-1 overflow-hidden">
                <div
                  className={`flex w-full items-center justify-between text-[10px] font-semibold uppercase tracking-[0.08em] text-student-sidebar-muted transition-opacity duration-200 ${
                    isSidebarExpanded ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  <span>GERMAN SYLLABUS</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-student-sidebar-muted">
                    {GERMAN_COURSE_SPACES.length} folders
                  </span>
                </div>
              </div>

              <div className="sidebar-scroll flex-1 min-h-0 overflow-y-auto space-y-1 pr-0.5 overflow-x-hidden">
                {GERMAN_COURSE_SPACES.map((space) => {
                  const isActive = space.id === currentSpace.id;
                  const Icon = getGermanSpaceIcon(space.iconKey);
                  return (
                    <button
                      key={space.id}
                      type="button"
                      title={space.displayName}
                      onClick={() => {
                        setSelectedSpaceId(space.id);
                        setSelectedModuleKey(null);
                        setSelectedUnitId(null);
                        setUnitNotice(null);
                      }}
                      className={`relative flex items-center h-10 w-full rounded-control transition-colors text-left cursor-pointer ${
                        isActive
                          ? 'bg-student-sidebar-active text-student-sidebar-ink font-semibold'
                          : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink font-medium'
                      }`}
                    >
                      {isActive && isSidebarExpanded && (
                        <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                      )}
                      <div className="relative flex shrink-0 items-center justify-center h-10 w-10">
                        <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-student-soft' : ''}`} />
                      </div>
                      <div
                        className={`flex flex-1 items-center justify-between min-w-0 pr-2 transition-all duration-200 ${
                          isSidebarExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
                        }`}
                      >
                        <span className="truncate text-[13px] font-medium">{space.sidebarLabel}</span>
                        <span className={`text-[11px] font-bold shrink-0 ml-1.5 ${isActive ? 'text-student-soft' : 'text-student-sidebar-muted'}`}>
                          {space.units.length}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Bottom Learner Support Card */}
          <div className="pt-2 shrink-0 space-y-1.5 border-t border-student-sidebar-border">
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                isSidebarExpanded ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
              }`}
            >
              <div className="w-[262px] rounded-control border border-white/10 bg-student-sidebar-active/90 p-2.5">
                <div className="flex items-center gap-2 text-xs font-bold text-student-soft">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-student-soft" />
                  <span className="truncate">Kleine Schritte, großer Fortschritt.</span>
                </div>
                <p className="mt-1 text-[11px] text-student-sidebar-muted leading-snug">
                  A little German every day goes a long way.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* ── MAIN CONTENT AREA (DASHBOARD) ─────────────────────────────────── */}
        <div className="flex flex-1 flex-col min-h-0 overflow-hidden h-full bg-student-canvas">
          {/* Breadcrumbs */}
          {!desktopChrome && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4 pb-1 shrink-0 select-none">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink
                    onClick={() => {
                      setSelectedSpaceId(GERMAN_COURSE_SPACES[0]?.id ?? '00_COURSE_INTRODUCTION');
                      setSelectedModuleKey(null);
                      setSelectedUnitId(null);
                      setUnitNotice(null);
                    }}
                    className="font-medium text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                  >
                    GERMAN_LANGUAGE_COURSE
                  </BreadcrumbLink>
                </BreadcrumbItem>

                <BreadcrumbSeparator />

                <BreadcrumbItem>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <button
                          type="button"
                          className="flex h-5 w-5 items-center justify-center rounded text-student-muted hover:bg-slate-100 hover:text-student-ink cursor-pointer"
                          title="Jump to any German course folder"
                        >
                          <BreadcrumbEllipsis />
                          <span className="sr-only">Toggle German syllabus folders</span>
                        </button>
                      }
                    />
                    <DropdownMenuContent align="start">
                      <DropdownMenuGroup>
                        {GERMAN_COURSE_SPACES.map((space) => (
                          <DropdownMenuItem
                            key={space.id}
                            onClick={() => {
                              setSelectedSpaceId(space.id);
                              setSelectedModuleKey(null);
                              setSelectedUnitId(null);
                              setUnitNotice(null);
                            }}
                          >
                            {space.folderName}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </BreadcrumbItem>

                <BreadcrumbSeparator />

                <BreadcrumbItem>
                  {activeUnit ? (
                    <BreadcrumbLink
                      onClick={() => {
                        setSelectedUnitId(null);
                        setUnitNotice(null);
                      }}
                      className="font-medium text-student-muted hover:text-student-primary transition-colors cursor-pointer"
                    >
                      {currentSpace.displayName} ({currentSpace.folderName})
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="font-semibold text-student-ink">
                      {currentSpace.displayName} ({currentSpace.folderName})
                    </BreadcrumbPage>
                  )}
                </BreadcrumbItem>

                {activeUnit && (
                  <>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="font-semibold text-student-ink">
                        {activeUnitContent?.title ?? activeUnit.displayName}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          )}

          <main
            ref={mainRef}
            className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col justify-start gap-5 sm:gap-6 bg-student-canvas"
          >
            {activeUnit && isStructuredUnit ? (
              <GermanStructuredLessonView
                lessonKey={activeUnit.id}
                spaceTitle={currentSpace.displayName}
                moduleTitle={activeUnit.moduleTitle}
                contentLang={contentLang}
                onContentLangChange={setContentLang}
                lessonProgress={progressData?.lessons[activeUnit.id]}
                hasPrev={activeUnitIndex > 0}
                hasNext={activeUnitIndex >= 0 && activeUnitIndex < currentSpace.units.length - 1}
                onBackToModule={() => setSelectedUnitId(null)}
                onPrevLesson={() => {
                  if (activeUnitIndex > 0) handleUnitClick(currentSpace.units[activeUnitIndex - 1]);
                }}
                onNextLesson={() => {
                  if (activeUnitIndex >= 0 && activeUnitIndex < currentSpace.units.length - 1) {
                    handleUnitClick(currentSpace.units[activeUnitIndex + 1]);
                  }
                }}
              />
            ) : activeUnitContent ? (
              <div
                className={
                  activeUnitContent.courseOverview ||
                  activeUnitContent.alphabetWidget ||
                  activeUnitContent.greetingsLesson ||
                  activeUnitContent.selfIntroLesson ||
                  activeUnitContent.numbersLesson ||
                  activeUnitContent.nounsLesson
                    ? 'w-full space-y-5'
                    : 'max-w-6xl w-full space-y-5'
                }
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedUnitId(null)}
                    className="inline-flex items-center gap-2 rounded-xl border border-student-border bg-white px-3.5 py-2 text-xs font-semibold text-student-ink hover:border-student-primary/40 hover:text-student-primary transition-colors shadow-card cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to {currentSpace.displayName}</span>
                  </button>

                  <div className="flex items-center gap-2 flex-wrap">
                  {activeUnit && (
                    <button
                      type="button"
                      disabled={legacyCompleteMutation.isPending}
                      onClick={() => legacyCompleteMutation.mutate(activeUnit.lessonId ?? activeUnit.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                        progressData?.lessons[activeUnit.id]?.status === 'COMPLETED'
                          ? 'border border-emerald-300 bg-emerald-50 text-emerald-900'
                          : 'bg-student-primary text-white hover:bg-student-primary-hover shadow-card'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {legacyCompleteMutation.isPending
                          ? 'Saving...'
                          : progressData?.lessons[activeUnit.id]?.status === 'COMPLETED'
                            ? 'Completed'
                            : 'Mark as Complete'}
                      </span>
                    </button>
                  )}

                  {activeUnitContent.paragraphsHi && (
                    <div className="inline-flex items-center rounded-xl border border-student-border bg-white p-1 shadow-card">
                      {(
                        [
                          { id: 'en', label: 'English' },
                          { id: 'hi', label: 'हिन्दी' },
                          { id: 'both', label: 'Bilingual' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setContentLang(tab.id)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            contentLang === tab.id
                              ? 'bg-student-primary text-white shadow-card'
                              : 'text-student-muted hover:text-student-ink'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  )}
                  </div>
                </div>

                <div
                  className={
                    activeUnitContent.infobox || activeUnitContent.courseOverview
                      ? 'grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start'
                      : 'space-y-6'
                  }
                >
                  {/* Left Column: Lesson Paragraphs + Visuals */}
                  <div className="space-y-6">
                    <article className="rounded-card border border-student-border bg-white p-7 sm:p-8 shadow-card space-y-5 overflow-hidden">
                      <div
                        className={`relative -mx-7 -mt-7 sm:-mx-8 sm:-mt-8 px-7 pt-7 pb-6 sm:px-8 sm:pt-8 sm:pb-8 border-b border-student-border overflow-hidden ${
                          activeUnitContent.headerBg ? 'min-h-[170px] flex flex-col justify-center' : ''
                        }`}
                        style={
                          activeUnitContent.headerBg
                            ? {
                                backgroundImage: `url(${activeUnitContent.headerBg})`,
                                backgroundSize: '100% auto',
                                backgroundPosition: 'bottom center',
                                backgroundRepeat: 'no-repeat',
                              }
                            : undefined
                        }
                      >
                        {activeUnitContent.headerBg && (
                          <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/70 to-white/30 pointer-events-none" />
                        )}
                        <div className="relative z-10 space-y-1.5">
                          <span className="inline-flex items-center rounded-full bg-student-soft px-2.5 py-0.5 text-[11px] font-bold text-student-primary">
                            {currentSpace.displayName}
                          </span>
                          <h1 className="text-2xl font-bold tracking-tight text-student-ink">
                            {contentLang === 'hi' && activeUnitContent.titleHi
                              ? activeUnitContent.titleHi
                              : activeUnitContent.title}
                          </h1>
                          {contentLang === 'both' && activeUnitContent.titleHi && (
                            <p className="text-base font-semibold text-student-primary">
                              {activeUnitContent.titleHi}
                            </p>
                          )}
                          <p className="text-xs font-mono text-student-muted">
                            {activeUnitContent.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6 text-[15px] leading-relaxed text-student-ink">
                        {activeUnitContent.alphabetWidget && <GermanAlphabetWidget />}

                        {activeUnitContent.greetingsLesson && <GermanGreetingsLessonView />}

                        {activeUnitContent.selfIntroLesson && <GermanSelfIntroLessonView />}

                        {activeUnitContent.numbersLesson && <GermanNumbersLessonView />}

                        {activeUnitContent.nounsLesson && <GermanNounsLessonView />}

                        {activeUnitContent.courseOverview && (
                          <div className="space-y-6">
                            {/* Course Description */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">Course Description</h2>
                              <div className="space-y-2.5">
                                {activeUnitContent.courseOverview.description.map((p, i) => (
                                  <p key={i}>{p}</p>
                                ))}
                              </div>
                            </section>

                            {/* 01. Introduction to German */}
                            <section className="space-y-2.5 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.introSection.heading}
                              </h2>
                              {activeUnitContent.courseOverview.introSection.paragraphs.map(
                                (p, i) => (
                                  <p key={i}>{p}</p>
                                )
                              )}
                            </section>

                            {/* 02. Course Objectives */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.objectivesSection.heading}
                              </h2>
                              <p className="text-sm text-student-muted">
                                {activeUnitContent.courseOverview.objectivesSection.intro}
                              </p>
                              <ol className="list-decimal list-inside grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                {activeUnitContent.courseOverview.objectivesSection.items.map(
                                  (item, i) => (
                                    <li
                                      key={i}
                                      className="rounded-xl border border-student-border bg-student-canvas px-3.5 py-2.5 text-student-ink"
                                    >
                                      {item}
                                    </li>
                                  )
                                )}
                              </ol>
                            </section>

                            {/* 03. Course Structure */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.structureSection.heading}
                              </h2>
                              <div className="overflow-x-auto rounded-2xl border border-student-border">
                                <table className="w-full text-left text-sm">
                                  <thead className="bg-student-soft text-student-ink text-xs font-bold uppercase">
                                    <tr>
                                      <th className="px-4 py-3">Level</th>
                                      <th className="px-4 py-3">Proficiency</th>
                                      <th className="px-4 py-3">Learning Focus</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-student-border bg-white">
                                    {activeUnitContent.courseOverview.structureSection.rows.map(
                                      (row) => (
                                        <tr key={row.level}>
                                          <td className="px-4 py-2.5 font-bold text-student-primary">
                                            {row.level}
                                          </td>
                                          <td className="px-4 py-2.5 font-semibold text-student-ink">
                                            {row.proficiency}
                                          </td>
                                          <td className="px-4 py-2.5 text-student-muted">
                                            {row.focus}
                                          </td>
                                        </tr>
                                      )
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </section>

                            {/* 04. Learning Components */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.componentsSection.heading}
                              </h2>
                              <p className="text-sm text-student-muted">
                                {activeUnitContent.courseOverview.componentsSection.intro}
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {activeUnitContent.courseOverview.componentsSection.items.map(
                                  (comp, i) => (
                                    <div
                                      key={i}
                                      className="rounded-2xl border border-student-border bg-student-canvas p-4 space-y-1"
                                    >
                                      <div className="text-sm font-bold text-student-primary">
                                        {comp.title}
                                      </div>
                                      <p className="text-xs text-student-muted leading-relaxed">
                                        {comp.description}
                                      </p>
                                    </div>
                                  )
                                )}
                              </div>
                            </section>

                            {/* 05. Teaching and Learning Methodology */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.methodologySection.heading}
                              </h2>
                              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                {activeUnitContent.courseOverview.methodologySection.items.map(
                                  (item, i) => (
                                    <li
                                      key={i}
                                      className="flex items-start gap-2 rounded-xl border border-student-border bg-student-canvas px-3.5 py-2.5"
                                    >
                                      <CheckCircle2 className="h-4 w-4 text-student-primary shrink-0 mt-0.5" />
                                      <span>{item}</span>
                                    </li>
                                  )
                                )}
                              </ul>
                            </section>

                            {/* 06. Assessment and Evaluation */}
                            <section className="space-y-3 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.assessmentSection.heading}
                              </h2>
                              <div className="overflow-x-auto rounded-2xl border border-student-border">
                                <table className="w-full text-left text-sm">
                                  <thead className="bg-student-soft text-student-ink text-xs font-bold uppercase">
                                    <tr>
                                      <th className="px-4 py-3">Assessment</th>
                                      <th className="px-4 py-3">Evaluation Area</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-student-border bg-white">
                                    {activeUnitContent.courseOverview.assessmentSection.rows.map(
                                      (row) => (
                                        <tr key={row.assessment}>
                                          <td className="px-4 py-2.5 font-semibold text-student-ink">
                                            {row.assessment}
                                          </td>
                                          <td className="px-4 py-2.5 text-student-muted">{row.area}</td>
                                        </tr>
                                      )
                                    )}
                                  </tbody>
                                </table>
                              </div>
                            </section>

                            {/* 07. Learning Outcomes */}
                            <section className="space-y-2.5 pb-5 border-b border-student-border">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.outcomesSection.heading}
                              </h2>
                              <p>{activeUnitContent.courseOverview.outcomesSection.text}</p>
                            </section>

                            {/* 08. Learning Path */}
                            <section className="space-y-3">
                              <h2 className="text-lg font-bold text-student-ink">
                                {activeUnitContent.courseOverview.learningPathSection.heading}
                              </h2>
                              <div className="rounded-2xl border border-student-border bg-student-canvas p-4 space-y-2.5">
                                <div className="text-xs font-bold uppercase tracking-wider text-student-muted">
                                  {activeUnitContent.courseOverview.learningPathSection.label}
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                  {activeUnitContent.courseOverview.learningPathSection.steps.map(
                                    (step, idx, arr) => (
                                      <div key={step} className="flex items-center gap-2">
                                        <span className="rounded-lg bg-student-soft px-3 py-1.5 text-xs font-bold text-student-primary">
                                          {step}
                                        </span>
                                        {idx < arr.length - 1 && (
                                          <ArrowRight className="h-3.5 w-3.5 text-student-muted" />
                                        )}
                                      </div>
                                    )
                                  )}
                                </div>
                              </div>
                            </section>
                          </div>
                        )}

                        {activeUnitContent.whatIsGerman && (
                          <section className="space-y-4 pb-5 border-b border-student-border">
                            <h2 className="text-lg font-bold text-student-ink">
                              {activeUnitContent.whatIsGerman.heading}
                            </h2>
                            <div className="space-y-2.5">
                              {activeUnitContent.whatIsGerman.paragraphs.map((p, i) => (
                                <p key={i}>{p}</p>
                              ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 rounded-2xl border border-student-border bg-student-canvas p-4 text-xs">
                              {activeUnitContent.whatIsGerman.facts.map((fact, i) => (
                                <div key={i} className="flex flex-col">
                                  <span className="font-bold text-student-primary">{fact.label}</span>
                                  <span className="text-student-ink font-medium mt-0.5">
                                    {fact.value}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div className="rounded-2xl border border-student-border bg-student-canvas p-4 space-y-3">
                              <div className="text-sm font-bold text-student-ink">
                                {activeUnitContent.whatIsGerman.officialTitle}
                              </div>
                              <ol className="list-decimal list-inside grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-student-ink">
                                {activeUnitContent.whatIsGerman.officialCountries.map((c, i) => (
                                  <li key={i} className="font-medium">
                                    {c}
                                  </li>
                                ))}
                              </ol>
                              <p className="text-xs text-student-muted">
                                {activeUnitContent.whatIsGerman.officialFooter}
                              </p>

                              <div className="grid grid-cols-3 gap-3 pt-1">
                                {activeUnitContent.whatIsGerman.flags.map((flag, i) => (
                                  <div
                                    key={i}
                                    className="rounded-xl border border-student-border bg-white p-2 text-center space-y-1.5"
                                  >
                                    <img
                                      src={flag.src}
                                      alt={`Flag of ${flag.country}`}
                                      className="w-full h-auto aspect-[3/2] object-contain rounded"
                                    />
                                    <div className="text-[11px] font-bold text-student-ink">
                                      {flag.country}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </section>
                        )}

                        {activeUnitContent.whyLearnGerman && (
                          <section className="space-y-3 pb-5 border-b border-student-border">
                            <h2 className="text-lg font-bold text-student-ink">
                              {activeUnitContent.whyLearnGerman.heading}
                            </h2>
                            <p className="text-sm text-student-muted">
                              {activeUnitContent.whyLearnGerman.intro}
                            </p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                              {activeUnitContent.whyLearnGerman.reasons.map((r, i) => (
                                <li
                                  key={i}
                                  className="rounded-xl border border-student-border bg-student-canvas px-3.5 py-2.5"
                                >
                                  <span className="font-bold text-student-primary">{r.label}: </span>
                                  <span className="text-student-ink">{r.description}</span>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}

                        {contentLang === 'en' &&
                          activeUnitContent.paragraphs.map((paragraph, idx) => (
                            <p key={idx}>{paragraph}</p>
                          ))}

                        {contentLang === 'hi' &&
                          (activeUnitContent.paragraphsHi || activeUnitContent.paragraphs).map(
                            (paragraph, idx) => <p key={idx}>{paragraph}</p>
                          )}

                        {contentLang === 'both' &&
                          activeUnitContent.paragraphs.map((paragraph, idx) => (
                            <div
                              key={idx}
                              className="space-y-2 pb-4 border-b border-student-border last:border-b-0 last:pb-0"
                            >
                              <p>{paragraph}</p>
                              {activeUnitContent.paragraphsHi?.[idx] && (
                                <p className="text-[14.5px] text-student-muted bg-student-canvas rounded-xl px-4 py-3 border border-student-border">
                                  {activeUnitContent.paragraphsHi[idx]}
                                </p>
                              )}
                            </div>
                          ))}
                      </div>
                    </article>
                  </div>

                  {/* Right Column: Course Overview Sidebar / German Fact Infobox */}
                  {(activeUnitContent.infobox || activeUnitContent.courseOverview) && (
                    <aside className="space-y-4">
                      {activeUnitContent.courseOverview && (
                        <>
                          <figure className="rounded-card border border-student-border bg-white p-3.5 shadow-card space-y-2.5 overflow-hidden">
                            <div className="overflow-hidden rounded-xl bg-student-canvas border border-student-border">
                              <img
                                src={activeUnitContent.courseOverview.heroImage.src}
                                alt={activeUnitContent.courseOverview.heroImage.alt}
                                className="w-full h-auto block object-contain"
                              />
                            </div>
                            <figcaption className="text-xs font-semibold text-student-muted px-1 text-center">
                              {activeUnitContent.courseOverview.heroImage.caption}
                            </figcaption>
                          </figure>

                          <div className="rounded-card border border-student-border bg-white shadow-card overflow-hidden text-xs">
                            <div className="bg-student-soft px-5 py-3 border-b border-student-border">
                              <div className="text-sm font-bold text-student-ink">Course Summary</div>
                            </div>
                            <div className="divide-y divide-student-border px-5">
                              {activeUnitContent.courseOverview.meta.map((item) => (
                                <div
                                  key={item.label}
                                  className="py-3 grid grid-cols-[125px_1fr] gap-2.5"
                                >
                                  <div className="font-bold text-student-ink">{item.label}</div>
                                  <div className="font-semibold text-student-primary">{item.value}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </>
                      )}

                      {activeUnitContent.infobox &&
                        (contentLang === 'both'
                        ? [activeUnitContent.infobox.en, activeUnitContent.infobox.hi]
                        : [
                            contentLang === 'hi'
                              ? activeUnitContent.infobox.hi
                              : activeUnitContent.infobox.en,
                          ]
                      ).map((box, boxIdx) => (
                        <div
                          key={boxIdx}
                          className="rounded-card border border-student-border bg-white shadow-card overflow-hidden text-xs"
                        >
                          <div className="bg-student-soft px-5 py-3.5 border-b border-student-border text-center">
                            <div className="text-lg font-bold text-student-ink">{box.heading}</div>
                            <div className="text-xs font-semibold text-student-primary italic">
                              {box.subheading}
                            </div>
                          </div>

                          <div className="divide-y divide-student-border px-5">
                            {box.rows.map((row, rIdx) => (
                              <div key={rIdx} className="py-2.5 grid grid-cols-[110px_1fr] gap-2.5">
                                <div className="font-bold text-student-ink">{row.label}</div>
                                <div className="text-student-muted space-y-0.5">
                                  {row.values.map((val, vIdx) => (
                                    <div key={vIdx}>{val}</div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="bg-student-canvas px-5 py-2 border-y border-student-border text-center font-bold text-student-ink">
                            {box.officialHeading}
                          </div>

                          <div className="divide-y divide-student-border px-5">
                            {box.officialRows.map((row, rIdx) => (
                              <div key={rIdx} className="py-2.5 grid grid-cols-[110px_1fr] gap-2.5">
                                <div className="font-bold text-student-ink">{row.label}</div>
                                <div className="text-student-muted space-y-0.5">
                                  {row.values.map((val, vIdx) => (
                                    <div key={vIdx}>{val}</div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}

                      {activeUnitContent.whyLearnGerman?.sideImage && (
                        <figure className="rounded-card border border-student-border bg-white p-3.5 shadow-card space-y-2.5 overflow-hidden">
                          <div className="overflow-hidden rounded-xl bg-student-canvas border border-student-border">
                            <img
                              src={activeUnitContent.whyLearnGerman.sideImage.src}
                              alt={activeUnitContent.whyLearnGerman.sideImage.alt}
                              className="w-full h-auto block object-contain"
                            />
                          </div>
                          <figcaption className="text-xs font-semibold text-student-muted px-1 text-center">
                            {activeUnitContent.whyLearnGerman.sideImage.caption}
                          </figcaption>
                        </figure>
                      )}

                      {activeUnitContent.images &&
                        activeUnitContent.images.map((img, idx) => (
                          <figure
                            key={idx}
                            className="rounded-card border border-student-border bg-white p-3.5 shadow-card space-y-2.5 overflow-hidden"
                          >
                            <div className="overflow-hidden rounded-xl bg-student-canvas border border-student-border">
                              <img
                                src={img.src}
                                alt={img.alt}
                                className="w-full h-auto block object-contain"
                              />
                            </div>
                            <figcaption className="text-xs font-semibold text-student-muted px-1 text-center">
                              {img.caption}
                            </figcaption>
                          </figure>
                        ))}
                    </aside>
                  )}
                </div>
              </div>
            ) : (
              <>
            {/* Welcome Greeting Row */}
            <div className="flex items-center justify-between shrink-0 flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-student-ink">
                  Übung macht den Meister.
                </h1>
                <p className="mt-1 text-sm text-student-muted">
                  Welcome back, {displayStudentId}. Explore the German Language Course structure.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsCourseGuideOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2 text-xs font-bold text-student-primary hover:border-student-primary hover:bg-student-soft/40 transition-colors shadow-card cursor-pointer"
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Course Guide</span>
                </button>
                {currentSpace.tag && currentSpace.tag !== 'Course Guide' && (
                  <div className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2 shadow-card">
                    <GraduationCap className="h-4 w-4 text-student-primary" />
                    <span className="text-xs font-bold text-student-ink">{currentSpace.tag}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Pick Up Where You Left Off / Selected Level Card */}
            <div className="shrink-0 rounded-card border border-student-border bg-white p-6 shadow-card flex items-center justify-between relative overflow-hidden">
              <div className="space-y-2 flex-1 pr-6">
                <span className="text-xs font-extrabold uppercase tracking-wider text-student-primary">
                  SELECTED COURSE FOLDER
                </span>
                <div>
                  <h2 className="text-xl font-bold text-student-ink">
                    {currentSpace.displayName}
                  </h2>
                  <p className="text-xs text-student-muted mt-0.5">
                    {currentSpace.folderName} · {visibleModules.length || 1} module{visibleModules.length === 1 ? '' : 's'} · {levelTotal} lesson{levelTotal === 1 ? '' : 's'}
                  </p>
                </div>
                <p className="text-xs text-student-muted max-w-2xl">
                  {currentSpace.description}
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={currentSpace.units.length === 0}
                    onClick={() => {
                      const resume = progressData?.lastAccessedLesson;
                      if (resume && resume.levelKey === currentSpace.id) {
                        const found = currentSpace.units.find((u) => u.id === resume.lessonKey);
                        if (found) {
                          handleUnitClick(found);
                          return;
                        }
                      }
                      const firstIncomplete = currentSpace.units.find(
                        (u) => progressData?.lessons[u.id]?.status !== 'COMPLETED',
                      );
                      handleUnitClick(firstIncomplete ?? currentSpace.units[0]);
                    }}
                    className="flex items-center gap-2 rounded-xl bg-student-primary px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-student-primary-hover transition-all cursor-pointer disabled:opacity-40"
                  >
                    <span>
                      {progressData?.lastAccessedLesson?.levelKey === currentSpace.id
                        ? `Continue Learning: ${progressData.lastAccessedLesson.title}`
                        : currentSpace.units[0]
                          ? `Start ${currentSpace.units[0].displayName}`
                          : 'No lessons available'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  {progressData?.lastAccessedLesson && progressData.lastAccessedLesson.levelKey !== currentSpace.id && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = progressData.lastAccessedLesson!;
                        setSelectedSpaceId(target.levelKey);
                        setSelectedModuleKey(target.moduleKey);
                        setSelectedUnitId(target.lessonKey);
                      }}
                      className="flex items-center gap-1.5 rounded-xl border border-student-border bg-student-canvas px-4 py-2.5 text-xs font-bold text-student-ink hover:border-student-primary hover:text-student-primary transition-colors cursor-pointer"
                    >
                      <span>Resume: {progressData.lastAccessedLesson.title}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <span className="text-xs font-semibold text-student-muted">
                    {levelCompleted} / {levelTotal} completed
                  </span>
                </div>
              </div>
              <div className="hidden md:flex h-24 w-24 items-center justify-center rounded-2xl bg-student-soft text-student-primary shrink-0">
                <BookOpen className="h-10 w-10" />
              </div>
            </div>

            {/* Search German Curriculum Bar */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 rounded-xl border border-student-border bg-white px-4 py-2.5 shadow-card">
                <Search className="h-4 w-4 text-student-muted shrink-0" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search German grammar topics, lessons, or vocabulary across A1–B1..."
                  className="w-full bg-transparent text-xs text-student-ink placeholder:text-student-muted focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[11px] font-semibold text-student-primary hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
              {searchQuery.trim().length >= 2 && searchResultsQuery.data && (
                <div className="rounded-xl border border-student-border bg-white p-3 shadow-card space-y-1.5">
                  <div className="text-[11px] font-bold text-student-muted">
                    {searchResultsQuery.data.total} match{searchResultsQuery.data.total === 1 ? '' : 'es'} for &ldquo;{searchResultsQuery.data.query}&rdquo;
                  </div>
                  {searchResultsQuery.data.hits.length === 0 ? (
                    <p className="text-xs text-student-muted py-1">No matching German lessons or vocabulary found.</p>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-1.5">
                      {searchResultsQuery.data.hits.map((hit, i) => (
                        <button
                          key={`${hit.lessonKey}-${i}`}
                          type="button"
                          onClick={() => {
                            setSearchQuery('');
                            setSelectedSpaceId(hit.levelKey);
                            setSelectedModuleKey(null);
                            setSelectedUnitId(hit.lessonKey);
                          }}
                          className="flex flex-col items-start rounded-lg border border-student-border bg-student-canvas p-2.5 text-left hover:border-student-primary cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="rounded bg-student-soft px-1.5 py-0.5 text-[10px] font-bold text-student-primary">
                              {hit.cefr ?? hit.levelTitle}
                            </span>
                            <span className="text-xs font-bold text-student-ink">{hit.lessonTitle}</span>
                          </div>
                          <span className="mt-0.5 text-[11px] text-student-muted line-clamp-1">{hit.snippet}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {visibleModules.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedModuleKey(null)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    !selectedModuleKey
                      ? 'border-student-primary bg-student-primary text-white shadow-xs'
                      : 'border-student-border bg-white text-student-ink hover:border-student-primary/50'
                  }`}
                >
                  All Modules ({currentSpace.units.length})
                </button>
                {visibleModules.map((mod) => {
                  const modProg = progressData?.modules.find((m) => m.moduleKey === mod.key);
                  const active = selectedModuleKey === mod.key;
                  return (
                    <button
                      key={mod.key}
                      type="button"
                      onClick={() => setSelectedModuleKey(mod.key)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-student-primary bg-student-soft text-student-primary font-bold'
                          : 'border-student-border bg-white text-student-ink hover:border-student-primary/50'
                      }`}
                    >
                      <span>{mod.title}</span>
                      <span className="ml-1.5 text-[11px] opacity-75">
                        ({modProg ? `${modProg.completedLessons}/${mod.units.length}` : mod.units.length})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {unitNotice && (
              <div className="rounded-xl border border-student-primary/30 bg-student-soft px-4 py-3 text-xs font-semibold text-student-primary-hover flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{unitNotice}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setUnitNotice(null)}
                  className="text-[11px] font-bold underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Folder Units / Lessons List */}
            <div className="rounded-card border border-student-border bg-white p-6 shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-student-border pb-3 flex-wrap gap-2">
                <div>
                  <h3 className="text-base font-bold text-student-ink">
                    {activeModule ? activeModule.title : currentSpace.displayName} — Lessons ({displayedUnits.length})
                  </h3>
                  <p className="text-xs text-student-muted">
                    {activeModule?.description ?? (
                      <>
                        Folder: <span className="font-mono font-semibold">{currentSpace.folderName}/</span>
                      </>
                    )}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    levelPercent > 0
                      ? 'bg-student-soft text-student-primary'
                      : 'bg-student-canvas text-student-muted'
                  }`}
                >
                  {levelPercent}% Completed
                </span>
              </div>

              {displayedUnits.length === 0 ? (
                <ContentStatus
                  kind="empty"
                  title="No German lessons imported in this section yet"
                  detail="Select an available level or open Course Guide to view populated CEFR modules."
                  compact
                />
              ) : (
              <div className="space-y-2.5">
                {displayedUnits.map((unit) => {
                  const uProg = progressData?.lessons[unit.id];
                  const uStatus = uProg?.status ?? 'NOT_STARTED';
                  return (
                  <div
                    key={unit.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-student-border bg-student-canvas p-4 hover:border-student-primary/40 hover:bg-white transition-all"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            unit.type === 'exercise'
                              ? 'bg-amber-100 text-amber-800'
                              : unit.type === 'resource'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-student-soft text-student-primary'
                          }`}
                        >
                          {unit.cefr ?? unit.type}
                        </span>
                        {unit.moduleTitle && !activeModule ? (
                          <span className="rounded border border-student-border bg-white px-2 py-0.5 text-[10px] font-semibold text-student-muted">
                            {unit.moduleTitle}
                          </span>
                        ) : null}
                        <h4 className="text-sm font-bold text-student-ink">{unit.displayName}</h4>
                        {uStatus === 'COMPLETED' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Completed</span>
                          </span>
                        ) : uStatus === 'IN_PROGRESS' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                            <Clock className="h-3 w-3" />
                            <span>In Progress</span>
                          </span>
                        ) : null}
                      </div>
                      <p className="text-xs text-student-muted">
                        {unit.description ? unit.description : (
                          <span className="font-mono">{currentSpace.folderName}/{unit.folderName}/</span>
                        )}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleUnitClick(unit)}
                      className="shrink-0 flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-2 text-xs font-bold text-white hover:bg-student-primary-hover transition-all shadow-card cursor-pointer self-start sm:self-center"
                    >
                      <span>{uStatus === 'COMPLETED' ? 'Review lesson' : uStatus === 'IN_PROGRESS' ? 'Continue lesson' : 'Start lesson'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  );
                })}
              </div>
              )}
            </div>
              </>
            )}
          </main>
        </div>
      </div>

      <GermanCourseGuideModal
        open={isCourseGuideOpen}
        onClose={() => setIsCourseGuideOpen(false)}
        progress={progressData}
        onSelectLesson={(lvlKey, lessonKey) => {
          setSelectedSpaceId(lvlKey);
          setSelectedModuleKey(null);
          setSelectedUnitId(lessonKey);
        }}
      />
    </div>
  );
}
