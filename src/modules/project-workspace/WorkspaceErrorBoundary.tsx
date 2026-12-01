import { useCallback, useState, type ErrorInfo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ErrorBoundary as ReactErrorBoundary,
  type FallbackProps,
} from 'react-error-boundary';

type ErrorFallbackProps = FallbackProps & {
  showDetails: boolean;
  componentStack: string | null;
};

type WorkspaceErrorBoundaryProps = {
  children: ReactNode;
  showDetails?: boolean;
  onRetry?: () => void;
  resetKeys?: unknown[];
};

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return String(error);
}

function ErrorFallback({
  error,
  resetErrorBoundary,
  showDetails,
  componentStack,
}: ErrorFallbackProps) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center max-md:min-h-full max-md:bg-background max-md:px-5 max-md:pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
      <div className="max-w-md rounded-lg border border-red-200 bg-red-50 p-6 max-md:w-full max-md:rounded-[20px] max-md:border-foreground/[0.08] max-md:bg-card max-md:p-5 max-md:text-left">
        <div className="mb-4 flex items-center max-md:mb-2">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-400 max-md:text-red-500" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h3 className="ml-3 text-sm font-medium text-red-800 max-md:text-[17px] max-md:font-semibold max-md:text-foreground">{t('misc.errorTitle')}</h3>
        </div>
        <div className="text-sm text-red-700 max-md:text-[15px] max-md:text-muted-foreground">
          <p className="mb-2">{t('misc.errorDescription')}</p>
          {showDetails && (
            <details className="mt-4">
              <summary className="cursor-pointer font-mono text-xs max-md:flex max-md:min-h-[44px] max-md:items-center max-md:font-sans max-md:text-[13px]">{t('misc.errorDetails')}</summary>
              <pre className="mt-2 max-h-40 overflow-auto rounded bg-red-100 p-2 text-xs max-md:rounded-xl max-md:bg-muted max-md:p-3 max-md:text-[12px] max-md:text-foreground">
                {formatError(error)}
                {componentStack}
              </pre>
            </details>
          )}
        </div>
        <div className="mt-4 max-md:mt-5">
          <button
            onClick={resetErrorBoundary}
            className="rounded bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 max-md:h-12 max-md:w-full max-md:rounded-full max-md:bg-foreground max-md:text-[15px] max-md:font-semibold max-md:text-background max-md:hover:bg-foreground/90 max-md:focus:ring-ring"
          >
            {t('misc.tryAgain', { defaultValue: 'Try Again' })}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Wraps the chat view in WorkspaceMain so a render error there cannot take down the whole workspace. */
function WorkspaceErrorBoundary({
  children,
  showDetails = false,
  onRetry = undefined,
  resetKeys = undefined,
}: WorkspaceErrorBoundaryProps) {
  const [componentStack, setComponentStack] = useState<string | null>(null);

  const handleError = useCallback((error: Error, errorInfo: ErrorInfo) => {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // Keep component stack for optional debug rendering in fallback UI.
    setComponentStack(errorInfo?.componentStack ?? null);
  }, []);

  const handleReset = useCallback(() => {
    setComponentStack(null);
    onRetry?.();
  }, [onRetry]);

  const renderFallback = useCallback(
    ({ error, resetErrorBoundary }: FallbackProps) => (
      <ErrorFallback
        error={error}
        resetErrorBoundary={resetErrorBoundary}
        showDetails={showDetails}
        componentStack={componentStack}
      />
    ),
    [showDetails, componentStack]
  );

  return (
    <ReactErrorBoundary
      fallbackRender={renderFallback}
      onError={handleError}
      onReset={handleReset}
      resetKeys={resetKeys}
    >
      {children}
    </ReactErrorBoundary>
  );
}

export default WorkspaceErrorBoundary;
