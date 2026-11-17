import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { StudentStatus } from '../../lib/student-reports-api';

export function fmtDuration(sec: number | null | undefined): string {
  if (sec === null || sec === undefined || sec <= 0) return '—';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.round(sec % 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m${s ? ` ${String(s).padStart(2, '0')}s` : ''}`;
  return `${s}s`;
}

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtDateTime(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
}

export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return 'Never';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  return fmtDate(iso);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export const STATUS_META: Record<StudentStatus, { label: string; hint: string; tone: string; dot: string; order: number }> = {
  AT_RISK: {
    label: 'At risk',
    hint: 'Failing, scoring below the pass mark, or several overdue assignments',
    tone: 'bg-destructive/10 text-destructive border-destructive/25',
    dot: 'var(--color-destructive)',
    order: 0,
  },
  NEEDS_ATTENTION: {
    label: 'Needs attention',
    hint: 'Close to the pass mark, scores falling, or an overdue assignment',
    tone: 'bg-status-pending/10 text-status-pending border-status-pending/30',
    dot: 'var(--color-status-pending)',
    order: 1,
  },
  INACTIVE: {
    label: 'Inactive',
    hint: 'No activity for 14 days or more',
    tone: 'bg-muted text-muted-foreground border-border',
    dot: 'var(--color-muted-foreground)',
    order: 2,
  },
  NOT_STARTED: {
    label: 'Not started',
    hint: 'No test or activity recorded yet',
    tone: 'bg-muted text-muted-foreground border-border',
    dot: 'var(--color-chart-grid)',
    order: 3,
  },
  ON_TRACK: {
    label: 'On track',
    hint: 'Passing and active',
    tone: 'bg-status-info/10 text-status-info border-status-info/25',
    dot: 'var(--color-status-info)',
    order: 4,
  },
  EXCELLING: {
    label: 'Excelling',
    hint: 'Average of 85% or more across three or more tests',
    tone: 'bg-status-online/10 text-status-online border-status-online/25',
    dot: 'var(--color-status-online)',
    order: 5,
  },
};

export const STATUS_META_DARK: Record<StudentStatus, { tone: string; dot: string }> = {
  AT_RISK: {
    tone: 'bg-rose-100 text-rose-800 border-rose-300 shadow-xs font-semibold',
    dot: '#dc2626',
  },
  NEEDS_ATTENTION: {
    tone: 'bg-amber-100 text-amber-900 border-amber-300 shadow-xs font-semibold',
    dot: '#d97706',
  },
  INACTIVE: {
    tone: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs font-semibold',
    dot: '#64748b',
  },
  NOT_STARTED: {
    tone: 'bg-slate-100 text-slate-700 border-slate-300 shadow-xs font-semibold',
    dot: '#94a3b8',
  },
  ON_TRACK: {
    tone: 'bg-sky-100 text-sky-900 border-sky-300 shadow-xs font-semibold',
    dot: '#0284c7',
  },
  EXCELLING: {
    tone: 'bg-emerald-100 text-emerald-900 border-emerald-300 shadow-xs font-semibold',
    dot: '#16a34a',
  },
};

export function StatusBadge({
  status,
  className,
  onDark = false,
}: {
  status: StudentStatus;
  className?: string;
  onDark?: boolean;
}) {
  const m = STATUS_META[status];
  const darkMeta = STATUS_META_DARK[status];
  const tone = onDark ? darkMeta.tone : m.tone;
  const dotColor = onDark ? darkMeta.dot : m.dot;

  return (
    <span
      title={m.hint}
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill border px-2.5 py-0.5 text-xs font-medium',
        tone,
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: dotColor }} aria-hidden />
      {m.label}
    </span>
  );
}

/** Score chip coloured against the class pass mark. */
export function PctChip({ value, passMark, className }: { value: number | null | undefined; passMark: number; className?: string }) {
  if (value === null || value === undefined) return <span className="text-muted-foreground">—</span>;
  const tone =
    value >= 85
      ? 'bg-status-online/12 text-status-online'
      : value >= passMark
        ? 'bg-status-info/12 text-status-info'
        : value >= passMark - 15
          ? 'bg-status-pending/15 text-status-pending'
          : 'bg-destructive/12 text-destructive';
  return <span className={cn('inline-flex min-w-11 justify-center rounded-md px-1.5 py-0.5 text-xs font-semibold tabular-nums', tone, className)}>{value}%</span>;
}

export function TrendBadge({ value }: { value: number | null | undefined }) {
  if (value === null || value === undefined) return <span className="text-muted-foreground">—</span>;
  if (value >= 3)
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-status-online tabular-nums">
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />+{value}
      </span>
    );
  if (value <= -3)
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-destructive tabular-nums">
        <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
        {value}
      </span>
    );
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-medium text-muted-foreground tabular-nums">
      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      {value > 0 ? `+${value}` : value}
    </span>
  );
}

type Tone = 'default' | 'good' | 'bad' | 'warn' | 'info';
const TILE_TONE: Record<Tone, string> = {
  default: 'bg-brand-soft text-brand',
  good: 'bg-status-online/12 text-status-online',
  bad: 'bg-destructive/12 text-destructive',
  warn: 'bg-status-pending/15 text-status-pending',
  info: 'bg-status-info/12 text-status-info',
};

export function StatTile({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'default',
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div className="flex items-start gap-3 rounded-card border border-border bg-card p-4 print:break-inside-avoid">
      <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-control', TILE_TONE[tone])}>
        <Icon className="h-[18px] w-[18px]" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-semibold leading-tight text-foreground tabular-nums">{value}</p>
        {sub && <p className="mt-0.5 truncate text-xs text-muted-foreground">{sub}</p>}
      </div>
    </div>
  );
}

export function Section({
  title,
  icon,
  description,
  action,
  children,
  className,
}: {
  title: string;
  icon?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-[20px] border border-border bg-card shadow-[0_1px_2px_rgba(11,46,34,0.04)] print:break-inside-avoid', className)}>
      <header className="flex flex-wrap items-start justify-between gap-3 px-6 pt-6">
        <div className="flex items-start gap-2.5">
          {icon && <span className="mt-0.5 text-foreground/80 shrink-0">{icon}</span>}
          <div>
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
          </div>
        </div>
        {action}
      </header>
      <div className="p-6 pt-5">{children}</div>
    </section>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-[14px] border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;
}

/** Download rows as a CSV that Excel opens correctly (BOM + quoted cells). */
export function downloadCsv(filename: string, rows: Array<Array<string | number | null | undefined>>): void {
  const cell = (v: string | number | null | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob([`﻿${rows.map((r) => r.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
