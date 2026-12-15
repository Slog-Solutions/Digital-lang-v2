import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  AppWindow,
  Globe,
  Keyboard,
  Loader2,
  Lock,
  MessageSquare,
  MoreHorizontal,
  Power,
  RotateCcw,
  ShieldAlert,
  ToggleLeft,
  ToggleRight,
  Unlock,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type BulkAction =
  | 'lock-screen'
  | 'lock-input'
  | 'unlock'
  | 'message'
  | 'open-url'
  | 'launch-program'
  | 'wake'
  | 'restart'
  | 'shutdown'
  | 'windows-lock'
  | 'disable'
  | 'enable';

interface MenuItem {
  action: BulkAction;
  label: string;
  hint: string;
  icon: LucideIcon;
  danger?: boolean;
}

const MORE: MenuItem[][] = [
  [
    { action: 'open-url', label: 'Open website', hint: 'Open a page in students’ browsers', icon: Globe },
    { action: 'launch-program', label: 'Launch program', hint: 'Start an allowlisted app', icon: AppWindow },
  ],
  [
    { action: 'wake', label: 'Wake (Wake-on-LAN)', hint: 'Power on sleeping PCs', icon: Zap },
    { action: 'restart', label: 'Restart', hint: 'Reboot the PCs', icon: RotateCcw },
    { action: 'shutdown', label: 'Shut down', hint: 'Asks to confirm', icon: Power, danger: true },
  ],
  [
    { action: 'windows-lock', label: 'Windows lock', hint: 'Only the student’s password releases it', icon: ShieldAlert },
    { action: 'disable', label: 'Disable console', hint: 'Block the lab app', icon: ToggleLeft },
    { action: 'enable', label: 'Enable console', hint: 'Restore the lab app', icon: ToggleRight },
  ],
];

function MoreMenu({ disabled, onAction }: { disabled: boolean; onAction: (a: BulkAction) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" disabled={disabled} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <MoreHorizontal className="h-3.5 w-3.5" aria-hidden />
        More
        <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-150', open && 'rotate-180')} aria-hidden />
      </Button>
      {open && (
        <div
          role="menu"
          className="staff-overlay absolute left-0 top-full z-30 mt-1.5 w-64 max-w-[calc(100vw-2rem)] rounded-control border border-hairline bg-card p-1.5"
        >
          {MORE.map((group, gi) => (
            <div key={gi} className={cn(gi > 0 && 'mt-1.5 border-t border-hairline pt-1.5')}>
              {group.map(({ action, label, hint, icon: Icon, danger }) => (
                <button
                  key={action}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    onAction(action);
                  }}
                  className={cn(
                    'flex w-full items-start gap-2.5 rounded-control px-2.5 py-2 text-left transition-colors hover:bg-accent',
                    danger ? 'text-destructive' : 'text-foreground',
                  )}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>
                    <span className="block text-[13px] font-medium">{label}</span>
                    <span className="block text-[11px] text-muted-foreground">{hint}</span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Docked action bar rendered inside flow directly above the seat grid when one
 * or more seats are selected — never floats over bottom rows or obscured seats.
 */
export function SelectionBar({
  count,
  studentCount,
  busy,
  onAction,
  onCreateActivity,
  onClear,
}: {
  count: number;
  studentCount: number;
  busy: boolean;
  onAction: (a: BulkAction) => void;
  onCreateActivity: () => void;
  onClear: () => void;
}) {
  return (
    <div
      role="region"
      aria-label="Selected seats actions"
      className="mb-3 space-y-2 rounded-control border border-[#B8D0C4] bg-[#F5FAF7] px-3 py-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 rounded-pill border border-[#B8D0C4] bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand tabular-nums">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <span className="h-2 w-2 rounded-full bg-brand" aria-hidden />}
          <span>{count} selected</span>
          <span className="font-normal">· {studentCount} student{studentCount === 1 ? '' : 's'}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button size="sm" className="h-7 px-2.5 text-xs" disabled={busy || studentCount === 0} onClick={onCreateActivity}>
            Create activity
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={onClear} title="Clear selection (Esc)" aria-label="Clear selection">
            <X className="h-3.5 w-3.5" aria-hidden />
            Clear
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" disabled={busy} onClick={() => onAction('lock-screen')}>
          <Lock className="h-3.5 w-3.5" aria-hidden />
          Lock screen
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs"
          disabled={busy || studentCount === 0}
          title="Blocks keyboard and mouse only — the screen stays visible"
          onClick={() => onAction('lock-input')}
        >
          <Keyboard className="h-3.5 w-3.5" aria-hidden />
          Lock input
        </Button>
        <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" disabled={busy} onClick={() => onAction('unlock')}>
          <Unlock className="h-3.5 w-3.5" aria-hidden />
          Unlock
        </Button>
        <Button variant="outline" size="sm" className="h-7 px-2.5 text-xs" disabled={busy} onClick={() => onAction('message')}>
          <MessageSquare className="h-3.5 w-3.5" aria-hidden />
          Message
        </Button>
        <MoreMenu disabled={busy} onAction={onAction} />
      </div>
    </div>
  );
}
