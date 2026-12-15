import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Flat dashboard card: hairline border, no shadow, header row (title +
 * optional description on the left, actions on the right) above a body.
 * Separation between the two is spacing, not a rule.
 */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  divided = true,
  flush = false,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  divided?: boolean;
  flush?: boolean;
}) {
  return (
    <section className={cn('flex flex-col rounded-card border border-hairline bg-card text-card-foreground', className)}>
      {(title || actions) && (
        <header
          className={cn(
            'flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3',
            divided && 'border-b border-hairline',
          )}
        >
          <div className="min-w-0">
            {title && <h2 className="text-[14px] font-bold leading-snug text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('flex-1', flush ? 'p-0' : 'p-4', bodyClassName)}>{children}</div>
    </section>
  );
}

export type StatTone = 'brand' | 'online' | 'pending' | 'offline' | 'info';

const TONE: Record<StatTone, { dot: string; text: string }> = {
  brand: { dot: 'bg-brand', text: 'text-brand' },
  online: { dot: 'bg-status-online', text: 'text-status-online' },
  pending: { dot: 'bg-status-pending', text: 'text-status-pending' },
  offline: { dot: 'bg-status-offline', text: 'text-status-offline' },
  info: { dot: 'bg-status-info', text: 'text-status-info' },
};

/**
 * Compact operational KPI widget aligned to a 4px spacing grid: small uppercase
 * label + 8px semantic indicator dot, crisp tabular figure, and one-line footer.
 */
export function StatWidget({
  label,
  value,
  unit,
  tone = 'brand',
  highlight,
  caption,
}: {
  label: string;
  value: ReactNode;
  unit?: string;
  icon?: LucideIcon;
  tone?: StatTone;
  highlight?: ReactNode;
  caption?: ReactNode;
}) {
  const t = TONE[tone];
  return (
    <div className="rounded-card border border-hairline bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground">{label}</p>
        <span className={cn('h-2 w-2 shrink-0 rounded-full', t.dot)} aria-hidden />
      </div>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="text-[1.625rem] font-bold leading-none tracking-tight text-foreground tabular-nums">{value}</span>
        {unit && <span className="text-[13px] font-medium text-muted-foreground">{unit}</span>}
      </p>
      {(highlight || caption) && (
        <p className="mt-2 truncate text-xs text-muted-foreground">
          {highlight && <span className={cn('mr-1.5 font-semibold', t.text)}>{highlight}</span>}
          {caption}
        </p>
      )}
    </div>
  );
}
