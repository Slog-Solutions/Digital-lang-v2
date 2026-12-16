import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  BookOpenCheck,
  BookText,
  ChartNoAxesColumn,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  ClipboardList,
  FilePenLine,
  FileUser,
  GraduationCap,
  Headphones,
  Languages,
  LayoutDashboard,
  LogOut,
  Mic,
  MonitorCog,
  PenLine,
  School,
  SpellCheck,
  UserRoundCog,
  UsersRound,
  Video,
  X,
  type LucideIcon,
} from 'lucide-react';
import { create } from 'zustand';
import { useAuthStore } from '../stores/auth-store';
import { cn } from '@/lib/utils';
import { TRANSLATION_ENABLED } from '@/lib/features';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useStaffPortalTheme } from '@/components/layout/useStaffPortalTheme';
import { LabHeader } from '@/components/lab/LabHeader';
import { useLabStatus } from '@/features/lab/use-lab-status';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  teacherOnly?: boolean;
  matchPrefixes?: string[];
}

interface SubNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const WORKSPACE_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Lab control', icon: LayoutDashboard },
  { to: '/class-control', label: 'Class control', icon: MonitorCog },
  { to: '/classes', label: 'My classes', icon: School, teacherOnly: true, matchPrefixes: ['/classes'] },
  { to: '/sessions', label: 'Sessions', icon: UsersRound, matchPrefixes: ['/sessions'] },
];

const TEACHING_NAV: NavItem[] = [
  { to: '/pronunciation', label: 'Pronunciation', icon: Mic, matchPrefixes: ['/pronunciation', '/pronunciation-tests'] },
  { to: '/study-library', label: 'Study library', icon: BookOpen },
  { to: '/content-exercises', label: 'Content exercises', icon: BookOpenCheck, matchPrefixes: ['/content-exercises'] },
  { to: '/recordings', label: 'Recordings', icon: Video },
  ...(TRANSLATION_ENABLED ? [{ to: '/speech-translation', label: 'Speech translation', icon: Languages }] : []),
];

const ASSIGNMENT_SUBMENU: SubNavItem[] = [
  { to: '/assignments/vocabulary', label: 'Vocabulary test', icon: SpellCheck },
  { to: '/assignments/writing', label: 'Writing test', icon: PenLine },
  { to: '/assignments/listening', label: 'Listening test', icon: Headphones },
  { to: '/assignments/reading', label: 'Reading test', icon: BookText },
];

const ASSESSMENT_NAV: NavItem[] = [
  { to: '/gradebook', label: 'Gradebook', icon: ClipboardList },
  { to: '/student-reports', label: 'Student reports', icon: FileUser, matchPrefixes: ['/student-reports'] },
  { to: '/reports', label: 'Reports', icon: ChartNoAxesColumn },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/batches', label: 'Batches', icon: GraduationCap, matchPrefixes: ['/admin/batches'] },
  { to: '/admin/users', label: 'Users', icon: UserRoundCog },
];

const COLLAPSE_KEY = 'lab.sidebar.collapsed';

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(COLLAPSE_KEY) === '1';
  } catch {
    return false;
  }
}

function initials(name: string | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase();
}

function resolvePageTitle(pathname: string): string {
  if (pathname.startsWith('/dashboard')) return 'Lab control';
  if (pathname.startsWith('/class-control')) return 'Class control';
  if (pathname.startsWith('/classes')) return 'My classes';
  if (pathname.startsWith('/sessions')) return 'Sessions';
  if (pathname.startsWith('/pronunciation')) return 'Pronunciation';
  if (pathname.startsWith('/study-library')) return 'Study library';
  if (pathname.startsWith('/content-exercises')) return 'Content exercises';
  if (pathname.startsWith('/recordings')) return 'Recordings';
  if (pathname.startsWith('/speech-translation')) return 'Speech translation';
  if (pathname.startsWith('/assignments/vocabulary')) return 'Vocabulary test';
  if (pathname.startsWith('/assignments/writing')) return 'Writing test';
  if (pathname.startsWith('/assignments/listening')) return 'Listening test';
  if (pathname.startsWith('/assignments/reading')) return 'Reading test';
  if (pathname.startsWith('/assignments')) return 'Assignments';
  if (pathname.startsWith('/tests/live')) return 'Live test';
  if (pathname.startsWith('/gradebook')) return 'Gradebook';
  if (pathname.startsWith('/student-reports')) return 'Student reports';
  if (pathname.startsWith('/reports')) return 'Reports';
  if (pathname.startsWith('/admin/batches')) return 'Batches';
  if (pathname.startsWith('/admin/users')) return 'Users';
  if (pathname.startsWith('/exercises')) return 'Exercises';
  return 'Lab control';
}

