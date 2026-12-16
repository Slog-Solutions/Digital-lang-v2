import { AlertTriangle, BookOpen, Loader2 } from 'lucide-react';
import { ApiError } from '../../../lib/api-client';

/**
 * Loading / empty / error panel shown while lesson content comes from the lab
 * server. Uses the student portal's own colours, so it reads as part of the
 * lesson page rather than a new design.
 */
export function ContentStatus({
  kind,
  title,
  detail,
  onRetry,
  compact = false,
}: {
  kind: 'loading' | 'empty' | 'error';
  title: string;
  detail?: string;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const Icon = kind === 'loading' ? Loader2 : kind === 'error' ? AlertTriangle : BookOpen;
  return (
    <div className={`flex items-center justify-center bg-student-canvas p-6 ${compact ? 'min-h-[240px]' : 'min-h-[60vh]'}`}>
      <div
        className="w-full max-w-md rounded-lg border border-student-border bg-student-card p-6 text-center"
        role={kind === 'error' ? 'alert' : 'status'}
        aria-live="polite"
      >
        <Icon
          className={`mx-auto h-6 w-6 ${kind === 'loading' ? 'animate-spin text-student-primary' : kind === 'error' ? 'text-amber-600' : 'text-student-muted'}`}
          aria-hidden
        />
        <h2 className="mt-3 text-base font-semibold text-student-ink">{title}</h2>
        {detail ? <p className="mt-1 text-sm text-student-muted">{detail}</p> : null}
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 rounded-md bg-student-primary px-4 py-2 text-sm font-medium text-white hover:bg-student-primary-hover"
          >
            Try again
          </button>
        ) : null}
      </div>
    </div>
  );
}

/** Words for a failed content request. */
export function describeContentError(error: unknown): { title: string; detail: string } {
  if (error instanceof ApiError && error.status === 404) {
    return { title: 'This lesson is not available yet', detail: 'Its content has not been added to the lab server. Please tell your teacher.' };
  }
  if (error instanceof ApiError && error.status === 401) {
    return { title: 'Please sign in again', detail: 'Your session ended before the lesson could load.' };
  }
  return {
    title: 'Could not load the lesson',
    detail: 'The lab server did not answer. Check that this computer is connected to the lab network, then try again.',
  };
}
