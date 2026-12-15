import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard,
  MonitorCog,
  Users2,
  BookOpenCheck,
  GraduationCap,
  Languages,
  ClipboardList,
  FileBarChart,
  FileUser,
  LogOut,
  Building2,
  UserCog,
  Mic,
  School,
  Video,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useAuthStore } from '../stores/auth-store';
import { classroomApi } from '../lib/classroom-api';
import { ASSIGNMENT_KINDS } from '../features/assignments/assignment-kinds';
import { cn } from '@/lib/utils';
import { TRANSLATION_ENABLED } from '@/lib/features';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { useStaffPortalTheme } from '@/components/layout/useStaffPortalTheme';

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  teacherOnly?: boolean;
}

const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Lab Control', icon: LayoutDashboard },
  { to: '/class-control', label: 'Class Control', icon: MonitorCog },
  { to: '/classes', label: 'My Classes', icon: School, teacherOnly: true },
  { to: '/sessions', label: 'Sessions', icon: Users2 },
  { to: '/pronunciation', label: 'Pronunciation', icon: Mic },
  { to: '/study-library', label: 'Study Library', icon: GraduationCap },
  ...(TRANSLATION_ENABLED ? [{ to: '/speech-translation', label: 'Speech Translation', icon: Languages }] : []),
  { to: '/content-exercises', label: 'Content Exercises', icon: BookOpenCheck },
  { to: '/recordings', label: 'Recordings', icon: Video },
  { to: '/gradebook', label: 'Gradebook', icon: ClipboardList },
  { to: '/student-reports', label: 'Student Reports', icon: FileUser },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
];

const ASSIGNMENT_NAV: NavItem[] = ASSIGNMENT_KINDS.map(({ slug, label, icon }) => ({ to: `/assignments/${slug}`, label, icon }));

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/batches', label: 'Batches', icon: Building2 },
  { to: '/admin/users', label: 'Users', icon: UserCog },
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

/**
 * Staff console shell for Teachers and Administrators:
 * collapsible charcoal navigation rail (260px / 76px), 64px top bar with live
 * class readout, staff-scoped token styling, and accessible focus outlines.
 */
