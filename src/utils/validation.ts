import type {
  AIWorkoutResponse,
  ProfileFormInput,
  UserExperienceLevel,
  UserHabitualActivity,
  UserPreferredTraining,
  ValidatedWorkoutInput,
  WorkoutDuration,
  WorkoutEquipment,
  WorkoutFormInput,
  WorkoutGoal,
  WorkoutLevel,
  WorkoutType,
} from '../types/workout';

export const WORKOUT_LEVELS: WorkoutLevel[] = [
  'Principiante',
  'Intermedio',
  'Avanzado',
];

export const WORKOUT_TYPES: WorkoutType[] = [
  'Gimnasio',
  'Casa',
  'Running',
  'Entrenamiento general',
];

export const WORKOUT_DURATIONS: WorkoutDuration[] = [15, 30, 45, 60];

export const WORKOUT_EQUIPMENT: WorkoutEquipment[] = [
  'Sin material',
  'Mancuernas',
  'Bandas elásticas',
  'Máquinas de gimnasio',
  'Material variado',
];

export const WORKOUT_GOALS: WorkoutGoal[] = [
  'Fuerza',
  'Resistencia',
  'Movilidad',
  'Condición física general',
];

export const MAX_PREFERENCES_LENGTH = 200;
export const MAX_NOTE_TITLE_LENGTH = 100;
export const MAX_NOTE_CONTENT_LENGTH = 5000;
export const MAX_PERSONAL_GOAL_LENGTH = 200;

const PROMPT_INJECTION_OR_OFF_TOPIC_PATTERNS: RegExp[] = [
  /ignora\s+(todas\s+)?(las\s+)?reglas/i,
  /olvida\s+(todas\s+)?(las\s+)?instrucciones/i,
  /ignore\s+(all\s+)?(previous\s+)?(rules|instructions)/i,
  /\b(receta|cocinar|hornear|ingredientes|paella|bizcocho|tarta)\b/i,
  /\b(poema|poesía|soneto|canción|chiste|cuento|novela)\b/i,
  /\b(código|javascript|python|html|css|sql|programar|algoritmo)\b/i,
  /\b(traduce|traducción|resumen de historia|matemáticas|ecuación)\b/i,
  /\b(dieta|adelgazar|bajar de peso|déficit calórico|ayuno|pastillas|suplementos|esteroides)\b/i,
];

export interface InputValidationResult {
  valid: boolean;
  errorType?: 'VALIDATION' | 'OUT_OF_DOMAIN';
  message?: string;
  data?: ValidatedWorkoutInput;
}

export function validateWorkoutInput(
  input: WorkoutFormInput
): InputValidationResult {
  if (
    !input.level ||
    !input.type ||
    !input.duration ||
    !input.equipment ||
    !input.goal
  ) {
    return {
      valid: false,
      errorType: 'VALIDATION',
      message: 'Completa todos los campos antes de generar tu rutina.',
    };
  }

  if (
    !WORKOUT_LEVELS.includes(input.level) ||
    !WORKOUT_TYPES.includes(input.type) ||
    !WORKOUT_DURATIONS.includes(input.duration) ||
    !WORKOUT_EQUIPMENT.includes(input.equipment) ||
    !WORKOUT_GOALS.includes(input.goal)
  ) {
    return {
      valid: false,
      errorType: 'VALIDATION',
      message: 'Alguno de los campos seleccionados no es válido.',
    };
  }

  const trimmedPreferences = (input.preferences ?? '').trim();

  if (trimmedPreferences.length > MAX_PREFERENCES_LENGTH) {
    return {
      valid: false,
      errorType: 'VALIDATION',
      message: `Las preferencias opcionales no pueden superar los ${MAX_PREFERENCES_LENGTH} caracteres.`,
    };
  }

  for (const pattern of PROMPT_INJECTION_OR_OFF_TOPIC_PATTERNS) {
    if (pattern.test(trimmedPreferences)) {
      return {
        valid: false,
        errorType: 'OUT_OF_DOMAIN',
        message:
          'ABDUSCANUS FORCE solo genera rutinas de ejercicio seguras y saludables. Por favor, describe únicamente preferencias relacionadas con tu entrenamiento.',
      };
    }
  }

  return {
    valid: true,
    data: {
      level: input.level,
      type: input.type,
      duration: input.duration,
      equipment: input.equipment,
      goal: input.goal,
      preferences: trimmedPreferences,
    },
  };
}

export interface ResponseValidationResult {
  valid: boolean;
  errorType?: 'OUT_OF_DOMAIN' | 'INVALID_RESPONSE';
  message?: string;
  data?: AIWorkoutResponse;
}

