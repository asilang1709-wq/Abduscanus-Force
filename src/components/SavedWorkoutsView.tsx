import { useMemo, useState } from 'react';
import { FolderHeart, PlusCircle, Star } from 'lucide-react';
import type { WorkoutRoutine } from '../types/workout';
import { EmptyState } from './EmptyState';
import { WorkoutCard } from './WorkoutCard';

type WorkoutFilter = 'todas' | 'favoritas' | 'completadas';

interface SavedWorkoutsViewProps {
  workouts: WorkoutRoutine[];
  isGuest?: boolean;
  onOpenRoutine: (routine: WorkoutRoutine) => void;
  onDeleteRoutine: (routineId: string) => void;
  onToggleFavorite: (routineId: string, nextFavorite: boolean) => void;
  onCreateRoutine: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

export function SavedWorkoutsView({
  workouts,
  isGuest = false,
  onOpenRoutine,
  onDeleteRoutine,
  onToggleFavorite,
  onCreateRoutine,
  onOpenAuth,
}: SavedWorkoutsViewProps) {
  const [filter, setFilter] = useState<WorkoutFilter>('todas');

  const favoritesCount = useMemo(
    () => workouts.filter((w) => Boolean(w.isFavorite)).length,
    [workouts]
  );
  const completedCount = useMemo(
    () => workouts.filter((w) => w.completada).length,
    [workouts]
  );

  const filteredWorkouts = useMemo(() => {
    if (filter === 'favoritas') {
      return workouts.filter((w) => Boolean(w.isFavorite));
    }
    if (filter === 'completadas') {
      return workouts.filter((w) => w.completada);
    }
    return workouts;
  }, [workouts, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mis entrenamientos
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {isGuest
              ? 'Sin cuenta no es posible guardar rutinas ni marcar favoritas.'
              : 'Todas tus rutinas generadas, favoritas y completadas sincronizadas en tu cuenta en la nube.'}
          </p>
        </div>

        {!isGuest && workouts.length > 0 && (
          <button
            type="button"
            onClick={onCreateRoutine}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
          >
            <PlusCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Nueva rutina</span>
          </button>
        )}
      </div>

      {!isGuest && workouts.length > 0 && (
        <div
          role="tablist"
          aria-label="Filtrar rutinas"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              { id: 'todas', label: `Todas (${workouts.length})` },
              { id: 'favoritas', label: `Favoritas (${favoritesCount})` },
              { id: 'completadas', label: `Completadas (${completedCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap tabular-nums focus-visible:outline-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] text-white'
                    : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {isGuest ? (
        <EmptyState
          icon={<FolderHeart className="h-6 w-6" aria-hidden="true" />}
          title="No puedes guardar entrenamientos sin cuenta"
          description="Has entrado sin crear una cuenta. Puedes generar y probar rutinas en la sección Crear rutina, pero para guardarlas o marcarlas como favoritas necesitas crear una cuenta."
          actionLabel="Crear cuenta para guardar"
          onAction={() => onOpenAuth?.('register')}
        />
      ) : workouts.length === 0 ? (
        <EmptyState
          icon={<FolderHeart className="h-6 w-6" aria-hidden="true" />}
          title="Todavía no tienes rutinas guardadas"
          description="Las rutinas que generes se guardarán automáticamente en tu cuenta para que puedas retomarlas o marcarlas como favoritas desde cualquier dispositivo."
          actionLabel="Crear mi primera rutina"
          onAction={onCreateRoutine}
        />
      ) : filteredWorkouts.length === 0 ? (
        <EmptyState
          icon={<Star className="h-6 w-6" aria-hidden="true" />}
          title={
            filter === 'favoritas'
              ? 'No tienes rutinas marcadas como favoritas'
              : 'Aún no has completado ninguna rutina'
          }
          description={
            filter === 'favoritas'
              ? 'Pulsa el icono de estrella en cualquiera de tus rutinas para destacarla en favoritas.'
              : 'Abre una rutina y marca todos sus ejercicios para registrarla como completada.'
          }
          actionLabel="Ver todas mis rutinas"
          onAction={() => setFilter('todas')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorkouts.map((routine) => (
            <WorkoutCard
              key={routine.id}
              routine={routine}
              onOpen={onOpenRoutine}
              onDelete={onDeleteRoutine}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