export function TeacherLayout() {
  useStaffPortalTheme();

  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);
  const isAdmin = user?.role === 'ADMIN';
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: currentClass } = useQuery({ queryKey: ['classroom', 'current'], queryFn: classroomApi.current });
  const classLive = currentClass?.state === 'ACTIVE';

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  function toggleSidebar(): void {
    if (window.matchMedia('(min-width: 1024px)').matches) {
      setCollapsed((prev) => {
        const next = !prev;
        try {
          localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
        } catch {
          // Storage unavailable — preference applies in memory for this session.
        }
        return next;
      });
    } else {
      setMobileOpen((v) => !v);
    }
  }

  const rail = collapsed && !mobileOpen;

  const renderItems = (items: NavItem[]) =>
    items.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        title={rail ? label : undefined}
        className={({ isActive }) =>
          cn(
            'relative flex items-center gap-2.5 rounded-control py-2 text-[13px] transition-colors duration-150',
            rail ? 'lg:justify-center lg:px-0 px-3 mx-2' : 'px-3 mx-2.5',
            isActive
              ? 'bg-[#162E26] font-semibold text-white'
              : 'font-medium text-[#A6AAA8] hover:bg-[#212025] hover:text-[#F5F5F3]',
          )
        }
      >
        {({ isActive }) => (
          <>
            {isActive && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-[2px] bg-[#4FB889]" aria-hidden />}
            <Icon className={cn('h-[17px] w-[17px] shrink-0', isActive ? 'text-[#89CCA8]' : '')} aria-hidden />
            <span className={cn('truncate', rail && 'lg:sr-only')}>{label}</span>
          </>
        )}
      </NavLink>
    ));

  const sectionTitle = (text: string, first = false) =>
    rail ? (
      first ? (
        <div className="hidden h-3 lg:block" aria-hidden />
      ) : (
        <div className="mx-auto my-3 hidden h-px w-8 bg-white/10 lg:block" aria-hidden />
      )
    ) : (
      <p className="px-5 pb-1.5 pt-4 text-[10px] font-bold uppercase tracking-[0.1em] text-[#949895]">{text}</p>
    );

  return (
    <div className="staff-shell min-h-screen bg-background text-foreground">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
        />
      )}

      {/* Left Sidebar Rail */}
      <aside
        aria-label="Staff navigation"
        className={cn(
          'staff-rail fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-white/10 bg-[#141316] text-[#F5F5F3] print:hidden transition-[width,transform] duration-150',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          rail && 'lg:w-[76px]',
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center gap-3 border-b border-white/10',
            rail ? 'px-4 lg:justify-center lg:px-0' : 'px-5',
          )}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] bg-[#F8F9F7]">
            <BrandLogo variant="staff-mark" decorative className="h-8 w-8" />
          </span>
          <div className={cn('min-w-0 flex-1 leading-[1.15]', rail && 'lg:hidden')}>
            <p className="truncate text-[15px] font-bold tracking-tight text-white">Digital</p>
            <p className="truncate text-[11px] font-medium text-[#A6AAA8]">Language Lab</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
            className="rounded-control p-1.5 text-[#A6AAA8] transition-colors hover:bg-[#212025] hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 space-y-0.5 overflow-y-auto pb-6">
          {sectionTitle('Workspace', true)}
          {renderItems(NAV.filter((item) => !item.teacherOnly || !isAdmin))}

          {sectionTitle('Create assignment')}
          {renderItems(ASSIGNMENT_NAV)}

          {isAdmin && (
            <>
              {sectionTitle('Administration')}
              {renderItems(ADMIN_NAV)}
            </>
          )}
        </nav>
      </aside>

      {/* Main Content Column */}
      <div className={cn('flex min-h-screen flex-col transition-[padding] duration-150 print:pl-0', rail ? 'lg:pl-[76px]' : 'lg:pl-[260px]')}>
        <header className="staff-rail sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#141316] px-4 text-[#F5F5F3] print:hidden sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar navigation"
              aria-expanded={!rail}
              className="flex h-9 w-9 items-center justify-center rounded-control border border-white/12 text-[#F5F5F3] transition-colors hover:bg-[#212025]"
            >
              <Menu className="h-[18px] w-[18px]" />
            </button>

            <span
              className={cn(
                'hidden items-center gap-2 rounded-pill border px-3 py-1 text-xs font-medium sm:inline-flex',
                classLive
                  ? 'border-[#B8DEC6]/40 bg-[#15803D]/20 text-[#E7F4EC]'
                  : 'border-white/14 bg-white/[0.06] text-[#A6AAA8]',
              )}
            >
              <span className={cn('h-2 w-2 rounded-full', classLive ? 'bg-[#4FB889]' : 'bg-[#8B9093]')} aria-hidden />
              {classLive && currentClass ? (
                <span>
                  Live class · <strong className="font-mono text-white">{currentClass.code}</strong>
                </span>
              ) : (
                'Standby · No class running'
              )}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 border-r border-white/10 pr-3">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#0B4A38] text-[11px] font-bold text-white"
                aria-hidden
              >
                {initials(user?.fullName)}
              </span>
              <div className="hidden min-w-0 leading-tight sm:block">
                <p className="max-w-[190px] truncate text-[12.5px] font-semibold text-[#F5F5F3]">{user?.fullName}</p>
                <p className="text-[11px] font-medium text-[#A6AAA8]">{isAdmin ? 'Administrator' : 'Instructor'}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => clear()}
              title="Sign out"
              aria-label="Sign out"
              className="flex h-9 w-9 items-center justify-center rounded-control border border-white/12 text-[#A6AAA8] transition-colors hover:bg-[#212025] hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-5">
          <Outlet />
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline bg-card px-4 py-3 text-[11.5px] text-muted-foreground print:hidden sm:px-6">
          <span>&copy; {new Date().getFullYear()} Digital Language Lab</span>
          <span>ACTC No 2 TRG BN, ASC Centre (South)</span>
        </footer>
      </div>
    </div>
  );
}