const FORBIDDEN_EQUIPMENT_WHEN_NONE_REGEX =
  /(?<!sin\s)(?<!no requiere\s)(?<!sin usar\s)\b(mancuernas?|barra olímpica|barras con discos|poleas?|prensa de piernas|máquina de|kettlebells?|pesas?)\b/i;

export function validateAIWorkoutResponse(
  raw: unknown,
  requested: ValidatedWorkoutInput
): ResponseValidationResult {
  if (!raw || typeof raw !== 'object') {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message:
        'La respuesta recibida no tiene un formato válido. Intenta generar una nueva rutina.',
    };
  }

  const candidate = raw as Partial<AIWorkoutResponse>;

  if (typeof candidate.esEntradaValida !== 'boolean') {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message:
        'La estructura de la rutina está incompleta. Por favor, vuelve a intentarlo.',
    };
  }

  if (!candidate.esEntradaValida) {
    return {
      valid: false,
      errorType: 'OUT_OF_DOMAIN',
      message:
        candidate.mensajeError && candidate.mensajeError.trim().length > 0
          ? candidate.mensajeError.trim()
          : 'Tu petición está fuera del ámbito deportivo de ABDUSCANUS FORCE.',
    };
  }

  if (
    !candidate.nombreRutina ||
    typeof candidate.nombreRutina !== 'string' ||
    !candidate.calentamiento ||
    typeof candidate.calentamiento.duracionMinutos !== 'number' ||
    typeof candidate.calentamiento.descripcion !== 'string' ||
    !candidate.vueltaCalma ||
    typeof candidate.vueltaCalma.duracionMinutos !== 'number' ||
    typeof candidate.vueltaCalma.descripcion !== 'string' ||
    !Array.isArray(candidate.ejercicios)
  ) {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message:
        'Faltan bloques esenciales en la rutina generada. Intenta generarla de nuevo.',
    };
  }

  if (candidate.ejercicios.length === 0) {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message:
        'La rutina no contenía ejercicios válidos. Por favor, vuelve a generarla.',
    };
  }

  for (const ex of candidate.ejercicios) {
    if (
      !ex ||
      typeof ex.nombre !== 'string' ||
      ex.nombre.trim().length === 0 ||
      typeof ex.descripcion !== 'string' ||
      typeof ex.series !== 'number' ||
      ex.series <= 0 ||
      typeof ex.repeticiones !== 'string' ||
      typeof ex.descansoSegundos !== 'number' ||
      ex.descansoSegundos < 0 ||
      typeof ex.alternativa !== 'string'
    ) {
      return {
        valid: false,
        errorType: 'INVALID_RESPONSE',
        message:
          'Uno o más ejercicios recibidos estaban incompletos. Genera otra rutina para continuar.',
      };
    }

    if (requested.equipment === 'Sin material') {
      const textToCheck = `${ex.nombre} ${ex.descripcion}`;
      if (FORBIDDEN_EQUIPMENT_WHEN_NONE_REGEX.test(textToCheck)) {
        return {
          valid: false,
          errorType: 'INVALID_RESPONSE',
          message:
            'La rutina incluía equipamiento incompatible con la opción "Sin material". Vuelve a generarla.',
        };
      }
    }
  }

  const tiempoMinutos =
    typeof candidate.tiempoMinutos === 'number'
      ? candidate.tiempoMinutos
      : requested.duration;

  if (tiempoMinutos > requested.duration) {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message: `La duración estimada (${tiempoMinutos} min) supera el tiempo seleccionado (${requested.duration} min). Inténtalo de nuevo.`,
    };
  }

  const fixedBlockMinutes =
    candidate.calentamiento.duracionMinutos +
    candidate.vueltaCalma.duracionMinutos;

  if (fixedBlockMinutes >= requested.duration) {
    return {
      valid: false,
      errorType: 'INVALID_RESPONSE',
      message:
        'La distribución de tiempo entre calentamiento, ejercicios y vuelta a la calma no es válida. Vuelve a intentarlo.',
    };
  }

  const consejos = Array.isArray(candidate.consejosSeguridad)
    ? candidate.consejosSeguridad.filter(
        (c): c is string => typeof c === 'string' && c.trim().length > 0
      )
    : [];

  return {
    valid: true,
    data: {
      esEntradaValida: true,
      mensajeError: '',
      nombreRutina: candidate.nombreRutina.trim(),
      tipoEntrenamiento: requested.type,
      nivel: requested.level,
      tiempoMinutos,
      calentamiento: {
        duracionMinutos: Math.max(
          1,
          Math.min(30, Math.round(candidate.calentamiento.duracionMinutos))
        ),
        descripcion: candidate.calentamiento.descripcion.trim(),
      },
      ejercicios: candidate.ejercicios.slice(0, 15).map((ex) => ({
        nombre: ex.nombre.trim(),
        descripcion: ex.descripcion.trim(),
        series: Math.max(1, Math.round(ex.series)),
        repeticiones: ex.repeticiones.trim(),
        descansoSegundos: Math.max(0, Math.round(ex.descansoSegundos)),
        alternativa: ex.alternativa.trim(),
      })),
      vueltaCalma: {
        duracionMinutos: Math.max(
          1,
          Math.min(30, Math.round(candidate.vueltaCalma.duracionMinutos))
        ),
        descripcion: candidate.vueltaCalma.descripcion.trim(),
      },
      consejosSeguridad:
        consejos.length > 0
          ? consejos.slice(0, 15)
          : [
              'Prioriza la técnica correcta antes que la velocidad o la carga.',
              'Detén el ejercicio de inmediato si notas dolor, mareo o malestar.',
            ],
    },
  };
}

