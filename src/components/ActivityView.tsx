import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FolderHeart,
  Save,
  Target,
  Trophy,
} from 'lucide-react';
import { getMonthKey } from '../services/firestoreSync';
import type {
  ActivityRecord,
  UserProfile,
  WorkoutRoutine,
} from '../types/workout';
import {
  MAX_MONTHLY_SESSIONS,
  MAX_PERSONAL_GOAL_LENGTH,
  MIN_MONTHLY_SESSIONS,
} from '../utils/validation';
import { EmptyState } from './EmptyState';

interface ActivityViewProps {
  records: ActivityRecord[];
  savedWorkouts: WorkoutRoutine[];
  userProfile: UserProfile;
  isGuest?: boolean;
  onUpdateGoals: (
    personalGoal: string,
    monthlyTargetSessions: number
  ) => Promise<void>;
  onCreateRoutine: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

function formatMonthLabel(monthKey: string): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!year || !month) return monthKey;
  const d = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat('es-ES', {
    month: 'long',
    year: 'numeric',
  }).format(d);
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [yStr, mStr] = monthKey.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function getMostFrequentType(records: ActivityRecord[]): string {
  if (records.length === 0) return 'Sin datos';
  const counts = new Map<string, number>();
  for (const r of records) {
    counts.set(r.tipoEntrenamiento, (counts.get(r.tipoEntrenamiento) ?? 0) + 1);
  }
  let topType: string = records[0].tipoEntrenamiento;
  let maxCount = 0;
  for (const [type, count] of counts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topType = type;
    }
  }
  return topType;
}

