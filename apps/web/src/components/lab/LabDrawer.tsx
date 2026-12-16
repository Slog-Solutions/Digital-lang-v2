import type { ReactNode } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowLeft, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LabDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  contextLabel?: string;
  onBack?: () => void;
  backLabel?: string;
  children: ReactNode;
}

/**
 * Accessible right-side slide-in drawer built on Radix Dialog:
 * handles Escape dismissal, backdrop click, focus trapping, and focus return.
 */
export function LabDrawer({
  open,
  onOpenChange,
  title,
  contextLabel = 'Lab control',
  onBack,
  backLabel = 'Back',
  children,
}: LabDrawerProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#051C16]/[0.29]" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'lab-drawer-content fixed inset-y-0 right-0 z-50 w-full max-w-[436px] overflow-y-auto border-l border-[#E3E8E4] bg-white text-[#182922] focus:outline-none',
          )}
        >
          <div className="px-[25px] pb-[30px] pt-[26px] max-[650px]:px-[18px]">
            <div className="mb-[25px] flex items-center justify-between text-[12px] text-[#5B6964] max-[650px]:mb-[15px]">
              {onBack ? (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-[8px] rounded-[6px] px-1.5 py-1 font-[520] text-[#0B473B] transition-colors duration-150 hover:bg-[#E7EEEA]"
                >
                  <ArrowLeft className="h-4 w-4 stroke-[1.75]" aria-hidden />
                  <span>{backLabel}</span>
                </button>
              ) : (
                <span>{contextLabel}</span>
              )}

              <DialogPrimitive.Close
                aria-label="Close details"
                className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[7px] text-[#5B6964] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B]"
              >
                <X className="h-[18px] w-[18px] stroke-[1.75]" aria-hidden />
              </DialogPrimitive.Close>
            </div>

            <DialogPrimitive.Title className="mb-[12px] text-[25px] font-[645] leading-[1.25] tracking-[-0.045em] text-[#182922]">
              {title}
            </DialogPrimitive.Title>

            {children}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function DrawerDataLine({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-[12px] border-b border-[#EBEEEB] py-[15px] text-[13px] text-[#5B6964] first:border-t">
      <span>{label}</span>
      <strong className="inline-flex items-center gap-[6px] text-right font-[580] text-[#182922]">{value}</strong>
    </div>
  );
}
