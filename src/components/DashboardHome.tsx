import {
  Activity,
  ArrowRight,
  Dumbbell,
  Footprints,
  Home,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import type {
  UserProfile,
  WorkoutFormInput,
  WorkoutRoutine,
} from '../types/workout';
import { WorkoutCard } from './WorkoutCard';

interface DashboardHomeProps {
  userProfile: UserProfile;
  todayWorkout: WorkoutRoutine | null;
  isGuest?: boolean;
  onCreateRoutine: (prefill?: Partial<WorkoutFormInput>) => void;
  onOpenRoutine: (routine: WorkoutRoutine) => void;
  onOpenProfile: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

const QUICK_ACCESS_CARDS: Array<{
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Dumbbell;
  prefill: Partial<WorkoutFormInput>;
}> = [
  {
    id: 'gym',
    title: 'GYM',
    subtitle: 'Fuerza y técnica con máquinas o pesas',
    icon: Dumbbell,
    prefill: {
      type: 'Gimnasio',
      equipment: 'Máquinas de gimnasio',
      goal: 'Fuerza',
    },
  },
  {
    id: 'home',
    title: 'HOME',
    subtitle: 'Sesión práctica en casa sin material',
    icon: Home,
    prefill: {
      type: 'Casa',
      equipment: 'Sin material',
      goal: 'Condición física general',
    },
  },
  {
    id: 'running',
    title: 'RUNNING',
    subtitle: 'Resistencia cardiovascular progresiva',
    icon: Footprints,
    prefill: {
      type: 'Running',
      equipment: 'Sin material',
      goal: 'Resistencia',
    },
  },
  {
    id: 'mobility',
    title: 'MOBILITY',
    subtitle: 'Control articular, postura y recuperación',
    icon: Activity,
    prefill: {
      type: 'Entrenamiento general',
      equipment: 'Sin material',
      goal: 'Movilidad',
    },
  },
];

const SAFETY_TIPS = [
  {
    title: 'Técnica antes que carga',
    detail:
      'Ejecuta cada repetición con control postural. Si pierdes la técnica, reduce la intensidad o usa la alternativa sencilla.',
  },
  {
    title: 'Calentamiento y vuelta a la calma',
    detail:
      'Dedica los primeros minutos a preparar tus articulaciones y los últimos a recuperar pulsaciones de forma gradual.',
  },
  {
    title: 'Escucha a tu cuerpo',
    detail:
      'Detén la sesión de inmediato ante dolor agudo, mareo o malestar. Si existe una lesión previa, consulta a un profesional sanitario.',
  },
  {
    title: 'Descanso y constancia',
    detail:
      'El progreso saludable requiere días de recuperación, hidratación adecuada y evitar entrenar hasta el agotamiento.',
  },
];

export function DashboardHome({
  userProfile,
  todayWorkout,
  isGuest = false,
  onCreateRoutine,
  onOpenRoutine,
  onOpenProfile,
  onOpenAuth,
}: DashboardHomeProps) {
  const isMinor =
    !isGuest && userProfile.age !== undefined ? userProfile.age < 18 : false;
  const personalizedSafetyTips = isMinor
    ? [
        {
          title: 'Entrenamiento seguro para tu edad',
          detail:
            'Priorizamos el aprendizaje técnico, el movimiento natural y la recuperación, evitando cargas máximas o rutinas extremas.',
        },
        ...SAFETY_TIPS.slice(0, 3),
      ]
    : SAFETY_TIPS;

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-6 sm:p-8 lg:p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#287BFF]/12 blur-3xl"
        />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#287BFF] dark:text-[#55B6FF]">
              ABDUSCANUS FORCE · TRAIN SMART. MOVE STRONG.
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              {isGuest ? '¡Bienvenido a ABDUSCANUS FORCE!' : `¡Hola, ${userProfile.username}!`}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {isGuest
                ? 'Estás explorando sin cuenta. Puedes generar y probar una rutina durante esta sesión, pero no se guardará ningún dato hasta que crees una cuenta.'
                : '¿Qué actividad te apetece realizar hoy? Tus rutinas y notas están sincronizadas en la nube y se adaptarán automáticamente a tu perfil personal.'}
            </p>
            {isGuest ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Sesión temporal sin guardado</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('register')}
                  className="font-medium text-[#287BFF] dark:text-[#55B6FF] hover:underline focus-visible:outline-2 focus-visible:outline-[#287BFF] rounded"
                >
                  Crear cuenta para guardar
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>Nivel: {userProfile.experienceLevel}</span>
                <span aria-hidden="true">·</span>
                <span>Preferencia: {userProfile.preferredTrainingType}</span>
                {userProfile.personalGoal && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-slate-700 dark:text-slate-200">
                      Objetivo: {userProfile.personalGoal}
                    </span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenProfile}
                  className="font-medium text-[#287BFF] dark:text-[#55B6FF] hover:underline focus-visible:outline-2 focus-visible:outline-[#287BFF] rounded"
                >
                  Editar perfil
                </button>
              </div>
            )}
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onCreateRoutine()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 min-h-[48px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-sm font-semibold tracking-wide transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
            >
              <PlusCircle className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span>GENERAR ENTRENAMIENTO</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick access cards */}
      <section aria-label="Accesos rápidos de entrenamiento">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Accesos rápidos
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Preselecciona tu modalidad
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {QUICK_ACCESS_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onCreateRoutine(card.prefill)}
                className="group text-left rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 hover:border-[#287BFF]/60 hover:bg-slate-50 dark:hover:bg-[#151e30] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-slate-400 group-hover:text-[#287BFF] dark:group-hover:text-[#55B6FF] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-base font-bold tracking-wide text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {card.subtitle}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-column lower section: Today's workout + Safety recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Tu entrenamiento de hoy"
          className="lg:col-span-6 space-y-3"
        >
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Tu entrenamiento de hoy
          </h2>

          {todayWorkout ? (
            <WorkoutCard routine={todayWorkout} onOpen={onOpenRoutine} />
          ) : (
            <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Todavía no has generado una sesión para hoy
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Elige tu nivel, el tiempo del que dispones y el material que tienes a mano para comenzar una rutina adaptada a ti.
              </p>
              <button
                type="button"
                onClick={() => onCreateRoutine()}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
              >
                <span>CREAR RUTINA</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </section>

        <section
          aria-label="Recomendaciones de seguridad"
          className="lg:col-span-6 space-y-3"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-5 w-5 text-[#287BFF] dark:text-[#55B6FF]"
              aria-hidden="true"
            />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Recomendaciones de seguridad
            </h2>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 divide-y divide-slate-200 dark:divide-white/8">
            {personalizedSafetyTips.map((tip) => (
              <div key={tip.title} className="p-4 sm:px-5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {tip.title}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tip.detail}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
