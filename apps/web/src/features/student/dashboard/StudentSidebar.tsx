import { HelpCircle, PanelLeftClose, PanelLeftOpen, Search /* , Sparkles */ } from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { cn } from '@/lib/utils';
import { STUDENT_NAV_GROUPS, type StudentSection } from '../StudentDrawer';

/**
 * Persistent desktop charcoal sidebar (`#141316`) for the student portal.
 * Supports collapsing to an icon rail (`72px`) and groups existing and new
 * sections clearly under Home, In-built Content, Learning, Classroom, and
 * Progress & Support.
 */
export function StudentSidebar({
  section,
  onSelect,
  collapsed,
  onToggleCollapse,
  inLiveClass,
  pendingAssignments,
  onOpenDictionary,
  onOpenHelp,
  resumeTitle: _resumeTitle,
  onContinueLearning: _onContinueLearning,
}: {
  section: StudentSection;
  onSelect: (section: StudentSection) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  inLiveClass: boolean;
  pendingAssignments: number;
  onOpenDictionary: () => void;
  onOpenHelp: () => void;
  resumeTitle?: string;
  onContinueLearning: () => void;
}) {
  return (
    <aside
      aria-label="Student portal navigation"
      className={cn(
        'hidden lg:flex lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:flex-col border-r border-student-sidebar-border bg-student-sidebar text-student-sidebar-ink transition-[width] duration-200',
        collapsed ? 'w-[76px]' : 'w-[260px]',
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-[70px] shrink-0 items-center gap-3 border-b border-student-sidebar-border',
          collapsed ? 'justify-center px-2' : 'px-4',
        )}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-student-soft">
          <BrandLogo variant="mark" decorative className="h-8 w-8" />
        </span>
        {!collapsed && (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-bold tracking-tight text-student-sidebar-ink">Digital Language Lab</p>
            <p className="mt-0.5 truncate text-[11px] font-medium text-student-sidebar-muted">Learn · Practise · Grow</p>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={cn(
            'rounded-control p-1.5 text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft',
            collapsed && 'hidden',
          )}
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      {collapsed && (
        <div className="flex justify-center border-b border-student-sidebar-border py-2">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-control p-2 text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="sidebar-scroll flex-1 space-y-4 overflow-y-auto px-2.5 py-4" aria-label="Primary student navigation">
        {STUDENT_NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className="space-y-1">
            {!collapsed ? (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-student-sidebar-muted">
                {group.label}
              </p>
            ) : (
              groupIndex > 0 && <div className="mx-auto my-2 h-px w-8 bg-student-sidebar-border" aria-hidden />
            )}

            {group.items.map(({ section: item, label, icon: Icon }) => {
              const active = item === section;
              return (
                <button
                  key={item}
                  type="button"
                  title={collapsed ? label : undefined}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => onSelect(item)}
                  className={cn(
                    'relative flex w-full items-center gap-3 rounded-control py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft',
                    collapsed ? 'justify-center px-0' : 'px-3',
                    active
                      ? 'bg-student-sidebar-active font-semibold text-student-sidebar-ink'
                      : 'text-student-sidebar-muted hover:bg-student-sidebar-hover hover:text-student-sidebar-ink',
                  )}
                >
                  {active && !collapsed && (
                    <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-pill bg-student-soft" aria-hidden />
                  )}
                  <Icon className={cn('h-[18px] w-[18px] shrink-0', active ? 'text-student-soft' : '')} />
                  {!collapsed && <span className="min-w-0 flex-1 truncate">{label}</span>}
                  {!collapsed && item === 'class' && inLiveClass && (
                    <span className="inline-flex items-center gap-1 rounded-pill bg-status-online/20 px-2 py-0.5 text-[10px] font-semibold text-student-soft">
                      <span className="h-1.5 w-1.5 rounded-full bg-status-online" />
                      Live
                    </span>
                  )}
                  {!collapsed && item === 'assignments' && pendingAssignments > 0 && (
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

      {/* Utility Triggers & Bottom Learning Prompt */}
      <div className="shrink-0 space-y-2 border-t border-student-sidebar-border p-2.5">
        <button
          type="button"
          title={collapsed ? 'Dictionary (Ctrl+D)' : undefined}
          onClick={onOpenDictionary}
          className={cn(
            'flex w-full items-center gap-3 rounded-control py-2 text-left text-[13px] font-medium text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft',
            collapsed ? 'justify-center px-0' : 'px-3',
          )}
        >
          <Search className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span className="flex-1 truncate">Dictionary</span>}
        </button>

        <button
          type="button"
          title={collapsed ? 'Help & Support' : undefined}
          onClick={onOpenHelp}
          className={cn(
            'flex w-full items-center gap-3 rounded-control py-2 text-left text-[13px] font-medium text-student-sidebar-muted transition-colors hover:bg-student-sidebar-hover hover:text-student-sidebar-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft',
            collapsed ? 'justify-center px-0' : 'px-3',
          )}
        >
          <HelpCircle className="h-[18px] w-[18px] shrink-0" />
          {!collapsed && <span className="flex-1 truncate">Help &amp; Support</span>}
        </button>

        {/* Keep Learning! card hidden per request
        {!collapsed && (
          <div className="mt-1 rounded-card border border-student-sidebar-border bg-student-sidebar-surface p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-student-soft">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>Keep Learning!</span>
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-student-sidebar-muted">
              {resumeTitle ? `Next up: ${resumeTitle}` : 'Your next lesson is ready whenever you are.'}
            </p>
            <button
              type="button"
              onClick={onContinueLearning}
              className="mt-2.5 w-full rounded-control bg-student-primary px-3 py-1.5 text-xs font-semibold text-student-primary-ink transition-colors hover:bg-student-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-student-soft"
            >
              Continue Learning
            </button>
          </div>
        )}
        */}
      </div>
    </aside>
  );
}