export function ActivityView({
  records,
  savedWorkouts,
  userProfile,
  isGuest = false,
  onUpdateGoals,
  onCreateRoutine,
  onOpenAuth,
}: ActivityViewProps) {
  const currentMonthKey = getMonthKey(new Date().toISOString());
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthKey);

  const [goalText, setGoalText] = useState<string>(
    userProfile.personalGoal ?? ''
  );
  const [targetSessionsText, setTargetSessionsText] = useState<string>(
    String(userProfile.monthlyTargetSessions || 12)
  );
  const [goalError, setGoalError] = useState<string | null>(null);
  const [goalSaved, setGoalSaved] = useState(false);
  const [isSavingGoals, setIsSavingGoals] = useState(false);

  useEffect(() => {
    setGoalText(userProfile.personalGoal ?? '');
    setTargetSessionsText(String(userProfile.monthlyTargetSessions || 12));
  }, [userProfile.personalGoal, userProfile.monthlyTargetSessions]);

  const completedCount = records.length;
  const totalMinutes = records.reduce((acc, r) => acc + r.tiempoMinutos, 0);
  const mostFrequentType = getMostFrequentType(records);
  const savedCount = savedWorkouts.length;

  const monthlyRecords = useMemo(
    () => records.filter((r) => r.monthKey === selectedMonth),
    [records, selectedMonth]
  );
  const monthlyMinutes = useMemo(
    () => monthlyRecords.reduce((acc, r) => acc + r.tiempoMinutos, 0),
    [monthlyRecords]
  );
  const monthlyTarget = userProfile.monthlyTargetSessions || 12;
  const monthlyPercent = Math.min(
    100,
    Math.round((monthlyRecords.length / monthlyTarget) * 100)
  );

  const handleSaveGoals = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingGoals || isGuest) return;

    setGoalError(null);
    setGoalSaved(false);

    const trimmedGoal = goalText.trim();
    if (trimmedGoal.length > MAX_PERSONAL_GOAL_LENGTH) {
      setGoalError(
        `El objetivo personal no puede superar los ${MAX_PERSONAL_GOAL_LENGTH} caracteres.`
      );
      return;
    }

    if (!/^\d+$/.test(targetSessionsText.trim())) {
      setGoalError(
        `La meta mensual debe ser un número entero entre ${MIN_MONTHLY_SESSIONS} y ${MAX_MONTHLY_SESSIONS}.`
      );
      return;
    }

    const parsedTarget = Number(targetSessionsText.trim());
    if (
      parsedTarget < MIN_MONTHLY_SESSIONS ||
      parsedTarget > MAX_MONTHLY_SESSIONS
    ) {
      setGoalError(
        `La meta mensual debe estar entre ${MIN_MONTHLY_SESSIONS} y ${MAX_MONTHLY_SESSIONS} sesiones.`
      );
      return;
    }

    setIsSavingGoals(true);
    try {
      await onUpdateGoals(trimmedGoal, parsedTarget);
      setGoalSaved(true);
    } catch {
      setGoalError(
        'No se pudieron guardar tus objetivos en la nube. Inténtalo de nuevo.'
      );
    } finally {
      setIsSavingGoals(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Actividad y progreso
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {isGuest
            ? 'Sin cuenta no es posible guardar historial de sesiones ni objetivos personales.'
            : 'Seguimiento mensual, estadísticas reales y objetivos personales sincronizados en tu cuenta.'}
        </p>
      </div>

      {/* Global stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Rutinas completadas</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {completedCount}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Tiempo acumulado</span>
            <Clock className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {totalMinutes}{' '}
            <span className="text-base font-normal text-slate-500 dark:text-slate-400">
              min
            </span>
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Actividad más frecuente</span>
            <Trophy className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-xl font-bold text-slate-900 dark:text-white truncate">
            {mostFrequentType}
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Rutinas guardadas</span>
            <FolderHeart className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-bold text-slate-900 dark:text-white tabular-nums">
            {savedCount}
          </p>
        </div>
      </div>

      {/* Monthly tracking + Personal goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Seguimiento mensual */}
        <section
          aria-label="Seguimiento mensual"
          className="lg:col-span-6 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calendar
                className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
                aria-hidden="true"
              />
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Seguimiento mensual
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, -1))}
                aria-label="Mes anterior"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="px-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white capitalize tabular-nums">
                {formatMonthLabel(selectedMonth)}
              </span>
              <button
                type="button"
                onClick={() => setSelectedMonth((m) => shiftMonthKey(m, 1))}
                aria-label="Mes siguiente"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {monthlyRecords.length} de {monthlyTarget} sesiones objetivo
              </span>
              <span className="font-mono font-semibold text-[#287BFF] dark:text-[#55B6FF] tabular-nums">
                {monthlyPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={monthlyPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progreso mensual de entrenamientos"
              className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden"
            >
              <div
                className="h-full rounded-full bg-[#287BFF] transition-all duration-300"
                style={{ width: `${monthlyPercent}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-white/8">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sesiones del mes
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {monthlyRecords.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Minutos este mes
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {monthlyMinutes} min
              </p>
            </div>
          </div>
        </section>

        {/* Objetivos personales */}
        <form
          onSubmit={(e) => void handleSaveGoals(e)}
          noValidate
          className="lg:col-span-6 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Target
              className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Objetivos personales
            </h2>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="personal-goal-input"
                className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
              >
                Tu objetivo saludable actual
              </label>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {goalText.length} / {MAX_PERSONAL_GOAL_LENGTH}
              </span>
            </div>
            <input
              id="personal-goal-input"
              type="text"
              disabled={isGuest}
              maxLength={MAX_PERSONAL_GOAL_LENGTH}
              value={goalText}
              onChange={(e) => {
                setGoalText(e.target.value);
                setGoalSaved(false);
                if (goalError) setGoalError(null);
              }}
              placeholder="Ej. Mantener 3 sesiones por semana y mejorar movilidad"
              className="w-full rounded-xl border border-slate-200 dark:border-white/12 px-3.5 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-[#287BFF] focus:ring-2 focus:ring-[#287BFF]/30"
            />
          </div>

          <div>
            <label
              htmlFor="monthly-target-input"
              className="block text-xs sm:text-sm font-semibold text-slate-900 dark:text-white mb-1.5"
            >
              Meta de sesiones al mes (1–31)
            </label>
            <input
              id="monthly-target-input"
              type="text"
              disabled={isGuest}
              inputMode="numeric"
              value={targetSessionsText}
              onChange={(e) => {
                setTargetSessionsText(e.target.value);
                setGoalSaved(false);
                if (goalError) setGoalError(null);
              }}
              className="w-32 rounded-xl border border-slate-200 dark:border-white/12 px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:border-[#287BFF] focus:ring-2 focus:ring-[#287BFF]/30"
            />
          </div>

          {goalError && (
            <p role="alert" className="text-xs text-red-500">
              {goalError}
            </p>
          )}

          {goalSaved && !isGuest && (
            <p
              role="status"
              className="text-xs text-emerald-600 dark:text-emerald-400 font-medium"
            >
              Objetivos actualizados en tu cuenta.
            </p>
          )}

          {isGuest ? (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Crea una cuenta para guardar tus objetivos personales.
            </p>
          ) : (
            <button
              type="submit"
              disabled={isSavingGoals}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 text-white text-xs font-semibold transition-colors"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>{isSavingGoals ? 'Guardando...' : 'Guardar objetivos'}</span>
            </button>
          )}
        </form>
      </div>

      {/* History list */}
      {isGuest ? (
        <EmptyState
          icon={<Activity className="h-6 w-6" aria-hidden="true" />}
          title="No puedes guardar tu progreso sin cuenta"
          description="Puedes completar sesiones de forma temporal durante tu visita, pero sin crear una cuenta no se registrará tu historial ni tu seguimiento mensual."
          actionLabel="Crear cuenta para guardar"
          onAction={() => onOpenAuth?.('register')}
        />
      ) : records.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-6 w-6" aria-hidden="true" />}
          title="Todavía no hay sesiones completadas"
          description="Cuando completes todos los ejercicios de una rutina, aparecerá aquí y sumará automáticamente a tu seguimiento mensual."
          actionLabel="Crear o abrir rutina"
          onAction={onCreateRoutine}
        />
      ) : (
        <section
          aria-label="Historial de sesiones completadas"
          className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-200 dark:border-white/8 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Historial de sesiones ({records.length})
            </h2>
          </div>
          <ul className="divide-y divide-slate-200 dark:divide-white/8">
            {records.map((rec) => (
              <li
                key={rec.id}
                className="px-5 py-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {rec.nombreRutina}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{rec.tipoEntrenamiento}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatDateTime(rec.fechaCompletada)}
                    </span>
                    {rec.esDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-600 dark:text-amber-300">
                          MODO DEMO
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <span className="font-mono text-sm font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                  {rec.tiempoMinutos} min
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
