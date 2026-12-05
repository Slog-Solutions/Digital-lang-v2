import { useState, useEffect, useRef } from 'react';
import { CheckCircle2, LogOut, Clock, ArrowRight, AlertTriangle } from 'lucide-react';
import { getActiveLessonDurationSeconds, formatDurationCompact } from './resultTracker';

export interface PendingTaskCheckResult {
  hasPending: boolean;
  message?: string;
  targetElement?: HTMLElement | null;
}

export interface LessonSaveExitFooterProps {
  lessonTitle: string;
  onSaveAndExit: () => void;
  onNextLesson?: () => void;
  nextLessonTitle?: string;
  buttonLabel?: string;
  className?: string;
  /** Explicit flag if this view knows tasks are pending */
  hasPendingTasks?: boolean;
  /** Custom warning message to show when tasks are pending */
  pendingWarningMessage?: string;
  /** Custom callback returning boolean, string message, or PendingTaskCheckResult */
  onCheckPendingTasks?: () => boolean | string | PendingTaskCheckResult | null;
}

function highlightPendingElement(el: HTMLElement) {
  try {
    el.classList.add('ring-4', 'ring-amber-400', 'ring-offset-2', 'transition-all');
    setTimeout(() => {
      el.classList.remove('ring-4', 'ring-amber-400', 'ring-offset-2');
    }, 3000);
  } catch {
    // ignore
  }
}

/**
 * Universal DOM inspector that scans the lesson container above the footer
 * to detect any genuinely unsubmitted submit buttons, unchecked tests, or unattended questions.
 * Accurately skips sections or buttons that are already submitted, evaluated, or optional.
 */
export function checkPendingLessonTasks(
  referenceElement?: HTMLElement | null
): PendingTaskCheckResult {
  if (typeof document === 'undefined') {
    return { hasPending: false };
  }

  // 1. Find the lesson container (main, article, or fallback to body)
  const container =
    referenceElement?.closest('main, [role="main"], .lesson-container, article') ||
    document.querySelector('main') ||
    document.body;

  // 2. Scan for unsubmitted action buttons in the container (excluding footer, header, and navigation)
  const allButtons = Array.from(
    container.querySelectorAll<HTMLButtonElement | HTMLElement>(
      'button, [role="button"], input[type="submit"]'
    )
  );

  const ignoredLabelsRegex =
    /^(save & quit|save & exit|save and quit|save and exit|next lesson|retake|reset|cancel|close|back to dashboard|back|listen|listen to|play|pause|mute|clear|sample|delete|stop|download|copy|view|toggle|expand|collapse|0\.75|1×|1\.25|update|resubmit|re-submit|re-evaluate|edit|keep working)/i;

  const submitActionRegex =
    /(submit|check grammar|calculate final score|check answers|check my answers|check order|grade paper|evaluate writing|evaluate speech)/i;

  for (const btn of allButtons) {
    // Ignore buttons inside the footer, header, next-lesson, or save-quit buttons
    if (
      btn.closest('[data-lesson-footer]') ||
      btn.closest('[data-next-lesson-btn]') ||
      btn.closest('[data-save-quit-btn]') ||
      btn.closest('header')
    ) {
      continue;
    }

    // Must be visible in DOM
    if (!btn.offsetParent && btn.style.display === 'none') {
      continue;
    }

    // Explicitly marked as submitted
    if (
      btn.getAttribute('data-task-submitted') === 'true' ||
      btn.getAttribute('data-submitted') === 'true'
    ) {
      continue;
    }

    const text = (btn.textContent || (btn as HTMLInputElement).value || '').trim();
    if (!text) continue;

    // Skip ignored labels (update, resubmit, retake, clear, etc.)
    if (ignoredLabelsRegex.test(text)) {
      continue;
    }

    // Don't flag already submitted buttons (e.g. "Quiz Submitted ✓", "Tasks Submitted", "Saved & Submitted")
    if (/submitted|already submitted|saved & submitted/i.test(text)) {
      continue;
    }

    const parentContainer =
      btn.closest('section, article, .task-card, [data-task-container]') ||
      btn.parentElement;

    if (parentContainer) {
      // If the parent container is explicitly marked as submitted
      if (
        parentContainer.getAttribute('data-task-submitted') === 'true' ||
        parentContainer.getAttribute('data-submitted') === 'true'
      ) {
        continue;
      }

      // Check if container already contains a clear success indicator / badge
      const containerText = parentContainer.textContent || '';
      const hasSubmittedText =
        /(saved & submitted|already submitted|tasks submitted|submission complete|offline evaluation complete|assessment complete|graded|review your answers|evaluation complete|submitted text|report card|attempt history)/i.test(
          containerText
        );

      if (hasSubmittedText) {
        const hasSuccessBadge = parentContainer.querySelector(
          '.text-emerald-600, .text-emerald-700, .bg-emerald-50, .border-emerald-200, .border-emerald-300'
        );
        if (hasSuccessBadge) {
          continue; // Task in this section is already submitted!
        }
      }

      // If button is disabled and its input/textarea is empty, it's an untouched practice field (not a blocking pending task)
      if (btn instanceof HTMLButtonElement && btn.disabled) {
        const inputField = parentContainer.querySelector<HTMLTextAreaElement | HTMLInputElement>(
          'textarea, input[type="text"]'
        );
        if (inputField && !inputField.value.trim()) {
          continue;
        }
      }
    }

    // Check if it's an unsubmitted task action button
    if (submitActionRegex.test(text)) {
      return {
        hasPending: true,
        message: `Task pending of this lesson! Please complete and click "${text}" before leaving.`,
        targetElement: btn as HTMLElement,
      };
    }
  }

  // 3. Scan for unattended radio question groups that have no option selected
  const radioInputs = Array.from(
    container.querySelectorAll<HTMLInputElement>('input[type="radio"]:not([disabled])')
  );
  if (radioInputs.length > 0) {
    const radioGroups = new Map<string, HTMLInputElement[]>();
    for (const radio of radioInputs) {
      const name = radio.name || radio.getAttribute('name') || 'default_group';
      if (!radioGroups.has(name)) radioGroups.set(name, []);
      radioGroups.get(name)!.push(radio);
    }

    for (const [, radios] of radioGroups.entries()) {
      const hasChecked = radios.some((r) => r.checked);
      if (!hasChecked && radios[0]?.offsetParent) {
        // Only flag if parent section isn't already submitted
        const parentSec = radios[0].closest('section');
        if (
          parentSec &&
          /(assessment complete|quiz complete|review your answers|results review)/i.test(
            parentSec.textContent || ''
          )
        ) {
          continue;
        }

        return {
          hasPending: true,
          message: 'Task pending of this lesson: Please answer all questions before submitting.',
          targetElement: radios[0],
        };
      }
    }
  }

  // 4. Scan for text indicators like "X / Y answered" where X < Y (only in active unsubmitted quizzes)
  const progressBadges = Array.from(
    container.querySelectorAll<HTMLElement>('span, p, div')
  );
  for (const badge of progressBadges) {
    if (badge.children.length > 0) continue;
    const t = badge.textContent || '';
    const match = t.match(/(\d+)\s*\/\s*(\d+)\s+answered/i);
    if (match) {
      const answered = parseInt(match[1], 10);
      const total = parseInt(match[2], 10);
      if (answered < total && badge.offsetParent) {
        const parentSec = badge.closest('section');
        if (
          parentSec &&
          /(assessment complete|quiz complete|review your answers|results review)/i.test(
            parentSec.textContent || ''
          )
        ) {
          continue;
        }

        return {
          hasPending: true,
          message: `Task pending of this lesson: Only ${answered} of ${total} questions answered. Please complete all questions before leaving.`,
          targetElement: badge,
        };
      }
    }
  }

  return { hasPending: false };
}

