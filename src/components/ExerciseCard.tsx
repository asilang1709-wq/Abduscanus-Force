import { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Timer as TimerIcon,
} from 'lucide-react';
import type { WorkoutExercise } from '../types/workout';

interface ExerciseCardProps {
  index: number;
  exercise: WorkoutExercise;
  isCompleted: boolean;
  onToggleComplete: () => void;
  onStartRest: (seconds: number, exerciseName: string) => void;
}

export function ExerciseCard({
  index,
  exercise,
  isCompleted,
  onToggleComplete,
  onStartRest,
}: ExerciseCardProps) {
  const [showInstructions, setShowInstructions] = useState(true);
  const [showAlternative, setShowAlternative] = useState(false);

  return (
    <article
      className={`rounded-xl border p-5 transition-colors duration-150 ${
        isCompleted
          ? 'bg-emerald-500/6 border-emerald-500/35'
          : 'bg-white dark:bg-[#111827] border-slate-200 dark:border-white/8'
      }`}
    >
      <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>Ejercicio {String(index + 1).padStart(2, '0')}</span>
            <span aria-hidden="true">·</span>
            <span>{exercise.series} series</span>
            <span aria-hidden="true">·</span>
            <span>{exercise.repeticiones}</span>
            <span aria-hidden="true">·</span>
            <span>Descanso {exercise.descansoSegundos}s</span>
          </div>
          <h4
            className={`mt-1.5 font-display text-base sm:text-lg font-semibold ${
              isCompleted
                ? 'text-emerald-700 dark:text-emerald-300'
                : 'text-slate-900 dark:text-white'
            }`}
          >
            {exercise.nombre}
          </h4>
        </div>

        <button
          type="button"
          onClick={onToggleComplete}
          aria-pressed={isCompleted}
          aria-label={
            isCompleted
              ? `Desmarcar ${exercise.nombre} como completado`
              : `Marcar ${exercise.nombre} como completado`
          }
          className={`shrink-0 w-full min-[380px]:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
            isCompleted
              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
              : 'bg-slate-100 dark:bg-white/8 text-slate-800 dark:text-slate-100 hover:bg-[#287BFF] hover:text-white'
          }`}
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isCompleted ? 'Completado' : 'Completar'}</span>
        </button>
      </div>

      {/* Action controls for instructions, alternative, and rest timer */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowInstructions((prev) => !prev)}
          aria-expanded={showInstructions}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/6 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF]"
        >
          {showInstructions ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{showInstructions ? 'Ocultar instrucciones' : 'Ver instrucciones'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowAlternative((prev) => !prev)}
          aria-expanded={showAlternative}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg border text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF] ${
            showAlternative
              ? 'border-[#287BFF]/40 bg-[#287BFF]/10 text-[#287BFF] dark:text-[#55B6FF]'
              : 'border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/6'
          }`}
        >
          <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showAlternative ? 'Ocultar alternativa' : 'Ver alternativa'}</span>
        </button>

        {exercise.descansoSegundos > 0 && (
          <button
            type="button"
            onClick={() =>
              onStartRest(exercise.descansoSegundos, exercise.nombre)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF] hover:bg-[#287BFF]/20 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF]"
          >
            <TimerIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">
              Descanso {exercise.descansoSegundos}s
            </span>
          </button>
        )}
      </div>

      {showInstructions && (
        <div className="mt-3.5 pt-3.5 border-t border-slate-200/80 dark:border-white/8">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
            Técnica recomendada
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {exercise.descripcion}
          </p>
        </div>
      )}

      {showAlternative && (
        <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-white/8">
          <p className="text-xs font-semibold text-[#287BFF] dark:text-[#55B6FF] mb-1">
            Alternativa más sencilla
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {exercise.alternativa}
          </p>
        </div>
      )}
    </article>
  );
}