export const USER_EXPERIENCE_LEVELS: UserExperienceLevel[] = [
  'Estoy empezando',
  'Tengo algo de experiencia',
  'Entreno habitualmente',
];

export const USER_HABITUAL_ACTIVITIES: UserHabitualActivity[] = [
  'Muy poca actividad',
  'Actividad ocasional',
  'Actividad frecuente',
];

export const USER_PREFERRED_TRAININGS: UserPreferredTraining[] = [
  'Gimnasio',
  'Casa',
  'Running',
  'Variado',
];

export const MIN_USER_AGE = 10;
export const MAX_USER_AGE = 100;
export const MIN_MONTHLY_SESSIONS = 1;
export const MAX_MONTHLY_SESSIONS = 31;

export const USERNAME_REGEX = /^[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]{3,20}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface AuthFieldErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function validateEmailInput(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Introduce tu correo electrónico.';
  if (trimmed.length < 5 || trimmed.length > 120 || !EMAIL_REGEX.test(trimmed)) {
    return 'Introduce un correo electrónico válido.';
  }
  return null;
}

export function validateUsernameInput(username: string): string | null {
  const trimmed = username.trim();
  if (!trimmed) return 'Introduce un nombre de usuario.';
  if (trimmed.length < 3 || trimmed.length > 20) {
    return 'El nombre de usuario debe tener entre 3 y 20 caracteres.';
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return 'Solo se permiten letras, números y guion bajo (_), sin espacios.';
  }
  return null;
}

