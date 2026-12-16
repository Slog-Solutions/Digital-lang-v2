import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Breadcrumb({
  className,
  ...props
}: React.ComponentProps<'nav'>) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      className={cn('select-none', className)}
      {...props}
    />
  );
}

export function BreadcrumbList({
  className,
  ...props
}: React.ComponentProps<'ol'>) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        'flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground sm:gap-2',
        className
      )}
      {...props}
    />
  );
}

export function BreadcrumbItem({
  className,
  ...props
}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn('inline-flex items-center gap-1.5', className)}
      {...props}
    />
  );
}

export interface BreadcrumbLinkProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
  render?: React.ReactElement<{ className?: string; onClick?: (e: React.MouseEvent) => void }>;
}

export function BreadcrumbLink({
  asChild,
  render,
  className,
  onClick,
  ...props
}: BreadcrumbLinkProps) {
  if (render) {
    const renderProps = render.props;
    return React.cloneElement(render, {
      className: cn('transition-colors hover:text-brand cursor-pointer text-left', className, renderProps?.className),
      onClick: (e: React.MouseEvent) => {
        renderProps?.onClick?.(e);
        onClick?.(e as React.MouseEvent<HTMLButtonElement>);
      },
      ...props,
    } as Record<string, unknown>);
  }

  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      type={!asChild ? 'button' : undefined}
      data-slot="breadcrumb-link"
      onClick={onClick}
      className={cn('transition-colors hover:text-brand cursor-pointer text-left', className)}
      {...props}
    />
  );
}

export interface BreadcrumbPageProps extends React.ComponentProps<'span'> {
  onClick?: (e: React.MouseEvent<HTMLSpanElement>) => void;
}

export function BreadcrumbPage({
  className,
  onClick,
  ...props
}: BreadcrumbPageProps) {
  return (
    <span
      data-slot="breadcrumb-page"
      role={onClick ? 'button' : 'link'}
      tabIndex={onClick ? 0 : undefined}
      aria-disabled={onClick ? undefined : 'true'}
      aria-current="page"
      onClick={onClick}
      className={cn(
        'font-bold text-foreground truncate',
        onClick && 'cursor-pointer hover:text-brand transition-colors',
        className
      )}
      {...props}
    />
  );
}

export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<'li'>) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn('text-muted-foreground select-none shrink-0 flex items-center', className)}
      {...props}
    >
      {children ?? <ChevronRight className="h-3.5 w-3.5" />}
    </li>
  );
}

export function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn('flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-accent-foreground cursor-pointer', className)}
      {...props}
    >
      <MoreHorizontal className="h-3.5 w-3.5" />
      <span className="sr-only">Toggle menu</span>
    </span>
  );
}
