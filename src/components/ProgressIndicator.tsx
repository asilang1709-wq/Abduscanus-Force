import { CheckCircle2 } from 'lucide-react';

interface ProgressIndicatorProps {
  completedCount: number;
  totalCount: number;
}

export function ProgressIndicator({
  completedCount,
  totalCount,
}: ProgressIndicatorProps) {
  const safeTotal = Math.max(0, totalCount);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completedCount));
  const percentage =
    safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;
  const isFinished = safeTotal > 0 && safeCompleted === safeTotal;

  return (
    <div
      className={`rounded-xl border p-4 sm:p-5 transition-colors ${
        isFinished
          ? 'bg-emerald-500/8 border-emerald-500/40'
          : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/8'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isFinished && (
            <CheckCircle2
              className="h-5 w-5 text-emerald-500 shrink-0"
              aria-hidden="true"
            />
          )}
          <span className="text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
            {safeCompleted} de {safeTotal} ejercicios completados
          </span>
        </div>
        <span
          className={`font-mono text-xs font-semibold tabular-nums ${
            isFinished
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-[#287BFF] dark:text-[#55B6FF]'
          }`}
        >
          {percentage}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Progreso de la rutina"
        className="mt-3 h-2 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isFinished ? 'bg-emerald-500' : 'bg-[#287BFF]'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isFinished && (
        <p className="mt-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
          Rutina completada. Buen trabajo priorizando la técnica y la recuperación.
        </p>
      )}
    </div>
  );
}
