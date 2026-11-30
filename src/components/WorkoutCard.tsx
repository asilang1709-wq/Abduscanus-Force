import { ArrowRight, CheckCircle2, Star, Trash2 } from 'lucide-react';
import type { WorkoutRoutine } from '../types/workout';

interface WorkoutCardProps {
  routine: WorkoutRoutine;
  onOpen: (routine: WorkoutRoutine) => void;
  onDelete?: (routineId: string) => void;
  onToggleFavorite?: (routineId: string, nextFavorite: boolean) => void;
}

function formatDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return '';
  }
}

export function WorkoutCard({
  routine,
  onOpen,
  onDelete,
  onToggleFavorite,
}: WorkoutCardProps) {
  const completedCount = routine.ejerciciosCompletados.length;
  const totalExercises = routine.ejercicios.length;
  const isFav = Boolean(routine.isFavorite);

  return (
    <article className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 flex flex-col justify-between gap-4 hover:border-[#287BFF]/40 transition-colors">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>{routine.tipoEntrenamiento}</span>
            <span aria-hidden="true">·</span>
            <span>{routine.nivel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {routine.tiempoMinutos} min
            </span>
            {routine.esDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-600 dark:text-amber-300">
                  MODO DEMO
                </span>
              </>
            )}
          </div>
          <span className="tabular-nums">{formatDate(routine.fecha)}</span>
        </div>

        <div className="mt-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white leading-snug">
            {routine.nombreRutina}
          </h3>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(routine.id, !isFav)}
              aria-label={
                isFav
                  ? `Quitar ${routine.nombreRutina} de favoritas`
                  : `Guardar ${routine.nombreRutina} en favoritas`
              }
              aria-pressed={isFav}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-[#287BFF] ${
                isFav
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-500 dark:text-amber-400'
                  : 'border-slate-200 dark:border-white/10 text-slate-400 hover:text-amber-500 hover:border-amber-500/35'
              }`}
            >
              <Star
                className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <div className="mt-2 flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          <span>{totalExercises} ejercicios</span>
          <span aria-hidden="true">·</span>
          {routine.completada ? (
            <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completada
            </span>
          ) : (
            <span>
              Progreso: {completedCount}/{totalExercises}
            </span>
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-white/8 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onOpen(routine)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
        >
          <span>Abrir rutina</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(routine.id)}
            aria-label={`Eliminar rutina ${routine.nombreRutina}`}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-500"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Eliminar</span>
          </button>
        )}
      </div>
    </article>
  );
}