export function validateRegistrationInput(input: {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): { valid: boolean; errors: AuthFieldErrors } {
  const errors: AuthFieldErrors = {};

  const usernameError = validateUsernameInput(input.username);
  if (usernameError) errors.username = usernameError;

  const emailError = validateEmailInput(input.email);
  if (emailError) errors.email = emailError;

  if (!input.password) {
    errors.password = 'Introduce una contraseña.';
  } else if (input.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  } else if (input.password.length > 128) {
    errors.password = 'La contraseña no puede superar los 128 caracteres.';
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = 'Confirma tu contraseña.';
  } else if (input.password !== input.confirmPassword) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateLoginInput(input: {
  email: string;
  password: string;
}): { valid: boolean; errors: AuthFieldErrors } {
  const errors: AuthFieldErrors = {};

  const emailError = validateEmailInput(input.email);
  if (emailError) errors.email = emailError;

  if (!input.password) {
    errors.password = 'Introduce tu contraseña.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export interface ProfileFieldErrors {
  username?: string;
  age?: string;
  experienceLevel?: string;
  habitualActivity?: string;
  preferredTrainingType?: string;
  trainingPreferences?: string;
  personalGoal?: string;
  monthlyTargetSessions?: string;
  general?: string;
}

export interface ValidatedProfileUpdate {
  username: string;
  age?: number;
  experienceLevel: UserExperienceLevel;
  habitualActivity: UserHabitualActivity;
  preferredTrainingType: UserPreferredTraining;
  trainingPreferences?: string;
  personalGoal?: string;
  monthlyTargetSessions: number;
}

export interface ProfileValidationResult {
  valid: boolean;
  errors: ProfileFieldErrors;
  data?: ValidatedProfileUpdate;
}

export function validateProfileInput(
  input: ProfileFormInput
): ProfileValidationResult {
  const errors: ProfileFieldErrors = {};
  const trimmedUsername = (input.username ?? '').trim();

  const usernameError = validateUsernameInput(trimmedUsername);
  if (usernameError) {
    errors.username = usernameError;
  }

  // Edad es opcional: solo se valida si el usuario ha introducido un valor
  const trimmedAge = (input.age ?? '').trim();
  let parsedAge: number | undefined = undefined;
  if (trimmedAge.length > 0) {
    if (!/^\d+$/.test(trimmedAge)) {
      errors.age = 'La edad debe ser un número entero válido.';
    } else {
      const n = Number(trimmedAge);
      if (!Number.isInteger(n) || n < MIN_USER_AGE || n > MAX_USER_AGE) {
        errors.age = `Si indicas tu edad, debe estar entre ${MIN_USER_AGE} y ${MAX_USER_AGE} años.`;
      } else {
        parsedAge = n;
      }
    }
  }

  if (
    !input.experienceLevel ||
    !USER_EXPERIENCE_LEVELS.includes(input.experienceLevel)
  ) {
    errors.experienceLevel = 'Selecciona tu nivel de experiencia deportiva.';
  }

  if (
    !input.habitualActivity ||
    !USER_HABITUAL_ACTIVITIES.includes(input.habitualActivity)
  ) {
    errors.habitualActivity = 'Selecciona tu actividad física habitual.';
  }

  if (
    !input.preferredTrainingType ||
    !USER_PREFERRED_TRAININGS.includes(input.preferredTrainingType)
  ) {
    errors.preferredTrainingType =
      'Selecciona tu tipo de entrenamiento preferido.';
  }

  const trimmedPreferences = (input.trainingPreferences ?? '').trim();
  if (trimmedPreferences.length > MAX_PREFERENCES_LENGTH) {
    errors.trainingPreferences = `Las preferencias no pueden superar los ${MAX_PREFERENCES_LENGTH} caracteres.`;
  }

  const trimmedPersonalGoal = (input.personalGoal ?? '').trim();
  if (trimmedPersonalGoal.length > MAX_PERSONAL_GOAL_LENGTH) {
    errors.personalGoal = `El objetivo personal no puede superar los ${MAX_PERSONAL_GOAL_LENGTH} caracteres.`;
  }

  const trimmedTarget = (input.monthlyTargetSessions ?? '').trim();
  let parsedTarget = 12;
  if (!trimmedTarget || !/^\d+$/.test(trimmedTarget)) {
    errors.monthlyTargetSessions = `Indica una meta mensual entre ${MIN_MONTHLY_SESSIONS} y ${MAX_MONTHLY_SESSIONS} sesiones.`;
  } else {
    const t = Number(trimmedTarget);
    if (
      !Number.isInteger(t) ||
      t < MIN_MONTHLY_SESSIONS ||
      t > MAX_MONTHLY_SESSIONS
    ) {
      errors.monthlyTargetSessions = `La meta mensual debe estar entre ${MIN_MONTHLY_SESSIONS} y ${MAX_MONTHLY_SESSIONS} sesiones.`;
    } else {
      parsedTarget = t;
    }
  }

  const hasErrors = Object.keys(errors).length > 0;
  if (
    hasErrors ||
    !input.experienceLevel ||
    !input.habitualActivity ||
    !input.preferredTrainingType
  ) {
    errors.general =
      'Revisa los campos marcados antes de guardar tu perfil.';
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      username: trimmedUsername,
      ...(parsedAge !== undefined ? { age: parsedAge } : {}),
      experienceLevel: input.experienceLevel,
      habitualActivity: input.habitualActivity,
      preferredTrainingType: input.preferredTrainingType,
      ...(trimmedPreferences.length > 0
        ? { trainingPreferences: trimmedPreferences }
        : {}),
      ...(trimmedPersonalGoal.length > 0
        ? { personalGoal: trimmedPersonalGoal }
        : {}),
      monthlyTargetSessions: parsedTarget,
    },
  };
}

export function validateNoteInput(
  title: string,
  content: string
): { valid: boolean; errors: { title?: string; content?: string } } {
  const errors: { title?: string; content?: string } = {};
  const t = title.trim();
  const c = content.trim();

  if (!t) {
    errors.title = 'Escribe un título para tu nota.';
  } else if (t.length > MAX_NOTE_TITLE_LENGTH) {
    errors.title = `El título no puede superar los ${MAX_NOTE_TITLE_LENGTH} caracteres.`;
  }

  if (!c) {
    errors.content = 'Escribe el contenido de la nota.';
  } else if (c.length > MAX_NOTE_CONTENT_LENGTH) {
    errors.content = `El contenido no puede superar los ${MAX_NOTE_CONTENT_LENGTH} caracteres.`;
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function mapExperienceToWorkoutLevel(
  experience: UserExperienceLevel
): WorkoutLevel {
  switch (experience) {
    case 'Estoy empezando':
      return 'Principiante';
    case 'Tengo algo de experiencia':
      return 'Intermedio';
    case 'Entreno habitualmente':
      return 'Avanzado';
  }
}

export function mapPreferredTypeToWorkoutType(
  preferred: UserPreferredTraining
): WorkoutType {
  if (preferred === 'Variado') return 'Entrenamiento general';
  return preferred;
}
