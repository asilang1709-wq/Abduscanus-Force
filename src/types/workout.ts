export type WorkoutLevel = 'Principiante' | 'Intermedio' | 'Avanzado';

export type WorkoutType =
  | 'Gimnasio'
  | 'Casa'
  | 'Running'
  | 'Entrenamiento general';

export type WorkoutDuration = 15 | 30 | 45 | 60;

export type WorkoutEquipment =
  | 'Sin material'
  | 'Mancuernas'
  | 'Bandas elásticas'
  | 'Máquinas de gimnasio'
  | 'Material variado';

export type WorkoutGoal =
  | 'Fuerza'
  | 'Resistencia'
  | 'Movilidad'
  | 'Condición física general';

export type UserExperienceLevel =
  | 'Estoy empezando'
  | 'Tengo algo de experiencia'
  | 'Entreno habitualmente';

export type UserHabitualActivity =
  | 'Muy poca actividad'
  | 'Actividad ocasional'
  | 'Actividad frecuente';

export type UserPreferredTraining =
  | 'Gimnasio'
  | 'Casa'
  | 'Running'
  | 'Variado';

export type AccentColorId =
  | 'azul'
  | 'verde'
  | 'morado'
  | 'rojo'
  | 'naranja'
  | 'cian';

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  age?: number;
  experienceLevel: UserExperienceLevel;
  habitualActivity: UserHabitualActivity;
  preferredTrainingType: UserPreferredTraining;
  trainingPreferences?: string;
  personalGoal?: string;
  monthlyTargetSessions: number;
  accentColor?: AccentColorId;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileFormInput {
  username: string;
  age: string;
  experienceLevel: UserExperienceLevel | null;
  habitualActivity: UserHabitualActivity | null;
  preferredTrainingType: UserPreferredTraining | null;
  trainingPreferences: string;
  personalGoal: string;
  monthlyTargetSessions: string;
}

export interface WorkoutProfileContext {
  username: string;
  age?: number;
  experienceLevel: UserExperienceLevel;
  habitualActivity: UserHabitualActivity;
  preferredTrainingType: UserPreferredTraining;
  trainingPreferences?: string;
}

export type TrainingDay =
  | 'Lunes'
  | 'Martes'
  | 'Miércoles'
  | 'Jueves'
  | 'Viernes'
  | 'Sábado'
  | 'Domingo';

export type NutritionTrainingType =
  | 'Gimnasio'
  | 'Cardio'
  | 'Carrera'
  | 'Movilidad'
  | 'Entrenamiento en casa';

export type TrainingTimeOfDay = 'Mañana' | 'Tarde' | 'Noche';

export type AppSection =
  | 'inicio'
  | 'crear'
  | 'mis-entrenamientos'
  | 'actividad'
  | 'notas'
  | 'nutricion'
  | 'mi-perfil'
  | 'ajustes';

export interface WorkoutFormInput {
  level: WorkoutLevel | null;
  type: WorkoutType | null;
  duration: WorkoutDuration | null;
  equipment: WorkoutEquipment | null;
  goal: WorkoutGoal | null;
  preferences: string;
}

export interface ValidatedWorkoutInput {
  level: WorkoutLevel;
  type: WorkoutType;
  duration: WorkoutDuration;
  equipment: WorkoutEquipment;
  goal: WorkoutGoal;
  preferences: string;
}

export interface WorkoutWarmupCooldown {
  duracionMinutos: number;
  descripcion: string;
}

export interface WorkoutExercise {
  nombre: string;
  descripcion: string;
  series: number;
  repeticiones: string;
  descansoSegundos: number;
  alternativa: string;
}

export interface AIWorkoutResponse {
  esEntradaValida: boolean;
  mensajeError: string;
  nombreRutina: string;
  tipoEntrenamiento: WorkoutType;
  nivel: WorkoutLevel;
  tiempoMinutos: number;
  calentamiento: WorkoutWarmupCooldown;
  ejercicios: WorkoutExercise[];
  vueltaCalma: WorkoutWarmupCooldown;
  consejosSeguridad: string[];
}

export interface WorkoutRoutine extends AIWorkoutResponse {
  id: string;
  uid?: string;
  fecha: string;
  objetivo: WorkoutGoal;
  material: WorkoutEquipment;
  esDemo: boolean;
  isFavorite?: boolean;
  ejerciciosCompletados: number[];
  completada: boolean;
  fechaCompletada?: string;
}

export interface ActivityRecord {
  id: string;
  uid?: string;
  routineId: string;
  nombreRutina: string;
  tipoEntrenamiento: WorkoutType;
  tiempoMinutos: number;
  fechaCompletada: string;
  monthKey: string;
  esDemo: boolean;
}

export interface UserNote {
  id: string;
  uid: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  darkMode: boolean;
  demoMode: boolean;
}

export type GenerationErrorType =
  | 'VALIDATION'
  | 'NETWORK'
  | 'AI_NOT_CONFIGURED'
  | 'INVALID_RESPONSE'
  | 'OUT_OF_DOMAIN';

export interface GenerateWorkoutResult {
  ok: boolean;
  routine?: WorkoutRoutine;
  errorType?: GenerationErrorType;
  message?: string;
}
