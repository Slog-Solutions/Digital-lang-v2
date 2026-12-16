import { Link } from 'react-router-dom';
import { ArrowRight, PanelLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LabHeaderProps {
  title: string;
  isDashboard: boolean;
  isClassControl: boolean;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  connectionLost: boolean;
  onConnectionClick?: () => void;
}

export function LabHeader({
  title,
  isDashboard,
  isClassControl,
  sidebarOpen,
  onToggleSidebar,
  connectionLost,
  onConnectionClick,
}: LabHeaderProps) {
  const HeadingTag = isDashboard ? 'h1' : 'span';

  return (
    <header
      className={cn(
        'flex items-center justify-between gap-[18px] max-[650px]:gap-[6px] print:hidden',
        isDashboard ? 'lab-header' : 'h-[62px] border-b border-transparent',
      )}
    >
      <div className="flex min-w-0 items-center gap-[18px] max-[650px]:gap-[6px]">
        <button
          type="button"
          id="railToggle"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
          aria-controls="staff-sidebar"
          aria-expanded={sidebarOpen}
          title={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
          className="-ml-[6px] inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[#45574F] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B]"
        >
          <PanelLeft className="h-[21px] w-[21px] stroke-[1.75]" aria-hidden />
        </button>

        <span className="h-[23px] w-px shrink-0 bg-[#D5DBD6] max-[650px]:hidden" aria-hidden />

        {isDashboard ? (
          <HeadingTag className="lab-header-title truncate">{title}</HeadingTag>
        ) : (
          <div className="flex min-w-0 items-center gap-2 text-[14px]">
            <Link
              to="/dashboard"
              className="hidden shrink-0 font-medium text-[#5B6964] transition-colors hover:text-[#0B473B] sm:inline"
            >
              Lab control
            </Link>
            <span className="hidden text-[#96A39D] sm:inline" aria-hidden>
              /
            </span>
            <HeadingTag className="truncate font-semibold tracking-[-0.02em] text-[#182922]">{title}</HeadingTag>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-[18px] max-[650px]:gap-[6px]">
        <button
          type="button"
          onClick={onConnectionClick}
          disabled={!onConnectionClick}
          aria-haspopup={isDashboard ? 'dialog' : undefined}
          title={connectionLost ? 'Lab connection lost — inspect or reconnect' : 'Lab connection status'}
          className={cn(
            'inline-flex items-center gap-[9px] rounded-[6px] px-[9px] py-[8px] text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] transition-colors duration-150 max-[650px]:hidden',
            connectionLost
              ? 'text-[#8C4C03] hover:bg-[#FFEFDA]/80'
              : 'text-[#4C6259] hover:bg-[#E7EEEA] hover:text-[#0B473B]',
            !onConnectionClick && 'cursor-default hover:bg-transparent',
          )}
        >
          <span
            className={cn(
              'inline-block h-[7px] w-[7px] shrink-0 rounded-full',
              connectionLost ? 'bg-[#BD7621]' : 'bg-[#1F9364]',
            )}
            aria-hidden
          />
          <span>{connectionLost ? 'Disconnected' : 'Lab connected'}</span>
        </button>

        {!isClassControl && (
          <Link
            to="/class-control"
            className={cn(
              'lab-primary-btn inline-flex min-h-[40px] min-[1470px]:min-h-[43px] items-center justify-center gap-[13px] rounded-[8px] bg-[#0B473B] px-[16px] py-[9px] text-[13px] min-[1470px]:text-[14px] font-[560] tracking-[-0.005em] text-white transition-colors duration-150 hover:bg-[#0D5D4C]',
              'max-[650px]:min-h-[36px] max-[650px]:gap-[6px] max-[650px]:px-[11px] max-[650px]:text-[12px] max-[379px]:px-[9px]',
            )}
          >
            <span>Open class control</span>
            <ArrowRight className="h-[17px] w-[17px] shrink-0 stroke-[2] max-[379px]:hidden" aria-hidden />
          </Link>
        )}
      </div>
    </header>
  );
}
