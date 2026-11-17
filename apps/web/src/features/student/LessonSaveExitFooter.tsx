import { useState, useEffect } from 'react';
import { CheckCircle2, LogOut, Clock } from 'lucide-react';
import { getActiveLessonDurationSeconds, formatDurationCompact } from './resultTracker';

interface LessonSaveExitFooterProps {
  lessonTitle: string;
  onSaveAndExit: () => void;
  buttonLabel?: string;
}

/** Shared end-of-lesson footer allowing students to save calculated lesson duration and mark a lesson done. */
export function LessonSaveExitFooter({
  lessonTitle,
  onSaveAndExit,
  buttonLabel = 'Save & Quit',
}: LessonSaveExitFooterProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => getActiveLessonDurationSeconds());

  useEffect(() => {
    // Keep live duration in sync every second while student is in the lesson
    const interval = setInterval(() => {
      setElapsedSeconds(getActiveLessonDurationSeconds());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formattedElapsed = formatDurationCompact(elapsedSeconds);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/85 via-white to-[#eeedff]/60 p-5 shadow-xs mt-6 shrink-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-[#202438]">
              Complete {lessonTitle}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5d6377]">
            <span>
              Click <strong>{buttonLabel}</strong> to save your progress and return to the dashboard (you can re-attempt anytime).
            </span>
            {elapsedSeconds > 0 && (
              <span className="inline-flex items-center gap-1.5 font-bold text-[#5555d9] bg-[#eeedff] px-2.5 py-0.5 rounded-md border border-[#5555d9]/20">
                <Clock className="h-3.5 w-3.5 text-[#5555d9]" />
                <span>Active Lesson Duration: {formattedElapsed}</span>
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onSaveAndExit}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-xs shrink-0 cursor-pointer"
          title={`Click to stop timer and save lesson duration (${formattedElapsed}) to Scores & Progress`}
        >
          <LogOut className="h-4 w-4" />
          <span>{buttonLabel}</span>
        </button>
      </div>
    </section>
  );
}

