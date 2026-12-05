import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

interface DropdownMenuContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const DropdownMenuContext = React.createContext<DropdownMenuContextValue | null>(null);

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div ref={containerRef} className="relative inline-flex items-center">
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export interface DropdownMenuTriggerProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
  render?: React.ReactElement<{ className?: string; onClick?: (e: React.MouseEvent) => void }>;
}

export function DropdownMenuTrigger({
  asChild,
  render,
  children,
  className,
  ...props
}: DropdownMenuTriggerProps) {
  const ctx = React.useContext(DropdownMenuContext);
  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    ctx?.setOpen((prev) => !prev);
  };

  if (render) {
    const rProps = render.props;
    return React.cloneElement(render, {
      className: cn('cursor-pointer focus:outline-none', className, rProps?.className),
      onClick: (e: React.MouseEvent) => {
        rProps?.onClick?.(e);
        toggle(e);
      },
      ...props,
    } as Record<string, unknown>);
  }

  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      type={!asChild ? 'button' : undefined}
      onClick={toggle}
      className={cn('cursor-pointer focus:outline-none', className)}
      {...props}
    >
      {children}
    </Comp>
  );
}

export interface DropdownMenuContentProps extends React.ComponentProps<'div'> {
  align?: 'start' | 'center' | 'end';
}

export function DropdownMenuContent({
  align = 'start',
  className,
  children,
  ...props
}: DropdownMenuContentProps) {
  const ctx = React.useContext(DropdownMenuContext);
  if (!ctx?.open) return null;

  return (
    <div
      className={cn(
        'absolute top-full z-50 mt-1 min-w-[220px] max-h-72 overflow-y-auto rounded-control border border-border bg-card p-1 text-foreground shadow-lg animate-in fade-in-0 zoom-in-95',
        align === 'end' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownMenuGroup({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return <div className={cn('space-y-0.5', className)} {...props} />;
}

export interface DropdownMenuItemProps extends React.ComponentProps<'button'> {
  asChild?: boolean;
}

export function DropdownMenuItem({
  asChild,
  className,
  onClick,
  children,
  ...props
}: DropdownMenuItemProps) {
  const ctx = React.useContext(DropdownMenuContext);
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      type={!asChild ? 'button' : undefined}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        ctx?.setOpen(false);
      }}
      className={cn(
        'flex w-full cursor-pointer items-center gap-2 rounded-field px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none text-left',
        className
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return <div className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />;
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      className={cn('px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground', className)}
      {...props}
    />
  );
}