/** Standalone button that saves progress and triggers navigation to the next upcoming lesson */
export function NextLessonButton({
  onBeforeNavigate,
  className = '',
  buttonLabel = 'Next Lesson',
  hasPendingTasks,
  pendingWarningMessage,
  onCheckPendingTasks,
}: {
  onBeforeNavigate?: () => void;
  className?: string;
  buttonLabel?: string;
  hasPendingTasks?: boolean;
  pendingWarningMessage?: string;
  onCheckPendingTasks?: () => boolean | string | PendingTaskCheckResult | null;
}) {
  const [pendingWarning, setPendingWarning] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    // 1. Direct prop check
    if (hasPendingTasks) {
      const msg = pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before proceeding.';
      setPendingWarning(msg);
      return;
    }

    // 2. Custom check callback (AUTHORITATIVE)
    if (onCheckPendingTasks) {
      const res = onCheckPendingTasks();
      if (res) {
        if (typeof res === 'string') {
          setPendingWarning(res);
          return;
        }
        if (typeof res === 'boolean' && res) {
          setPendingWarning(pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before proceeding.');
          return;
        }
        if (typeof res === 'object' && res.hasPending) {
          setPendingWarning(res.message || pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before proceeding.');
          if (res.targetElement) {
            res.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightPendingElement(res.targetElement);
          }
          return;
        }
      }
      // Explicit callback reported no pending tasks -> proceed directly!
      setPendingWarning(null);
    } else {
      // 3. Fallback universal DOM check (only if no explicit callback was passed)
      const domCheck = checkPendingLessonTasks(btnRef.current);
      if (domCheck.hasPending) {
        setPendingWarning(domCheck.message || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.');
        if (domCheck.targetElement) {
          domCheck.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          highlightPendingElement(domCheck.targetElement);
        }
        return;
      }
      setPendingWarning(null);
    }

    if (typeof window !== 'undefined' && (window as any).labLessonNavigation) {
      (window as any).labLessonNavigation.triggerNextLesson();
    }
    if (onBeforeNavigate) {
      try {
        onBeforeNavigate();
      } catch (err) {
        console.error('Error executing onBeforeNavigate in NextLessonButton:', err);
      }
    }
    // Automatically trigger save and navigation if onBeforeNavigate did not advance synchronously
    if (typeof window !== 'undefined' && (window as any).labLessonNavigation) {
      setTimeout(() => {
        if ((window as any).labLessonNavigation && (window as any).labLessonNavigation.isPendingNext?.()) {
          (window as any).labLessonNavigation.goToNextLesson();
        }
      }, 50);
    }
  };

  return (
    <div className="relative inline-flex items-center" data-next-lesson-btn>
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:from-student-primary-hover hover:to-student-primary active:scale-95 transition-all shadow-md shrink-0 cursor-pointer ${className}`}
        title="Save progress and open the next upcoming lesson"
      >
        <span>{buttonLabel}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      {pendingWarning && (
        <div
          role="alert"
          className="absolute bottom-full mb-2 right-0 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-xl whitespace-nowrap animate-in fade-in zoom-in-95"
        >
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{pendingWarning}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPendingWarning(null);
            }}
            className="ml-1 text-amber-700 hover:text-amber-950 font-black cursor-pointer text-xs"
            title="Dismiss warning"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

/** Standalone Save & Quit button with built-in pending tasks validation */
export function LessonSaveQuitButton({
  onSaveAndExit,
  className = '',
  buttonLabel = 'Save & Quit',
  hasPendingTasks,
  pendingWarningMessage,
  onCheckPendingTasks,
}: {
  onSaveAndExit: () => void;
  className?: string;
  buttonLabel?: string;
  hasPendingTasks?: boolean;
  pendingWarningMessage?: string;
  onCheckPendingTasks?: () => boolean | string | PendingTaskCheckResult | null;
}) {
  const [pendingWarning, setPendingWarning] = useState<string | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (hasPendingTasks) {
      setPendingWarning(pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before leaving.');
      return;
    }

    if (onCheckPendingTasks) {
      const res = onCheckPendingTasks();
      if (res) {
        if (typeof res === 'string') {
          setPendingWarning(res);
          return;
        }
        if (typeof res === 'boolean' && res) {
          setPendingWarning(pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before leaving.');
          return;
        }
        if (typeof res === 'object' && res.hasPending) {
          setPendingWarning(res.message || pendingWarningMessage || 'Task pending of this lesson! Please complete all tasks before leaving.');
          if (res.targetElement) {
            res.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightPendingElement(res.targetElement);
          }
          return;
        }
      }
      setPendingWarning(null);
    } else {
      const domCheck = checkPendingLessonTasks(btnRef.current);
      if (domCheck.hasPending) {
        setPendingWarning(domCheck.message || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.');
        if (domCheck.targetElement) {
          domCheck.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
          highlightPendingElement(domCheck.targetElement);
        }
        return;
      }
      setPendingWarning(null);
    }

    onSaveAndExit();
  };

  return (
    <div className="relative inline-flex items-center" data-save-quit-btn>
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        className={`flex items-center gap-1.5 rounded-xl bg-student-primary px-3.5 py-1.5 text-xs font-bold text-white hover:bg-student-primary transition-all shadow-sm cursor-pointer shrink-0 ${className}`}
      >
        <CheckCircle2 className="h-4 w-4" />
        <span>{buttonLabel}</span>
      </button>

      {pendingWarning && (
        <div
          role="alert"
          className="absolute bottom-full mb-2 right-0 z-50 flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 shadow-xl whitespace-nowrap animate-in fade-in zoom-in-95"
        >
          <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
          <span>{pendingWarning}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setPendingWarning(null);
            }}
            className="ml-1 text-amber-700 hover:text-amber-950 font-black cursor-pointer text-xs"
            title="Dismiss warning"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}

/** Shared end-of-lesson footer allowing students to save calculated lesson duration, mark a lesson done, or advance to the next upcoming lesson. */
export function LessonSaveExitFooter({
  lessonTitle,
  onSaveAndExit,
  onNextLesson,
  nextLessonTitle,
  buttonLabel = 'Save & Quit',
  className = '',
  hasPendingTasks,
  pendingWarningMessage,
  onCheckPendingTasks,
}: LessonSaveExitFooterProps) {
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => getActiveLessonDurationSeconds());
  const [pendingWarning, setPendingWarning] = useState<string | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  const [nextInfo, setNextInfo] = useState<{ title: string } | null>(() => {
    if (onNextLesson) return { title: nextLessonTitle || 'Next Lesson' };
    if (typeof window !== 'undefined' && (window as any).labLessonNavigation) {
      return (window as any).labLessonNavigation.getNextLesson();
    }
    return null;
  });

  useEffect(() => {
    // Keep live duration in sync every second while student is in the lesson
    const interval = setInterval(() => {
      setElapsedSeconds(getActiveLessonDurationSeconds());
      if (!onNextLesson && typeof window !== 'undefined' && (window as any).labLessonNavigation) {
        setNextInfo((window as any).labLessonNavigation.getNextLesson());
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [onNextLesson]);

  const formattedElapsed = formatDurationCompact(elapsedSeconds);

  const validatePendingTasks = (): boolean => {
    // 1. Direct boolean flag
    if (hasPendingTasks) {
      const msg = pendingWarningMessage || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.';
      setPendingWarning(msg);
      return false;
    }

    // 2. Custom check callback (AUTHORITATIVE)
    if (onCheckPendingTasks) {
      const res = onCheckPendingTasks();
      if (res) {
        if (typeof res === 'string') {
          setPendingWarning(res);
          return false;
        }
        if (typeof res === 'boolean' && res) {
          setPendingWarning(pendingWarningMessage || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.');
          return false;
        }
        if (typeof res === 'object' && res.hasPending) {
          setPendingWarning(res.message || pendingWarningMessage || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.');
          if (res.targetElement) {
            res.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            highlightPendingElement(res.targetElement);
          }
          return false;
        }
      }
      // Authoritative callback returned null -> tasks are complete!
      setPendingWarning(null);
      return true;
    }

    // 3. Fallback universal DOM inspection (only if no explicit callback is provided)
    const domCheck = checkPendingLessonTasks(footerRef.current);
    if (domCheck.hasPending) {
      setPendingWarning(domCheck.message || 'Task pending of this lesson! Please complete and submit all tasks above before leaving.');
      if (domCheck.targetElement) {
        domCheck.targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        highlightPendingElement(domCheck.targetElement);
      }
      return false;
    }

    setPendingWarning(null);
    return true;
  };

  const handleSaveClick = () => {
    if (!validatePendingTasks()) return;
    onSaveAndExit();
  };

  const handleNextClick = () => {
    if (!validatePendingTasks()) return;

    if (typeof window !== 'undefined' && (window as any).labLessonNavigation) {
      (window as any).labLessonNavigation.triggerNextLesson();
    }
    if (onNextLesson) {
      try {
        onNextLesson();
      } catch (e) {
        console.error('onNextLesson error in LessonSaveExitFooter:', e);
      }
    }
    // Automatically perform the full Save & Exit logic
    onSaveAndExit();
  };

  const resolvedNextTitle = nextLessonTitle || nextInfo?.title;

  return (
    <section
      ref={footerRef}
      data-lesson-footer
      className={`rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/85 via-white to-student-soft/60 p-5 shadow-xs mt-6 shrink-0 ${className}`}
    >
      {/* ── PENDING TASK WARNING BANNER ── */}
      {pendingWarning && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50/95 px-4 py-2.5 text-xs font-bold text-amber-900 shadow-xs mb-4 animate-in fade-in"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>{pendingWarning}</span>
          </div>
          <button
            type="button"
            onClick={() => setPendingWarning(null)}
            className="text-amber-700 hover:text-amber-950 font-black px-1.5 py-0.5 rounded-md hover:bg-amber-100 transition-colors cursor-pointer shrink-0 text-xs"
            title="Dismiss warning"
          >
            ✕ Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-student-ink">
              Complete {lessonTitle}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-student-muted">
            <span>
              Click <strong>{buttonLabel}</strong> to save your progress and return to dashboard, or click{' '}
              <strong className="text-student-primary">Next Lesson</strong> to proceed directly.
            </span>
            {elapsedSeconds > 0 && (
              <span className="inline-flex items-center gap-1.5 font-bold text-student-primary bg-student-soft px-2.5 py-0.5 rounded-md border border-student-primary/20">
                <Clock className="h-3.5 w-3.5 text-student-primary" />
                <span>Active Lesson Duration: {formattedElapsed}</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleSaveClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 active:scale-95 transition-all shadow-xs shrink-0 cursor-pointer"
            title={`Click to stop timer and save lesson duration (${formattedElapsed}) to Scores & Progress`}
          >
            <LogOut className="h-4 w-4" />
            <span>{buttonLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleNextClick}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-student-primary to-student-primary px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:from-student-primary-hover hover:to-student-primary active:scale-95 transition-all shadow-md shrink-0 cursor-pointer"
            title={resolvedNextTitle ? `Save progress and proceed to: ${resolvedNextTitle}` : 'Save progress and open next lesson'}
          >
            <span>Next Lesson</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
