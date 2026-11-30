import { Sparkles, AlertCircle } from 'lucide-react';
import type {
  UserProfile,
  WorkoutDuration,
  WorkoutEquipment,
  WorkoutFormInput,
  WorkoutGoal,
  WorkoutLevel,
  WorkoutType,
} from '../types/workout';
import {
  MAX_PREFERENCES_LENGTH,
  WORKOUT_DURATIONS,
  WORKOUT_EQUIPMENT,
  WORKOUT_GOALS,
  WORKOUT_LEVELS,
  WORKOUT_TYPES,
} from '../utils/validation';

interface WorkoutFormProps {
  value: WorkoutFormInput;
  onChange: (next: WorkoutFormInput) => void;
  onSubmit: () => void;
  validationError: string | null;
  isGenerating: boolean;
  demoMode: boolean;
  userProfile?: UserProfile;
}

export function WorkoutForm({
  value,
  onChange,
  onSubmit,
  validationError,
  isGenerating,
  demoMode,
  userProfile,
}: WorkoutFormProps) {
  const preferencesLength = value.preferences.length;
  const isOverLimit = preferencesLength > MAX_PREFERENCES_LENGTH;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-white/8">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Configura tu entrenamiento
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Selecciona todos los parámetros obligatorios para adaptar tu sesión.
          </p>
          {userProfile && (
            <p className="mt-2 text-xs text-[#287BFF] dark:text-[#55B6FF]">
              Perfil aplicado: {userProfile.username}
              {userProfile.age !== undefined ? ` · ${userProfile.age} años` : ''} ·{' '}
              {userProfile.experienceLevel} · {userProfile.habitualActivity}
            </p>
          )}
        </div>
        {demoMode && (
          <span className="text-xs font-semibold text-amber-600 dark:text-amber-300">
            MODO DEMO activo
          </span>
        )}
      </div>

      {/* Campo 1: Nivel */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
          1. Nivel de experiencia
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {WORKOUT_LEVELS.map((level: WorkoutLevel) => {
            const active = value.level === level;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...value, level })}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium text-left sm:text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] border-[#287BFF] text-white'
                    : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {level}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Campo 2: Tipo de entrenamiento */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
          2. Tipo de entrenamiento
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {WORKOUT_TYPES.map((type: WorkoutType) => {
            const active = value.type === type;
            return (
              <button
                key={type}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...value, type })}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium text-left sm:text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] border-[#287BFF] text-white'
                    : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Campo 3: Tiempo disponible */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
          3. Tiempo disponible
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {WORKOUT_DURATIONS.map((duration: WorkoutDuration) => {
            const active = value.duration === duration;
            return (
              <button
                key={duration}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...value, duration })}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] border-[#287BFF] text-white'
                    : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {duration} minutos
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Campo 4: Material disponible */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
          4. Material disponible
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {WORKOUT_EQUIPMENT.map((equipment: WorkoutEquipment) => {
            const active = value.equipment === equipment;
            return (
              <button
                key={equipment}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...value, equipment })}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium text-left sm:text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] border-[#287BFF] text-white'
                    : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {equipment}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Campo 5: Objetivo de la sesión */}
      <fieldset>
        <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
          5. Objetivo de la sesión
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {WORKOUT_GOALS.map((goal: WorkoutGoal) => {
            const active = value.goal === goal;
            return (
              <button
                key={goal}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ ...value, goal })}
                className={`px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium text-left sm:text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                  active
                    ? 'bg-[#287BFF] border-[#287BFF] text-white'
                    : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                }`}
              >
                {goal}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Campo 6: Preferencias opcionales */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="workout-preferences"
            className="text-sm font-semibold text-slate-900 dark:text-white"
          >
            6. Preferencias opcionales
          </label>
          <span
            className={`font-mono text-xs tabular-nums ${
              isOverLimit
                ? 'text-red-500 font-semibold'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {preferencesLength} / {MAX_PREFERENCES_LENGTH}
          </span>
        </div>
        <textarea
          id="workout-preferences"
          rows={3}
          value={value.preferences}
          onChange={(e) =>
            onChange({ ...value, preferences: e.target.value })
          }
          placeholder="Ejemplo: Prefiero ejercicios sencillos y quiero trabajar la coordinación."
          className={`w-full rounded-xl border px-4 py-3 text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
            isOverLimit
              ? 'border-red-500 focus:ring-red-500/40'
              : 'border-slate-200 dark:border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
          }`}
        />
        {isOverLimit && (
          <p className="mt-1.5 text-xs text-red-500 font-medium">
            Has superado el máximo de {MAX_PREFERENCES_LENGTH} caracteres. Reduce el texto para continuar.
          </p>
        )}
      </div>

      {/* Validation feedback */}
      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-600 dark:text-red-400"
        >
          <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Submit */}
      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          La rutina incluirá calentamiento, técnica segura, descansos y vuelta a la calma.
        </p>

        <button
          type="submit"
          disabled={isGenerating || isOverLimit}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
        >
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isGenerating ? 'GENERANDO...' : 'GENERAR MI RUTINA'}</span>
        </button>
      </div>
    </form>
  );
}
