import {
  Award,
  BarChart3,
  // BookOpen,
  BookOpenCheck,
  ClipboardList,
  Gamepad2,
  Globe,
  GraduationCap,
  Headphones,
  HelpCircle,
  // Languages,
  LayoutDashboard,
  LogOut,
  Mic,
  School,
  Search,
  Settings,
  // Sparkles,
  Users,
  Volume2,
  type LucideIcon,
} from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { cn } from '@/lib/utils';
import type { StudentSessionUser } from '../../stores/student-session-store';

/**
 * Every section reachable inside StudentConsole.
 * Existing section identifiers are preserved verbatim so all deep links,
 * live class auto-switches, and workspace exits continue to work.
 */
export type StudentSection =
  | 'home'
  | 'browse-languages'
  | 'my-courses'
  | 'language-lab'
  | 'course'
  | 'german-lab'
  | 'study'
  | 'assignments'
  | 'listening'
  | 'pronunciation'
  | 'speaking-pronunciation'
  | 'language-games'
  | 'class'
  | 'classes'
  | 'progress'
  | 'achievements'
  | 'settings';

export const SECTION_TITLES: Record<StudentSection, string> = {
  home: 'Home',
  'browse-languages': 'Browse Languages',
  'my-courses': 'My Courses',
  'language-lab': 'English Lab',
  course: 'English Course',
  'german-lab': 'German Lab',
  study: 'Study Material',
  assignments: 'Assignments',
  listening: 'Listening Practice',
  pronunciation: 'Pronunciation Lab',
  'speaking-pronunciation': 'Speaking Studio',
  'language-games': 'Language Games',
  class: 'Live Class',
  classes: 'My Classes',
  progress: 'My Progress',
  achievements: 'Achievements',
  settings: 'Settings',
};

export interface StudentNavGroup {
  label: string;
  items: Array<{ section: StudentSection; label: string; icon: LucideIcon }>;
}

export const STUDENT_NAV_GROUPS: StudentNavGroup[] = [
  {
    label: 'Home',
    items: [{ section: 'home', label: 'Home', icon: LayoutDashboard }],
  },
  {
    label: 'Classroom',
    items: [
      { section: 'class', label: 'Live Class', icon: School },
      { section: 'classes', label: 'My Classes', icon: Users },
    ],
  },
  {
    label: 'In-built Content',
    items: [
      { section: 'browse-languages', label: 'Browse Languages', icon: Globe },
      { section: 'my-courses', label: 'My Courses', icon: BookOpenCheck },
    ],
  },
  {
    label: 'Learning',
    items: [
      // { section: 'language-lab', label: 'English Lab', icon: Sparkles },
      // { section: 'course', label: 'English Course', icon: BookOpen },
      // { section: 'german-lab', label: 'German Lab', icon: Languages },
      { section: 'study', label: 'Study Material', icon: GraduationCap },
      { section: 'assignments', label: 'Assignments', icon: ClipboardList },
      { section: 'listening', label: 'Listening Practice', icon: Headphones },
      { section: 'pronunciation', label: 'Pronunciation Lab', icon: Mic },
      { section: 'speaking-pronunciation', label: 'Speaking Studio', icon: Volume2 },
      { section: 'language-games', label: 'Language Games', icon: Gamepad2 },
    ],
  },
  {
    label: 'Progress & Support',
    items: [
      { section: 'progress', label: 'My Progress', icon: BarChart3 },
      { section: 'achievements', label: 'Achievements', icon: Award },
      { section: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

/**
 * Mobile/tablet slide-in drawer and quick navigation sheet triggered from the
 * top bar or full-screen workspaces (`LingoWorkspace` / `GermanLabWorkspace`).
 * Matches the charcoal `#141316` student sidebar palette.
 */
export function StudentDrawer({
  open,
  onOpenChange,
  section,
  onSelect,
  student,
  seatText,
  inLiveClass,
  pendingAssignments = 0,
  onOpenDictionary,
  onOpenHelp,
  onSignOut,
  signingOut,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: StudentSection;
  onSelect: (section: StudentSection) => void;
  student: StudentSessionUser;
  seatText: string | null;
  inLiveClass: boolean;
  pendingAssignments?: number;
  onOpenDictionary: () => void;
  onOpenHelp?: () => void;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        aria-describedby={undefined}
        className="border-r border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink"
      >
        <div className="flex items-center gap-3 border-b border-student-sidebar-border px-4 py-4 pr-10">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-student-soft">
            <BrandLogo variant="mark" decorative className="h-7 w-7" />
          </span>
          <div className="min-w-0">
            <SheetTitle className="text-sm font-bold text-student-sidebar-ink">Digital Language Lab</SheetTitle>
            <SheetDescription className="mt-0.5 truncate text-[11px] text-student-sidebar-muted">
              {student.serviceNumber}
              {seatText ? ` · ${seatText}` : ''}
            </SheetDescription>
          </div>
        </div>

        <nav className="sidebar-scroll flex-1 space-y-4 overflow-y-auto px-2.5 py-3" aria-label="Student sections">
          {STUDENT_NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-student-sidebar-muted">
                {group.label}
              </p>
              {group.items.map(({ section: item, label, icon: Icon }) => {
                const active = item === section;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => {
                      onSelect(item);
                      onOpenChange(false);
                    }}
                    className={cn(
                      'relative flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft',
                      active
                        ? 'bg-student-sidebar-active font-semibold text-student-sidebar-ink'
                        : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink',
                    )}
                  >
                    {active && <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />}
                    <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-student-soft' : '')} />
                    <span className="flex-1 truncate">{label}</span>
                    {item === 'class' && inLiveClass && (
                      <span className="flex items-center gap-1 rounded-pill bg-status-online/20 px-2 py-0.5 text-[10px] font-semibold text-student-soft">
                        <span className="h-1.5 w-1.5 rounded-full bg-status-online" />
                        Live
                      </span>
                    )}
                    {item === 'assignments' && pendingAssignments > 0 && (
                      <span className="rounded-pill bg-student-primary px-2 py-0.5 text-[10px] font-semibold text-student-primary-ink">
                        {pendingAssignments}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t border-student-sidebar-border p-2 space-y-1">
          <button
            type="button"
            onClick={() => {
              onOpenDictionary();
              onOpenChange(false);
            }}
            className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm font-medium text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span>Dictionary</span>
          </button>
          {onOpenHelp && (
            <button
              type="button"
              onClick={() => {
                onOpenHelp();
                onOpenChange(false);
              }}
              className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm font-medium text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink"
            >
              <HelpCircle className="h-4 w-4 shrink-0" />
              <span>Help &amp; Support</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-left text-sm font-medium text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink disabled:opacity-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{signingOut ? 'Signing out…' : 'Sign out'}</span>
          </button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
