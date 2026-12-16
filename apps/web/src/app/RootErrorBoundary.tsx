import { useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { AlertCircle, RotateCcw, Home } from 'lucide-react';

export function RootErrorBoundary() {
  const error = useRouteError();

  let errorMessage = 'An unexpected error occurred while loading this page.';
  let errorDetails = '';

  if (isRouteErrorResponse(error)) {
    errorMessage = error.statusText || `${error.status} ${error.data}`;
    errorDetails = String(error.data || '');
  } else if (error instanceof Error) {
    errorMessage = error.message;
    errorDetails = error.stack || '';
  } else if (typeof error === 'string') {
    errorMessage = error;
  }

  const handleReload = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.hash = '#/';
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-student-canvas flex items-center justify-center p-6 text-student-ink">
      <div className="w-full max-w-lg bg-student-card rounded-card border border-student-border shadow-lg p-8 flex flex-col items-center text-center">
        <div className="h-16 w-16 rounded-control bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mb-4">
          <AlertCircle className="h-8 w-8" />
        </div>

        <h1 className="text-xl font-bold text-student-ink mb-2">
          Something went wrong
        </h1>

        <p className="text-xs text-student-muted leading-relaxed max-w-sm mb-6">
          The application encountered an unexpected issue while rendering this view. You can reload the page or return to the main dashboard.
        </p>

        {errorMessage && (
          <div className="w-full rounded-control bg-amber-50/60 border border-amber-200/80 p-3.5 mb-6 text-left">
            <span className="text-[11px] font-bold text-amber-900 block mb-1">
              Error Notice:
            </span>
            <code className="text-[11px] text-amber-950 font-mono break-all leading-tight">
              {errorMessage}
            </code>
          </div>
        )}

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full">
          <button
            type="button"
            onClick={handleReload}
            className="w-full sm:flex-1 py-3 px-4 rounded-control bg-student-primary hover:bg-student-primary-hover text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reload Page</span>
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="w-full sm:flex-1 py-3 px-4 rounded-control bg-student-card border border-student-border hover:bg-student-soft text-student-ink text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Return to Home</span>
          </button>
        </div>

        {errorDetails && (
          <details className="w-full mt-6 text-left">
            <summary className="text-[11px] text-student-muted cursor-pointer hover:underline">
              Technical Details
            </summary>
            <pre className="mt-2 p-3 bg-slate-900 text-slate-100 rounded-lg text-[10px] font-mono overflow-x-auto max-h-40">
              {errorDetails}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
