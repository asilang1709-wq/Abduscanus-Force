import { useMemo, useState } from 'react';
import {
  Apple,
  Clock,
  Coffee,
  Droplets,
  Info,
  Moon,
  Sun,
  Utensils,
} from 'lucide-react';
import {
  getDefaultTrainingDay,
  getNutritionSuggestions,
  mapPreferredTrainingToNutritionType,
  NUTRITION_TRAINING_TYPES,
  TRAINING_DAYS,
  TRAINING_TIMES_OF_DAY,
  type MealIdea,
} from '../data/nutritionGuide';
import type {
  NutritionTrainingType,
  TrainingDay,
  TrainingTimeOfDay,
  UserProfile,
} from '../types/workout';

interface NutritionViewProps {
  userProfile: UserProfile;
}

type MealFilter =
  | 'todos'
  | 'entreno'
  | 'desayunos'
  | 'comidas'
  | 'meriendas'
  | 'cenas';

const MEAL_FILTERS: Array<{ id: MealFilter; label: string }> = [
  { id: 'todos', label: 'Todo el día' },
  { id: 'entreno', label: 'Antes y después' },
  { id: 'desayunos', label: 'Desayunos' },
  { id: 'comidas', label: 'Comidas' },
  { id: 'meriendas', label: 'Meriendas' },
  { id: 'cenas', label: 'Cenas' },
];