/** Shared trigger so LabHeader on `/dashboard` can open LabOverviewPage's connection drawer cleanly. */
export const useLabConnectionDrawerStore = create<{
  handler: (() => void) | null;
  setHandler: (fn: (() => void) | null) => void;
}>((set) => ({
  handler: null,
  setHandler: (handler) => set({ handler }),
}));

/**
 * Staff console shell for Teachers and Administrators:
 * deep pine navigation rail (`#0B322B`) with ivory Speaking Book identity,
 * collapsible icon rail on desktop (`>= 1001px`), drawer on smaller viewports,
 * expandable Assignments submenu, bottom account dropdown, and minimal header.
 */
export function TeacherLayout() {
  useStaffPortalTheme();

  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const isAdmin = user?.role === 'ADMIN';
  const location = useLocation();
  const navigate = useNavigate();
  const lab = useLabStatus();
  const dashboardConnectionHandler = useLabConnectionDrawerStore((s) => s.handler);

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1001px)').matches
      : true,
  );
  const [assignmentsOpen, setAssignmentsOpen] = useState(() => location.pathname.startsWith('/assignments'));
  const [assignmentsPopoverOpen, setAssignmentsPopoverOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [tooltip, setTooltip] = useState<{ label: string; top: number; left: number } | null>(null);

  const assignmentsBtnRef = useRef<HTMLButtonElement>(null);
  const assignmentsPopoverRef = useRef<HTMLDivElement>(null);
  const profileBtnRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const mobileCloseRef = useRef<HTMLButtonElement>(null);
  const lastAssignRouteRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 1001px)');
    const onChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
      setMobileOpen(false);
      setAssignmentsPopoverOpen(false);
      setTooltip(null);
    };
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAssignmentsPopoverOpen(false);
    setProfileMenuOpen(false);
    setTooltip(null);
    if (location.pathname.startsWith('/assignments')) {
      setAssignmentsOpen(true);
    }
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    mobileCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  useEffect(() => {
    if (!assignmentsPopoverOpen && !profileMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        assignmentsPopoverOpen &&
        !assignmentsPopoverRef.current?.contains(target) &&
        !assignmentsBtnRef.current?.contains(target)
      ) {
        setAssignmentsPopoverOpen(false);
      }
      if (
        profileMenuOpen &&
        !profileMenuRef.current?.contains(target) &&
        !profileBtnRef.current?.contains(target)
      ) {
        setProfileMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (assignmentsPopoverOpen) {
          setAssignmentsPopoverOpen(false);
          assignmentsBtnRef.current?.focus();
        }
        if (profileMenuOpen) {
          setProfileMenuOpen(false);
          profileBtnRef.current?.focus();
        }
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [assignmentsPopoverOpen, profileMenuOpen]);

  const rail = isDesktop && collapsed;

  function toggleSidebar(): void {
    setTooltip(null);
    setAssignmentsPopoverOpen(false);
    setProfileMenuOpen(false);
    if (isDesktop) {
      setCollapsed((prev) => {
        const next = !prev;
        try {
          localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
        } catch {
          // Storage unavailable — preference stays in memory.
        }
        return next;
      });
    } else {
      setMobileOpen((v) => !v);
    }
  }

  function showNavTooltip(el: HTMLElement, label: string): void {
    if (!rail) return;
    const rect = el.getBoundingClientRect();
    setTooltip({
      label,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  }

  function clearNavTooltip(): void {
    setTooltip(null);
  }

  const isRouteActive = (item: NavItem) => {
    if (location.pathname === item.to) return true;
    return item.matchPrefixes?.some((p) => location.pathname.startsWith(p)) ?? false;
  };

  const renderItems = (items: NavItem[]) =>
    items
      .filter((item) => !item.teacherOnly || !isAdmin)
      .map((item) => {
        const Icon = item.icon;
        const active = isRouteActive(item);
        return (
          <NavLink
            key={item.to}
            to={item.to}
            aria-label={item.label}
            title={rail ? item.label : undefined}
            onMouseEnter={(e) => showNavTooltip(e.currentTarget, item.label)}
            onMouseLeave={clearNavTooltip}
            onFocus={(e) => showNavTooltip(e.currentTarget, item.label)}
            onBlur={clearNavTooltip}
            className={cn(
              'flex min-h-[var(--lab-nav-h)] items-center gap-[12px] rounded-[7px] px-[13px] text-[13.5px] min-[1470px]:text-[14.5px] min-[1750px]:text-[15px] min-[1001px]:max-[1200px]:gap-[9px] min-[1001px]:max-[1200px]:px-[10px] min-[1001px]:max-[1200px]:text-[13px] whitespace-nowrap transition-colors duration-150',
              rail && 'justify-center px-0',
              active
                ? 'bg-[#235445] font-[605] text-white'
                : 'font-[460] text-[#D1DFD9] hover:bg-white/[0.06] hover:text-white',
            )}
          >
            <Icon
              className={cn(
                'shrink-0 stroke-[1.75]',
                rail ? 'h-[19px] w-[19px]' : 'h-[17.5px] w-[17.5px] min-[1750px]:h-[19px] min-[1750px]:w-[19px]',
                active ? 'text-[#A3EBC6]' : 'text-[#A9C4B9]',
              )}
              aria-hidden
            />
            <span className={cn('truncate', rail && 'sr-only')}>{item.label}</span>
          </NavLink>
        );
      });

  const sectionTitle = (text: string, first = false) =>
    rail ? (
      first ? null : <div className="mx-[6px] my-[12px] h-px bg-white/15" aria-hidden />
    ) : (
      <h3
        className={cn(
          'flex items-end px-[13px] pb-[6px] text-[10px] min-[1470px]:text-[10.8px] leading-none font-[625] uppercase tracking-[0.115em] text-[#8EB1A6] min-[1001px]:max-[1200px]:px-[10px]',
          first ? 'h-[var(--lab-first-sec-h)]' : 'h-[var(--lab-section-h)]',
        )}
      >
        {text}
      </h3>
    );

  const isDashboard = location.pathname === '/dashboard';
  const isClassControl = location.pathname === '/class-control';
  const assignmentsActive = location.pathname.startsWith('/assignments');
  const pageTitle = resolvePageTitle(location.pathname);

  const assignmentsPopoverPos = (() => {
    if (!assignmentsPopoverOpen || !assignmentsBtnRef.current) return { top: 260, left: 82 };
    const r = assignmentsBtnRef.current.getBoundingClientRect();
    return {
      top: Math.max(8, Math.min(window.innerHeight - 230, r.top)),
      left: r.right + 8,
    };
  })();

  const profileMenuPos = (() => {
    if (!profileMenuOpen || !profileBtnRef.current) return { bottom: 68, left: 13 };
    const r = profileBtnRef.current.getBoundingClientRect();
    return rail
      ? { bottom: Math.max(12, window.innerHeight - r.bottom), left: r.right + 8 }
      : { bottom: window.innerHeight - r.top + 8, left: Math.max(10, r.left) };
  })();

  return (
    <div className={cn('staff-shell dll-dashboard-enter min-h-screen bg-background text-foreground', rail && 'staff-rail-collapsed')}>
      <a
        href="#staff-main"
        className="fixed left-3 top-3 z-[99] -translate-y-[180%] rounded-[6px] bg-white px-2.5 py-2 text-[13px] font-medium text-[#0B473B] transition-transform focus:translate-y-0"
      >
        Skip to {pageTitle.toLowerCase()}
      </a>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[17] bg-[#001914]/40 min-[1001px]:hidden"
        />
      )}

      {/* Left Deep Pine Sidebar Rail */}
      <aside
        id="staff-sidebar"
        aria-label="Digital Language Lab"
        className={cn(
          'staff-rail lab-rail fixed inset-y-0 left-0 z-[18] flex flex-col overflow-hidden print:hidden',
          isDesktop ? 'translate-x-0' : mobileOpen ? 'translate-x-0 visible' : '-translate-x-[101%] invisible',
        )}
      >
        <div
          className={cn(
            'flex h-[var(--lab-top-h)] shrink-0 items-center',
            rail ? 'justify-center px-0' : 'px-[21px] min-[1750px]:px-[24px]',
          )}
        >
          {rail ? (
            <NavLink
              to="/dashboard"
              aria-label="Digital Language Lab — Lab control"
              className="flex h-[38px] w-[38px] items-center justify-center rounded-[7px]"
            >
              <BrandLogo variant="symbol" theme="dark" size="medium" decorative className="h-[38px] w-[38px]" />
            </NavLink>
          ) : (
            <NavLink to="/dashboard" aria-label="Digital Language Lab — Lab control" className="flex min-w-0 flex-1 items-center rounded-[7px]">
              <BrandLogo
                variant="horizontal"
                theme="dark"
                size="medium"
                decorative
                className="w-full max-w-[230px] max-[1000px]:w-[77%]"
              />
            </NavLink>
          )}
          <button
            ref={mobileCloseRef}
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="ml-auto inline-flex rounded-[7px] p-2 text-[#D1DFD9] transition-colors duration-150 hover:bg-white/[0.06] hover:text-white min-[1001px]:hidden"
          >
            <X className="h-[18px] w-[18px] stroke-[1.75]" aria-hidden />
          </button>
        </div>

        <nav
          id="navList"
          aria-label="Main"
          className={cn(
            'lab-nav-scroll flex-1 overflow-y-auto pb-3',
            rail ? 'px-[12px]' : 'px-[13px] min-[1001px]:max-[1200px]:px-[9px]',
          )}
        >
          <div className="flex flex-col gap-[1px]">
            {sectionTitle('Workspace', true)}
            {renderItems(WORKSPACE_NAV)}
          </div>

          <div className="flex flex-col gap-[1px]">
            {sectionTitle('Teaching')}
            {renderItems(TEACHING_NAV)}

            <button
              ref={assignmentsBtnRef}
              type="button"
              aria-label="Assignments"
              title={rail ? 'Assignments' : undefined}
              aria-expanded={rail ? assignmentsPopoverOpen : assignmentsOpen}
              aria-haspopup={rail ? 'menu' : undefined}
              onMouseEnter={(e) => showNavTooltip(e.currentTarget, 'Assignments')}
              onMouseLeave={clearNavTooltip}
              onFocus={(e) => showNavTooltip(e.currentTarget, 'Assignments')}
              onBlur={clearNavTooltip}
              onClick={() => {
                if (rail) {
                  setAssignmentsPopoverOpen((v) => !v);
                } else {
                  setAssignmentsOpen((v) => !v);
                }
              }}
              className={cn(
                'flex min-h-[var(--lab-nav-h)] items-center gap-[12px] rounded-[7px] px-[13px] text-left text-[13.5px] min-[1470px]:text-[14.5px] min-[1750px]:text-[15px] min-[1001px]:max-[1200px]:gap-[9px] min-[1001px]:max-[1200px]:px-[10px] min-[1001px]:max-[1200px]:text-[13px] whitespace-nowrap transition-colors duration-150',
                rail && 'justify-center px-0',
                assignmentsActive && rail
                  ? 'bg-[#235445] font-[605] text-white'
                  : 'font-[460] text-[#D1DFD9] hover:bg-white/[0.06] hover:text-white',
              )}
            >
              <FilePenLine
                className={cn(
                  'shrink-0 stroke-[1.75]',
                  rail ? 'h-[19px] w-[19px]' : 'h-[17.5px] w-[17.5px] min-[1750px]:h-[19px] min-[1750px]:w-[19px]',
                  assignmentsActive && rail ? 'text-[#A3EBC6]' : 'text-[#A9C4B9]',
                )}
                aria-hidden
              />
              <span className={cn('truncate', rail && 'sr-only')}>Assignments</span>
              {!rail && (
                <span className="ml-auto flex text-[#A9C4B9]" aria-hidden>
                  {assignmentsOpen ? (
                    <ChevronDown className="h-[14px] w-[14px] stroke-[1.75]" />
                  ) : (
                    <ChevronRight className="h-[14px] w-[14px] stroke-[1.75]" />
                  )}
                </span>
              )}
            </button>

            {!rail && assignmentsOpen && (
              <div className="flex flex-col gap-[1px]">
                {ASSIGNMENT_SUBMENU.map((sub, idx) => (
                  <NavLink
                    key={sub.to}
                    ref={idx === ASSIGNMENT_SUBMENU.length - 1 ? lastAssignRouteRef : undefined}
                    to={sub.to}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[33px] items-center rounded-[7px] pl-[43px] pr-[13px] text-[13px] whitespace-nowrap transition-colors duration-150',
                        isActive
                          ? 'bg-[#235445] font-[605] text-white'
                          : 'font-[460] text-[#D1DFD9] hover:bg-white/[0.06] hover:text-white',
                      )
                    }
                  >
                    {sub.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-[1px]">
            {sectionTitle('Assessment')}
            {renderItems(ASSESSMENT_NAV)}
          </div>

          {isAdmin && (
            <div className="flex flex-col gap-[1px]">
              {sectionTitle('Administration')}
              {renderItems(ADMIN_NAV)}
            </div>
          )}
        </nav>

        {/* Bottom Profile Section */}
        <div
          className={cn(
            'shrink-0 border-t border-white/[0.11] px-[13px] py-[var(--lab-profile-py)]',
            'min-[1001px]:max-[1200px]:px-[6px]',
          )}
        >
          <button
            ref={profileBtnRef}
            type="button"
            aria-label={`Account menu for ${user?.fullName ?? 'Staff user'}`}
            title={rail ? `${user?.fullName ?? 'Account'} (${isAdmin ? 'Administrator' : 'Teacher'})` : undefined}
            aria-haspopup="menu"
            aria-expanded={profileMenuOpen}
            onMouseEnter={(e) => showNavTooltip(e.currentTarget, user?.fullName ?? 'Account')}
            onMouseLeave={clearNavTooltip}
            onFocus={(e) => showNavTooltip(e.currentTarget, user?.fullName ?? 'Account')}
            onBlur={clearNavTooltip}
            onClick={() => setProfileMenuOpen((v) => !v)}
            className={cn(
              'flex w-full items-center gap-[10px] rounded-[8px] px-[6px] py-[7px] text-left transition-colors duration-150 hover:bg-white/[0.06]',
              rail && 'justify-center px-0',
            )}
          >
            <span
              className="inline-grid h-[35px] w-[35px] shrink-0 place-items-center rounded-full bg-[#D8E8DD] text-[12px] font-semibold tracking-[0.005em] text-[#163E34]"
              aria-hidden
            >
              {initials(user?.fullName)}
            </span>
            <span className={cn('min-w-0 flex-1', rail && 'sr-only')}>
              <strong className="block truncate text-[13px] min-[1470px]:text-[14px] font-semibold tracking-[-0.015em] text-[#F8F7EE]">
                {user?.fullName ?? 'Staff User'}
              </strong>
              <small className="mt-[2px] block truncate text-[11.5px] min-[1470px]:text-[13px] text-[#A3BEB4]">
                {isAdmin ? 'Administrator' : 'Teacher'}
              </small>
            </span>
            {!rail && <ChevronsUpDown className="ml-auto h-[16px] w-[16px] shrink-0 stroke-[1.75] text-[#BAD2C9]" aria-hidden />}
          </button>
        </div>
      </aside>

      {/* Accessible Collapsed Navigation Tooltip */}
      {rail && tooltip && (
        <div
          role="tooltip"
          className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-[6px] bg-[#113E33] px-2.5 py-1.5 text-[12px] font-medium text-white shadow-[0_6px_20px_rgba(8,40,27,0.22)]"
          style={{ top: tooltip.top, left: tooltip.left }}
        >
          {tooltip.label}
        </div>
      )}

      {/* Collapsed Assignments Popover */}
      {rail && assignmentsPopoverOpen && (
        <div
          ref={assignmentsPopoverRef}
          role="menu"
          aria-label="Create assignment"
          className="lab-menu-popover fixed z-50 min-w-[196px] rounded-[11px] border border-[#DAE3DD] bg-white p-[6px] text-[#182922] shadow-[0_8px_34px_rgba(8,40,27,0.12)]"
          style={{ top: assignmentsPopoverPos.top, left: assignmentsPopoverPos.left }}
        >
          <div className="px-[12px] pb-[6px] pt-[7px] text-[11px] font-[550] text-[#5B6964]">Create assignment</div>
          {ASSIGNMENT_SUBMENU.map((sub) => {
            const SubIcon = sub.icon;
            const active = location.pathname.startsWith(sub.to);
            return (
              <button
                key={sub.to}
                type="button"
                role="menuitem"
                onClick={() => {
                  setAssignmentsPopoverOpen(false);
                  navigate(sub.to);
                }}
                className={cn(
                  'flex w-full items-center gap-[10px] rounded-[6px] px-[12px] py-[9px] text-left text-[13px] transition-colors duration-150 hover:bg-[#F6F8F6]',
                  active && 'bg-[#E8F2EB] font-semibold text-[#0B473B]',
                )}
              >
                <SubIcon className="h-[16px] w-[16px] shrink-0 stroke-[1.75] text-[#5B6964]" aria-hidden />
                <span>{sub.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Account Dropdown Menu */}
      {profileMenuOpen && (
        <div
          ref={profileMenuRef}
          role="menu"
          aria-label="Account actions"
          className="lab-menu-popover fixed z-50 min-w-[206px] rounded-[11px] border border-[#DAE3DD] bg-white p-[6px] text-[#182922] shadow-[0_8px_34px_rgba(8,40,27,0.12)]"
          style={{ bottom: profileMenuPos.bottom, left: profileMenuPos.left }}
        >
          <div className="px-[12px] pb-[6px] pt-[7px]">
            <p className="truncate text-[12.5px] font-semibold text-[#182922]">{user?.fullName ?? 'Staff User'}</p>
            <p className="text-[11px] text-[#5B6964]">{isAdmin ? 'Administrator' : 'Teacher'}</p>
          </div>
          <div className="my-[5px] border-t border-[#E3E8E4]" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setProfileMenuOpen(false);
              clear();
            }}
            className="flex w-full items-center gap-[10px] rounded-[6px] px-[12px] py-[10px] text-left text-[13px] font-medium text-[#182922] transition-colors duration-150 hover:bg-[#F6F8F6]"
          >
            <LogOut className="h-[16px] w-[16px] shrink-0 stroke-[1.75] text-[#5B6964]" aria-hidden />
            <span>Sign out</span>
          </button>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="lab-workspace flex min-h-screen min-w-0 flex-col print:ml-0">
        {isDashboard ? (
          <div className="lab-wrap w-full">
            <LabHeader
              title={pageTitle}
              isDashboard
              isClassControl={false}
              sidebarOpen={!rail && (!isDesktop ? mobileOpen : true)}
              onToggleSidebar={toggleSidebar}
              connectionLost={lab.connectionLost}
              onConnectionClick={() => {
                if (dashboardConnectionHandler) dashboardConnectionHandler();
              }}
            />
            <main id="staff-main" tabIndex={-1} className="outline-none">
              <Outlet />
            </main>
          </div>
        ) : (
          <>
            <div className="mx-auto w-full max-w-[1440px] px-4 sm:px-6 print:hidden">
              <LabHeader
                title={pageTitle}
                isDashboard={false}
                isClassControl={isClassControl}
                sidebarOpen={!rail && (!isDesktop ? mobileOpen : true)}
                onToggleSidebar={toggleSidebar}
                connectionLost={lab.connectionLost}
                onConnectionClick={lab.connectionLost ? () => void lab.reconnect() : undefined}
              />
            </div>
            <main id="staff-main" tabIndex={-1} className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 pb-6 pt-1 outline-none sm:px-6">
              <Outlet />
            </main>
          </>
        )}
      </div>
    </div>
  );
}
