import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

interface HoverCardContextValue {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  openWithDelay: (delayMs?: number) => void;
  closeWithDelay: (closeDelayMs?: number) => void;
  cancelTimers: () => void;
}

const HoverCardContext = React.createContext<HoverCardContextValue | null>(null);

export interface HoverCardProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function HoverCard({
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
}: HoverCardProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const setOpen = React.useCallback(
    (value: React.SetStateAction<boolean>) => {
      const next = typeof value === 'function' ? value(open) : value;
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, open, onOpenChange]
  );

  const cancelTimers = React.useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const openWithDelay = React.useCallback(
    (delayMs = 100) => {
      cancelTimers();
      if (delayMs <= 0) {
        setOpen(true);
      } else {
        timerRef.current = setTimeout(() => {
          setOpen(true);
        }, delayMs);
      }
    },
    [cancelTimers, setOpen]
  );

  const closeWithDelay = React.useCallback(
    (closeDelayMs = 200) => {
      cancelTimers();
      if (closeDelayMs <= 0) {
        setOpen(false);
      } else {
        timerRef.current = setTimeout(() => {
          setOpen(false);
        }, closeDelayMs);
      }
    },
    [cancelTimers, setOpen]
  );

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        cancelTimers();
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelTimers();
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      cancelTimers();
    };
  }, [open, cancelTimers, setOpen]);

  return (
    <HoverCardContext.Provider
      value={{
        open,
        setOpen,
        openWithDelay,
        closeWithDelay,
        cancelTimers,
      }}
    >
      <div ref={containerRef} className="relative inline-flex items-center">
        {children}
      </div>
    </HoverCardContext.Provider>
  );
}

export interface HoverCardTriggerProps extends React.ComponentProps<'div'> {
  delay?: number;
  closeDelay?: number;
  asChild?: boolean;
  render?: React.ReactElement<{
    className?: string;
    onMouseEnter?: (e: React.MouseEvent) => void;
    onMouseLeave?: (e: React.MouseEvent) => void;
    onClick?: (e: React.MouseEvent) => void;
    onFocus?: (e: React.FocusEvent) => void;
    onBlur?: (e: React.FocusEvent) => void;
  }>;
}

export function HoverCardTrigger({
  delay = 100,
  closeDelay = 200,
  asChild = false,
  render,
  children,
  className,
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: HoverCardTriggerProps) {
  const ctx = React.useContext(HoverCardContext);

  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseEnter?.(e);
    ctx?.openWithDelay(delay);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    onMouseLeave?.(e);
    ctx?.closeWithDelay(closeDelay);
  };

  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    onFocus?.(e);
    ctx?.openWithDelay(delay);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    onBlur?.(e);
    ctx?.closeWithDelay(closeDelay);
  };

  if (render) {
    return React.cloneElement(render, {
      className: cn(render.props.className),
      onMouseEnter: (e: React.MouseEvent) => {
        render.props.onMouseEnter?.(e);
        ctx?.openWithDelay(delay);
      },
      onMouseLeave: (e: React.MouseEvent) => {
        render.props.onMouseLeave?.(e);
        ctx?.closeWithDelay(closeDelay);
      },
      onFocus: (e: React.FocusEvent) => {
        render.props.onFocus?.(e);
        ctx?.openWithDelay(delay);
      },
      onBlur: (e: React.FocusEvent) => {
        render.props.onBlur?.(e);
        ctx?.closeWithDelay(closeDelay);
      },
    });
  }

  const Comp = asChild ? Slot : 'div';
  return (
    <Comp
      data-slot="hover-card-trigger"
      className={cn('inline-flex items-center cursor-pointer', className)}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      {...props}
    >
      {children}
    </Comp>
  );
}

export interface HoverCardContentProps extends React.ComponentProps<'div'> {
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
}

export function HoverCardContent({
  align = 'center',
  sideOffset = 8,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  ...props
}: HoverCardContentProps) {
  const ctx = React.useContext(HoverCardContext);

  if (!ctx?.open) return null;

  const alignClass =
    align === 'start'
      ? 'left-0'
      : align === 'end'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';

  return (
    <div
      data-slot="hover-card-content"
      style={{ marginTop: `${sideOffset}px` }}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        ctx.cancelTimers();
      }}
      onMouseLeave={(e) => {
        onMouseLeave?.(e);
        ctx.closeWithDelay(150);
      }}
      className={cn(
        'absolute top-full z-50 rounded-2xl border border-[#e7e9ef] bg-white p-4 text-[#202438] shadow-xl outline-none transition-all',
        alignClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
