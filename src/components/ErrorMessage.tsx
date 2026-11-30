import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  onEnableDemo?: () => void;
}

export function ErrorMessage({
  title = 'No se pudo completar la solicitud',
  message,
  onRetry,
  retryLabel = 'REINTENTAR',
  onEnableDemo,
}: ErrorMessageProps) {
  return (
    <div
      role="alert"
      className="rounded-xl bg-red-500/8 border border-red-500/30 p-5 sm:p-6"
    >
      <div className="flex items-start gap-3.5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/15 text-red-500">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-base font-semibold text-red-600 dark:text-red-400">
            {title}
          </h3>
          <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {message}
          </p>

          {(onRetry || onEnableDemo) && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  {retryLabel}
                </button>
              )}
              {onEnableDemo && (
                <button
                  type="button"
                  onClick={onEnableDemo}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF]"
                >
                  Probar en MODO DEMO
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
