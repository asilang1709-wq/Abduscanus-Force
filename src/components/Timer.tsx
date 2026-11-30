import { useEffect, useRef, useState } from 'react';
import { BellRing, Pause, Play, RotateCcw, Timer as TimerIcon } from 'lucide-react';

interface TimerProps {
  presetSeconds?: number;
  triggerKey?: number;
  activeExerciseName?: string | null;
}

const QUICK_DURATIONS = [30, 45, 60, 90];

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function Timer({
  presetSeconds = 60,
  triggerKey = 0,
  activeExerciseName = null,
}: TimerProps) {
  const [durationSeconds, setDurationSeconds] = useState<number>(presetSeconds);
  const [remainingMs, setRemainingMs] = useState<number>(presetSeconds * 1000);
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');

  const endTimestampRef = useRef<number | null>(null);

  // Sync when triggered from an ExerciseCard
  useEffect(() => {
    if (triggerKey > 0) {
      const nextDuration = Math.max(5, presetSeconds);
      setDurationSeconds(nextDuration);
      setRemainingMs(nextDuration * 1000);
      endTimestampRef.current = Date.now() + nextDuration * 1000;
      setStatus('running');
    }
  }, [triggerKey, presetSeconds]);

  // High-precision wall-clock delta loop
  useEffect(() => {
    if (status !== 'running') return;

    const intervalId = window.setInterval(() => {
      if (endTimestampRef.current === null) return;
      const left = endTimestampRef.current - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        setStatus('finished');
        endTimestampRef.current = null;
      } else {
        setRemainingMs(left);
      }
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [status]);

  const handleSelectDuration = (secs: number) => {
    endTimestampRef.current = null;
    setDurationSeconds(secs);
    setRemainingMs(secs * 1000);
    setStatus('idle');
  };

  const handleStart = () => {
    const startMs = remainingMs > 0 ? remainingMs : durationSeconds * 1000;
    setRemainingMs(startMs);
    endTimestampRef.current = Date.now() + startMs;
    setStatus('running');
  };

  const handlePause = () => {
    if (status !== 'running') return;
    if (endTimestampRef.current !== null) {
      setRemainingMs(Math.max(0, endTimestampRef.current - Date.now()));
    }
    endTimestampRef.current = null;
    setStatus('paused');
  };

  const handleResume = () => {
    if (status !== 'paused') return;
    endTimestampRef.current = Date.now() + remainingMs;
    setStatus('running');
  };

  const handleReset = () => {
    endTimestampRef.current = null;
    setRemainingMs(durationSeconds * 1000);
    setStatus('idle');
  };

  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const progressRatio =
    durationSeconds > 0
      ? Math.max(0, Math.min(1, remainingMs / (durationSeconds * 1000)))
      : 0;

  return (
    <section
      aria-label="Cronómetro de descanso"
      className={`rounded-xl bg-white dark:bg-[#111827] border p-5 transition-colors ${
        status === 'finished'
          ? 'border-emerald-500/60 bg-emerald-500/5'
          : 'border-slate-200 dark:border-white/8'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white">
          <TimerIcon className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold">
            Cronómetro de descanso
          </h3>
        </div>
        {activeExerciseName && (
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[220px]">
            {activeExerciseName}
          </span>
        )}
      </div>

      {/* Countdown readout */}
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <div
          aria-live="off"
          className={`font-mono text-4xl sm:text-5xl font-bold tracking-tight tabular-nums ${
            status === 'finished'
              ? 'text-emerald-600 dark:text-emerald-400'
              : status === 'running'
                ? 'text-[#287BFF] dark:text-[#55B6FF]'
                : 'text-slate-900 dark:text-white'
          }`}
        >
          {formatSeconds(remainingSeconds)}
        </div>
        <div className="text-right text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Objetivo: {formatSeconds(durationSeconds)}
        </div>
      </div>

      {/* Linear progress indicator */}
      <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
        <div
          className={`h-full transition-all duration-150 ${
            status === 'finished' ? 'bg-emerald-500' : 'bg-[#287BFF]'
          }`}
          style={{ width: `${Math.round(progressRatio * 100)}%` }}
        />
      </div>

      {/* Visual completion notice */}
      {status === 'finished' && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-2.5 rounded-lg bg-emerald-500/12 border border-emerald-500/30 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Descanso completado. Ya puedes pasar a tu siguiente serie.</span>
        </div>
      )}

      {/* Quick duration selectors */}
      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_DURATIONS.map((secs) => {
          const isSelected = durationSeconds === secs && status === 'idle';
          return (
            <button
              key={secs}
              type="button"
              onClick={() => handleSelectDuration(secs)}
              className={`px-3 py-1.5 min-h-[38px] rounded-lg font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-[#287BFF] ${
                isSelected
                  ? 'bg-[#287BFF] text-white'
                  : 'bg-slate-100 dark:bg-white/6 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/12'
              }`}
            >
              {secs}s
            </button>
          );
        })}
      </div>

      {/* Primary timer controls */}
      <div className="mt-4 grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
        {(status === 'idle' || status === 'finished') && (
          <button
            type="button"
            onClick={handleStart}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Iniciar
          </button>
        )}

        {status === 'running' && (
          <button
            type="button"
            onClick={handlePause}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
          >
            <Pause className="h-4 w-4" aria-hidden="true" />
            Pausar
          </button>
        )}

        {status === 'paused' && (
          <button
            type="button"
            onClick={handleResume}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Reanudar
          </button>
        )}

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reiniciar
        </button>
      </div>
    </section>
  );
}
