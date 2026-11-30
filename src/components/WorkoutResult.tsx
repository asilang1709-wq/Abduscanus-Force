import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Flame,
  Lock,
  ShieldCheck,
  Star,
  Wind,
} from 'lucide-react';
import type { WorkoutRoutine } from '../types/workout';
import { ExerciseCard } from './ExerciseCard';
import { ProgressIndicator } from './ProgressIndicator';
import { Timer } from './Timer';

interface WorkoutResultProps {
  routine: WorkoutRoutine;
  isSaved: boolean;
  isGuest?: boolean;
  onSave: (routine: WorkoutRoutine) => void;
  onToggleFavorite: (routineId: string, nextFavorite: boolean) => void;
  onToggleExercise: (exerciseIndex: number) => void;
  onCreateNew: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

export function WorkoutResult({
  routine,
  isSaved,
  isGuest = false,
  onSave,
  onToggleFavorite,
  onToggleExercise,
  onCreateNew,
  onOpenAuth,
}: WorkoutResultProps) {
  const [timerPreset, setTimerPreset] = useState<number>(
    routine.ejercicios[0]?.descansoSegundos || 60
  );
  const [timerTriggerKey, setTimerTriggerKey] = useState<number>(0);
  const [activeExerciseName, setActiveExerciseName] = useState<string | null>(
    null
  );

  const handleStartRest = (seconds: number, exerciseName: string) => {
    setTimerPreset(seconds);
    setActiveExerciseName(exerciseName);
    setTimerTriggerKey((k) => k + 1);
  };

  const isFav = Boolean(routine.isFavorite);

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{routine.tipoEntrenamiento}</span>
              <span aria-hidden="true">·</span>
              <span>{routine.nivel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {routine.tiempoMinutos} minutos estimados
              </span>
              <span aria-hidden="true">·</span>
              <span>{routine.material}</span>
              {routine.esDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-300">
                    MODO DEMO (Ejemplo predeterminado)
                  </span>
                </>
              )}
            </div>

            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight text-balance">
              {routine.nombreRutina}
            </h2>

            {routine.esDemo && (
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                Esta sesión corresponde a una plantilla del MODO DEMO y no ha sido generada en tiempo real por el modelo IA.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              disabled={isGuest}
              onClick={() => onToggleFavorite(routine.id, !isFav)}
              aria-pressed={isFav}
              title={isGuest ? 'Crea una cuenta para guardar favoritas' : undefined}
              className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                isGuest
                  ? 'border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500 opacity-60 cursor-not-allowed'
                  : isFav
                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/40'
                    : 'border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Star
                className={`h-4 w-4 shrink-0 ${isFav && !isGuest ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>{isFav && !isGuest ? 'Favorita' : 'Marcar favorita'}</span>
            </button>

            {isGuest ? (
              <button
                type="button"
                disabled
                title="Sin cuenta no puedes guardar rutinas"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-slate-400 dark:text-slate-500 text-xs font-semibold opacity-65 cursor-not-allowed whitespace-nowrap"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>No se guarda sin cuenta</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSave(routine)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  isSaved
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                    : 'bg-[#287BFF] hover:bg-[#1e6ae6] text-white'
                }`}
              >
                {isSaved ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Sincronizada en la nube</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Guardar rutina</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Nueva rutina</span>
            </button>
          </div>
        </div>

        {isGuest && (
          <div className="mt-4 rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-800 dark:text-amber-200">
            <span>
              Esta rutina es solo para tu sesión actual y no se guardará en ningún sitio.
            </span>
            <button
              type="button"
              onClick={() => onOpenAuth?.('register')}
              className="px-3 py-1.5 rounded-lg bg-[#287BFF] hover:bg-[#1e6ae6] text-white font-semibold transition-colors"
            >
              Crear cuenta para guardar
            </button>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <ProgressIndicator
        completedCount={routine.ejerciciosCompletados.length}
        totalCount={routine.ejercicios.length}
      />

      {/* Two-column layout on desktop: workout stages + sticky rest timer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Warmup */}
          <section
            aria-label="Calentamiento"
            className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Flame
                  className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Calentamiento
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {routine.calentamiento.duracionMinutos} min
              </span>
            </div>
            <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {routine.calentamiento.descripcion}
            </p>
          </section>

          {/* Main exercises */}
          <section aria-label="Ejercicios principales" className="space-y-3.5">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white px-1">
              Bloque principal ({routine.ejercicios.length} ejercicios)
            </h3>
            {routine.ejercicios.map((exercise, idx) => (
              <ExerciseCard
                key={`${routine.id}_ex_${idx}`}
                index={idx}
                exercise={exercise}
                isCompleted={routine.ejerciciosCompletados.includes(idx)}
                onToggleComplete={() => onToggleExercise(idx)}
                onStartRest={handleStartRest}
              />
            ))}
          </section>

          {/* Cooldown */}
          <section
            aria-label="Vuelta a la calma"
            className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Wind
                  className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
                  aria-hidden="true"
                />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Vuelta a la calma
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {routine.vueltaCalma.duracionMinutos} min
              </span>
            </div>
            <p className="mt-2.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {routine.vueltaCalma.descripcion}
            </p>
          </section>
        </div>

        {/* Side column: Timer + Safety advice */}
        <div className="xl:col-span-4 space-y-6 xl:sticky xl:top-6">
          <Timer
            presetSeconds={timerPreset}
            triggerKey={timerTriggerKey}
            activeExerciseName={activeExerciseName}
          />

          <section
            aria-label="Consejos de seguridad"
            className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5"
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
                aria-hidden="true"
              />
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Consejos de seguridad
              </h3>
            </div>
            <ul className="mt-3 space-y-2.5">
              {routine.consejosSeguridad.map((tip, idx) => (
                <li
                  key={idx}
                  className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#287BFF] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
