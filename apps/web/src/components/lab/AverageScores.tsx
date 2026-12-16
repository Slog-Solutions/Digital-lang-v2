import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  BookOpenCheck,
  Check,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  Headphones,
  Mic,
  PenLine,
  SpellCheck,
  type LucideIcon,
} from 'lucide-react';
import type { AttemptRow } from '@/lib/gradebook-api';
import { cn } from '@/lib/utils';
import {
  computeAverageScoresByCategory,
  SCORE_PERIOD_LABELS,
  type CategoryScoreSummary,
  type ScorePeriod,
} from '@/features/lab/gradebook-summary';

function categoryIcon(type: string): LucideIcon {
  switch (type) {
    case 'LISTENING_TEST':
      return Headphones;
    case 'READING_TEST':
      return BookOpen;
    case 'VOCABULARY_TEST':
      return SpellCheck;
    case 'WRITING_TEST':
      return PenLine;
    case 'PRONUNCIATION':
    case 'PRONUNCIATION_TEST':
      return Mic;
    case 'CONTENT_EXERCISE':
      return BookOpenCheck;
    case 'ENGLISH_COURSE':
      return GraduationCap;
    default:
      return ClipboardList;
  }
}

export interface AverageScoresProps {
  attempts: AttemptRow[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onSelectCategory: (category: CategoryScoreSummary, period: ScorePeriod) => void;
}

const PERIOD_OPTIONS: ScorePeriod[] = ['7d', '30d', 'all'];

export function AverageScores({
  attempts,
  isLoading,
  isError,
  onSelectCategory,
}: AverageScoresProps) {
  const [period, setPeriod] = useState<ScorePeriod>('7d');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!menuWrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const { rows, hasAnyScored } = useMemo(
    () => computeAverageScoresByCategory(attempts ?? [], period),
    [attempts, period],
  );

  return (
    <section
      className="lab-surface lab-split-pane pb-[7px] max-[1000px]:pb-[14px]"
      aria-labelledby="average-scores-title"
    >
      <div className="flex min-h-[32px] items-center justify-between gap-2">
        <h2
          id="average-scores-title"
          className="text-[clamp(16px,1.24vw,20px)] font-[645] leading-[1.25] tracking-[-0.03em] text-[#182922] max-[650px]:text-[15px] max-[379px]:text-[14px]"
        >
          Average scores
        </h2>

        <div ref={menuWrapRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className="inline-flex items-center gap-[6px] whitespace-nowrap rounded-[6px] border border-[#E3E8E4] px-[9px] py-[6px] min-[1470px]:px-[10px] text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[470] text-[#46594F] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B]"
          >
            <span>{SCORE_PERIOD_LABELS[period]}</span>
            <ChevronDown className="h-[14px] w-[14px] stroke-[1.75]" aria-hidden />
          </button>

          {menuOpen && (
            <div
              role="menu"
              aria-label="Score date range"
              className="lab-menu-popover absolute right-0 top-full z-30 mt-[7px] min-w-[164px] rounded-[11px] border border-[#DAE3DD] bg-white p-[6px] text-[#182922] shadow-[0_8px_34px_rgba(8,40,27,0.1)]"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPeriod(opt);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-[10px] rounded-[6px] px-[12px] py-[9px] text-left text-[13px] transition-colors duration-150 hover:bg-[#F6F8F6]"
                >
                  <span>{SCORE_PERIOD_LABELS[opt]}</span>
                  {period === opt && <Check className="ml-auto h-4 w-4 text-[#14745B]" aria-hidden />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-1 flex flex-1 flex-col justify-evenly">
        {isLoading ? (
          <div className="space-y-2.5 py-3" aria-busy="true" aria-label="Loading average scores">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[30px] rounded-[6px] bg-[#F0F3F0]/75" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex min-h-[120px] items-center justify-center py-4 text-[13px] text-[#5B6964]">
            Unable to calculate scores right now.
          </div>
        ) : !hasAnyScored ? (
          <div className="flex min-h-[120px] items-center justify-center py-4 text-center text-[13px] text-[#5B6964]">
            No scored assessments in {SCORE_PERIOD_LABELS[period].toLowerCase()}.
          </div>
        ) : (
          <div className="my-[4px] flex flex-1 flex-col justify-evenly">
            {rows.map((row) => {
              const Icon = categoryIcon(row.type);
              const pct = row.average ?? 0;
              return (
                <button
                  key={row.type}
                  type="button"
                  onClick={() => onSelectCategory(row, period)}
                  className="lab-score-row group rounded-[6px] px-1 transition-colors duration-150 hover:bg-[#F6F8F6] max-[1000px]:min-h-[45px]"
                >
                  <span className="flex min-w-0 items-center gap-[8px] font-[480]">
                    <Icon
                      className="h-4 w-4 shrink-0 stroke-[1.75] text-[#65766C] max-[1200px]:min-[1001px]:h-[15px] max-[1200px]:min-[1001px]:w-[15px]"
                      aria-hidden
                    />
                    <span className="truncate text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] max-[575px]:text-[12px]">
                      {row.label}
                    </span>
                  </span>

                  <div className="h-[7px] w-full overflow-hidden rounded-[3px] bg-[#EDF2EF]">
                    <i
                      className={cn(
                        'block h-full rounded-[3px] transition-colors duration-150',
                        row.average !== null ? 'bg-[#34846D] group-hover:bg-[#0B473B]' : 'bg-transparent',
                      )}
                      style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
                    />
                  </div>

                  <b className="text-right text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[600] text-[#182922] tabular-nums max-[575px]:text-[12px]">
                    {row.average !== null ? `${row.average}%` : '—'}
                  </b>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