function MealIdeasSection({
  title,
  icon,
  ideas,
}: {
  title: string;
  icon: React.ReactNode;
  ideas: MealIdea[];
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true">
          {icon}
        </span>
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          {title}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ideas.map((idea) => (
          <article
            key={idea.title}
            className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 flex flex-col justify-between gap-3"
          >
            <div>
              <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white leading-snug">
                {idea.title}
              </h4>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {idea.description}
              </p>
            </div>

            <p className="pt-3 border-t border-slate-200 dark:border-white/8 text-xs text-slate-500 dark:text-slate-400">
              {idea.foods.join(' · ')}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function NutritionView({ userProfile }: NutritionViewProps) {
  const [selectedDay, setSelectedDay] = useState<TrainingDay>(() =>
    getDefaultTrainingDay()
  );
  const [selectedType, setSelectedType] = useState<NutritionTrainingType>(() =>
    mapPreferredTrainingToNutritionType(userProfile.preferredTrainingType)
  );
  const [selectedTime, setSelectedTime] = useState<TrainingTimeOfDay>('Tarde');
  const [mealFilter, setMealFilter] = useState<MealFilter>('todos');

  const suggestions = useMemo(
    () => getNutritionSuggestions(selectedDay, selectedType, selectedTime),
    [selectedDay, selectedType, selectedTime]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Nutrición e hidratación
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          Ideas generales y variadas para cuidar tu alimentación los días que realizas ejercicio, adaptadas a tu modalidad y horario sin restricciones ni conteo de calorías.
        </p>
      </div>

      {/* Interactive selectors */}
      <section
        aria-label="Configurar día y horario de entrenamiento"
        className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-5"
      >
        {/* Día de entrenamiento */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Día de entrenamiento
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {TRAINING_DAYS.map((day) => {
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3 py-2 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                    active
                      ? 'bg-[#287BFF] border-[#287BFF] text-white'
                      : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Tipo de entrenamiento */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Tipo de entrenamiento
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {NUTRITION_TRAINING_TYPES.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedType(type)}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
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

        {/* Momento del ejercicio */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Momento del ejercicio
          </legend>
          <div className="grid grid-cols-3 gap-2.5 max-w-md">
            {TRAINING_TIMES_OF_DAY.map((time) => {
              const active = selectedTime === time;
              return (
                <button
                  key={time}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTime(time)}
                  className={`px-2 sm:px-4 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                    active
                      ? 'bg-[#287BFF] border-[#287BFF] text-white'
                      : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                  }`}
                >
                  {time}
                </button>
              );
            })}
          </div>
        </fieldset>
      </section>

      {/* Activity & Hydration summary */}
      <section
        aria-label="Recomendaciones de hidratación y actividad"
        className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6"
      >
        <div className="lg:col-span-6 space-y-2">
          <div className="flex items-center gap-2 text-xs text-[#287BFF] dark:text-[#55B6FF] font-semibold">
            <span>{selectedDay}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedType}</span>
            <span aria-hidden="true">·</span>
            <span>{selectedTime}</span>
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Enfoque alimentario del día
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {suggestions.activityNote}
          </p>
        </div>

        <div className="lg:col-span-6 lg:border-l lg:border-slate-200 lg:dark:border-white/8 lg:pl-6 space-y-2.5">
          <div className="flex items-center gap-2">
            <Droplets
              className="h-4.5 w-4.5 text-[#287BFF] dark:text-[#55B6FF]"
              aria-hidden="true"
            />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Hidratación recomendada
            </h2>
          </div>
          <ul className="space-y-2">
            {suggestions.hydrationTips.map((tip, idx) => (
              <li
                key={idx}
                className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed flex items-start gap-2"
              >
                <span
                  className="mt-2 h-1.5 w-1.5 rounded-full bg-[#287BFF] shrink-0"
                  aria-hidden="true"
                />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Meal moment filter bar */}
      <div
        role="tablist"
        aria-label="Filtrar ideas por momento del día"
        className="flex flex-wrap gap-2"
      >
        {MEAL_FILTERS.map((tab) => {
          const active = mealFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMealFilter(tab.id)}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF] ${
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

      {/* Meal sections */}
      <div className="space-y-7">
        {(mealFilter === 'todos' || mealFilter === 'entreno') && (
          <div className="space-y-6">
            <MealIdeasSection
              title={`Antes de entrenar (${selectedTime})`}
              icon={<Clock className="h-4.5 w-4.5" />}
              ideas={suggestions.preWorkout}
            />
            <MealIdeasSection
              title={`Después de entrenar (${selectedTime})`}
              icon={<Apple className="h-4.5 w-4.5" />}
              ideas={suggestions.postWorkout}
            />
          </div>
        )}

        {(mealFilter === 'todos' || mealFilter === 'desayunos') && (
          <MealIdeasSection
            title="Ideas de desayunos"
            icon={<Coffee className="h-4.5 w-4.5" />}
            ideas={suggestions.breakfasts}
          />
        )}

        {(mealFilter === 'todos' || mealFilter === 'comidas') && (
          <MealIdeasSection
            title="Ideas de comidas"
            icon={<Utensils className="h-4.5 w-4.5" />}
            ideas={suggestions.lunches}
          />
        )}

        {(mealFilter === 'todos' || mealFilter === 'meriendas') && (
          <MealIdeasSection
            title="Ideas de meriendas"
            icon={<Sun className="h-4.5 w-4.5" />}
            ideas={suggestions.snacks}
          />
        )}

        {(mealFilter === 'todos' || mealFilter === 'cenas') && (
          <MealIdeasSection
            title="Ideas de cenas"
            icon={<Moon className="h-4.5 w-4.5" />}
            ideas={suggestions.dinners}
          />
        )}
      </div>

      {/* Educational disclaimer */}
      <section
        aria-label="Aviso educativo sobre alimentación"
        className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 flex items-start gap-3"
      >
        <Info
          className="h-5 w-5 text-[#287BFF] dark:text-[#55B6FF] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-900 dark:text-white">
            Información educativa general
          </p>
          <p>
            Estas sugerencias son ejemplos generales de alimentación variada y equilibrada generados por la aplicación; no constituyen un plan dietético personalizado ni han sido revisadas por un nutricionista. Si tienes alergias, intolerancias o necesidades médicas específicas, consulta con un profesional sanitario cualificado.
          </p>
        </div>
      </section>
    </div>
  );
}
