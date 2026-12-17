import {
  Award,
  BarChart3,
  BookA,
  BookOpen,
  ChevronsUpDown,
  ClipboardList,
  Gamepad2,
  Globe,
  GraduationCap,
  Headphones,
  HelpCircle,
  LayoutDashboard,
  Mic,
  Radio,
  Settings,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../../../components/brand/BrandLogo';
import type { StudentSection } from '../StudentDrawer';
import { getInitials } from '../useStudentDesktopTheme';

interface NavItem {
  section: StudentSection;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_GROUPS: Array<{ title?: string; items: NavItem[] }> = [
  {
    items: [
      { section: 'home', label: 'Home', icon: LayoutDashboard },
      { section: 'class', label: 'Live class', icon: Radio },
      { section: 'classes', label: 'My classes', icon: Users },
      { section: 'assignments', label: 'Assignments', icon: ClipboardList },
    ],
  },
  {
    title: 'Learning',
    items: [
      { section: 'my-courses', label: 'My courses', icon: GraduationCap },
      { section: 'browse-languages', label: 'Browse languages', icon: Globe },
      { section: 'study', label: 'Study material', icon: BookOpen },
    ],
  },
  {
    title: 'Practice',
    items: [
      { section: 'listening', label: 'Listening', icon: Headphones },
      { section: 'pronunciation', label: 'Pronunciation', icon: Mic },
      { section: 'language-games', label: 'Language games', icon: Gamepad2 },
    ],
  },
  {
    title: 'Personal',
    items: [
      { section: 'progress', label: 'My progress', icon: BarChart3 },
      { section: 'achievements', label: 'Achievements', icon: Award },
      { section: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function DesktopSidebar({
  activeSection,
  collapsed,
  studentName,
  hasLiveClass,
  pendingAssignmentsCount,
  onSelectSection,
  onOpenDictionary,
  onOpenHelp,
  onOpenAccount,
}: {
  activeSection: StudentSection;
  collapsed: boolean;
  studentName: string;
  hasLiveClass: boolean;
  pendingAssignmentsCount: number;
  onSelectSection: (section: StudentSection) => void;
  onOpenDictionary: () => void;
  onOpenHelp: () => void;
  onOpenAccount: () => void;
}) {
  return (
    <aside className="sd-rail" aria-label="Main navigation">
      <div className="sd-brand">
        <button
          type="button"
          className="sd-btn sd-brand-btn"
          aria-label="Digital Language Lab home"
          onClick={() => onSelectSection('home')}
        >
          {collapsed ? (
            <BrandLogo variant="symbol" theme="dark" className="sd-brand-mark" />
          ) : (
            <BrandLogo variant="horizontal" theme="dark" className="sd-brand-logo" />
          )}
        </button>
      </div>

      <nav className="sd-nav" aria-label="Student destinations">
        {NAV_GROUPS.map((group, gi) => (
          <section key={group.title ?? `top-${gi}`} aria-label={group.title ?? 'Primary'}>
            {group.title && <h3>{group.title}</h3>}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.section;
              return (
                <button
                  key={item.section}
                  type="button"
                  data-nav-section={item.section}
                  className={`sd-btn sd-nav-btn ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  title={collapsed ? item.label : undefined}
                  onClick={() => onSelectSection(item.section)}
                >
                  <Icon className="sd-nav-icon" />
                  <span>{item.label}</span>
                  {item.section === 'class' && hasLiveClass && (
                    <span className="sd-live-dot" title="Class in progress" />
                  )}
                  {item.section === 'assignments' && pendingAssignmentsCount > 0 && (
                    <span className="sd-nav-count">{pendingAssignmentsCount}</span>
                  )}
                </button>
              );
            })}
          </section>
        ))}
      </nav>

      <div className="sd-rail-tools">
        <button
          type="button"
          className="sd-btn sd-nav-btn"
          title={collapsed ? 'Dictionary (Ctrl D)' : undefined}
          onClick={onOpenDictionary}
        >
          <BookA className="sd-nav-icon" />
          <span>Dictionary</span>
          <kbd className="sd-nav-kbd">Ctrl D</kbd>
        </button>
        <button
          type="button"
          className="sd-btn sd-nav-btn"
          title={collapsed ? 'Help & support' : undefined}
          onClick={onOpenHelp}
        >
          <HelpCircle className="sd-nav-icon" />
          <span>Help &amp; support</span>
        </button>
      </div>

      <div className="sd-account">
        <button type="button" className="sd-btn sd-account-btn" onClick={onOpenAccount} aria-label="Account menu">
          <span className="sd-avatar" aria-hidden="true">
            {getInitials(studentName)}
          </span>
          <span className="sd-account-meta min-w-0">
            <span className="sd-account-name">{studentName}</span>
            <small className="sd-account-role">Student</small>
          </span>
          <ChevronsUpDown className="sd-account-chev" />
        </button>
      </div>
    </aside>
  );
}
