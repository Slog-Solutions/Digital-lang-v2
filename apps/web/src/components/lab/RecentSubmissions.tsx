import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { AttemptRow } from '@/lib/gradebook-api';
import { cn } from '@/lib/utils';
import {
  activityCategoryLabel,
  avatarColorClass,
  formatRelativeSubmissionTime,
  scorePercent,
  studentInitials,
} from '@/features/lab/gradebook-summary';

export interface RecentSubmissionsProps {
  attempts: AttemptRow[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelectAttempt: (attempt: AttemptRow) => void;
}

export function RecentSubmissions({
  attempts,
  isLoading,
  isError,
  onRetry,
  onSelectAttempt,
}: RecentSubmissionsProps) {
  const recent = (attempts ?? [])
    .filter((a): a is AttemptRow & { submittedAt: string } => Boolean(a.submittedAt))
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 4);

  return (
    <section
      className="lab-surface lab-split-pane pb-[7px] max-[1000px]:pb-[14px]"
      aria-labelledby="recent-submissions-title"
    >
      <div className="flex min-h-[32px] items-center justify-between gap-2">
        <h2
          id="recent-submissions-title"
          className="text-[clamp(16px,1.24vw,20px)] font-[645] leading-[1.25] tracking-[-0.03em] text-[#182922] max-[650px]:text-[15px] max-[379px]:text-[14px]"
        >
          Recent submissions
        </h2>
        <Link
          to="/gradebook"
          className="inline-flex items-center gap-[6px] whitespace-nowrap rounded-[5px] px-[4px] py-[7px] text-[12.5px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] font-[560] text-[#0A604B] transition-colors duration-150 hover:bg-[#E7EEEA] hover:text-[#0B473B] max-[650px]:gap-[3px] max-[650px]:text-[11px] max-[379px]:text-[10px]"
        >
          <span>View gradebook</span>
          <ArrowUpRight className="h-[15px] w-[15px] shrink-0 stroke-[1.75] max-[650px]:h-[13px] max-[650px]:w-[13px] max-[379px]:hidden" aria-hidden />
        </Link>
      </div>

      <div className="mt-[7px] flex flex-1 flex-col justify-center">
        {isLoading ? (
          <div className="space-y-2 py-3" aria-busy="true" aria-label="Loading recent submissions">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-[42px] rounded-[7px] bg-[#F0F3F0]/75" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 py-4 text-center text-[13px] text-[#5B6964]">
            <span>Unable to load recent submissions.</span>
            <button
              type="button"
              onClick={onRetry}
              className="rounded-[6px] border border-[#D5DFD8] bg-white px-3 py-1.5 text-[12px] font-medium text-[#182922] transition-colors hover:bg-[#F4F7F5]"
            >
              Retry
            </button>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex min-h-[120px] items-center justify-center py-4 text-[13px] text-[#5B6964]">
            No student submissions yet.
          </div>
        ) : (
          <div>
            {recent.map((attempt, index) => {
              const pct = scorePercent(attempt);
              return (
                <button
                  key={attempt.id}
                  type="button"
                  title={`${attempt.student.fullName} · ${attempt.exercise.title}`}
                  onClick={() => onSelectAttempt(attempt)}
                  className={cn(
                    'lab-record-row hover:bg-[#F6F8F6]',
                    index === 0 && 'border-t-0',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-[10px] font-[560] text-[#182922] max-[650px]:gap-[6px]">
                    <span
                      className={cn(
                        'inline-grid h-[30px] w-[30px] min-[1750px]:h-[34px] min-[1750px]:w-[34px] max-[650px]:h-[26px] max-[650px]:w-[26px] max-[379px]:hidden shrink-0 place-items-center rounded-full text-[11px] min-[1750px]:text-[12px] max-[650px]:text-[10px] font-semibold tracking-[0.005em]',
                        avatarColorClass(attempt.student.id),
                      )}
                      aria-hidden
                    >
                      {studentInitials(attempt.student.fullName)}
                    </span>
                    <span className="truncate">{attempt.student.fullName}</span>
                  </span>

                  <span className="truncate text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] max-[650px]:text-[11px] text-[#4E5E56]">
                    {activityCategoryLabel(attempt.exercise.type)}
                  </span>

                  <span
                    className={cn(
                      'text-right tabular-nums',
                      pct === null
                        ? 'text-[12px] max-[650px]:text-[11.5px] font-[480] text-[#876022]'
                        : 'text-[13px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] max-[650px]:text-[11.5px] font-[610] text-[#182922]',
                    )}
                  >
                    {pct === null ? 'Pending' : `${pct}%`}
                  </span>

                  <small className="ml-[5px] min-w-[61px] text-right text-[12px] min-[1470px]:text-[13.6px] min-[1750px]:text-[14.5px] text-[#62716A] max-[650px]:hidden">
                    {formatRelativeSubmissionTime(attempt.submittedAt)}
                  </small>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
