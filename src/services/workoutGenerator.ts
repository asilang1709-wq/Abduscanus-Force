import { buildDemoWorkout } from '../data/demoWorkouts';
import type {
  AIWorkoutResponse,
  GenerateWorkoutResult,
  ValidatedWorkoutInput,
  WorkoutFormInput,
  WorkoutProfileContext,
  WorkoutRoutine,
} from '../types/workout';
import {
  validateAIWorkoutResponse,
  validateWorkoutInput,
} from '../utils/validation';

export interface GenerateWorkoutOptions {
  demoMode?: boolean;
  signal?: AbortSignal;
  profile?: WorkoutProfileContext;
}

function buildInternalPayload(
  validated: ValidatedWorkoutInput,
  profile?: WorkoutProfileContext
) {
  return {
    level: validated.level,
    type: validated.type,
    duration: validated.duration,
    equipment: validated.equipment,
    goal: validated.goal,
    preferences: validated.preferences,
    ...(profile
      ? {
          profile: {
            username: profile.username,
            ...(profile.age !== undefined ? { age: profile.age } : {}),
            experienceLevel: profile.experienceLevel,
            habitualActivity: profile.habitualActivity,
            preferredTrainingType: profile.preferredTrainingType,
            ...(profile.trainingPreferences
              ? { trainingPreferences: profile.trainingPreferences }
              : {}),
          },
        }
      : {}),
  };
}

function transformToRoutine(
  data: AIWorkoutResponse,
  input: ValidatedWorkoutInput,
  esDemo: boolean
): WorkoutRoutine {
  const uniqueId = `wk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return {
    ...data,
    id: uniqueId,
    fecha: new Date().toISOString(),
    objetivo: input.goal,
    material: input.equipment,
    esDemo,
    isFavorite: false,
    ejerciciosCompletados: [],
    completada: false,
  };
}

/**
 * Función independiente generateWorkout():
 * 1. Recibe los parámetros del entrenamiento junto con el perfil personal del usuario.
 * 2. Valida los datos de entrada.
 * 3. Construye la petición segura interna (sin incluir datos sensibles innecesarios).
 * 4. Envía la consulta al endpoint del entrenador IA (o Modo Demo si está activo).
 * 5. Solicita y verifica salida estructurada JSON.
 * 6. Valida la respuesta recibida (duración, material, ejercicios, ámbito).
 * 7. Transforma la respuesta en datos utilizables por la interfaz.
 * 8. Devuelve la rutina lista o un error controlado.
 */
export async function generateWorkout(
  input: WorkoutFormInput,
  options: GenerateWorkoutOptions = {}
): Promise<GenerateWorkoutResult> {
  // 1 & 2. Validar entrada
  const validation = validateWorkoutInput(input);
  if (!validation.valid || !validation.data) {
    return {
      ok: false,
      errorType: validation.errorType ?? 'VALIDATION',
      message:
        validation.message ??
        'Completa todos los campos antes de generar tu rutina.',
    };
  }

  const validatedInput = validation.data;

  // Modo Demostración explícito (nunca se hace pasar por IA real)
  if (options.demoMode) {
    const demoResponse = buildDemoWorkout(validatedInput, options.profile);
    const checkedDemo = validateAIWorkoutResponse(demoResponse, validatedInput);
    if (!checkedDemo.valid || !checkedDemo.data) {
      return {
        ok: false,
        errorType: 'INVALID_RESPONSE',
        message: 'No se pudo preparar la rutina de demostración.',
      };
    }
    return {
      ok: true,
      routine: transformToRoutine(checkedDemo.data, validatedInput, true),
    };
  }

  // 3 & 4. Construir carga segura y consultar al servidor (que invoca a Gemini)
  const payload = buildInternalPayload(validatedInput, options.profile);

  try {
    const response = await fetch('/api/workouts/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: options.signal,
    });

    let responseData: Record<string, unknown> | null = null;
    try {
      responseData = (await response.json()) as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        errorType: 'INVALID_RESPONSE',
        message:
          'No se pudo interpretar la respuesta del servidor. Inténtalo de nuevo.',
      };
    }

    if (!response.ok) {
      const serverErrorType =
        typeof responseData?.errorType === 'string'
          ? (responseData.errorType as GenerateWorkoutResult['errorType'])
          : response.status === 503
            ? 'AI_NOT_CONFIGURED'
            : 'NETWORK';

      const serverMessage =
        typeof responseData?.mensajeError === 'string' &&
        responseData.mensajeError.trim().length > 0
          ? responseData.mensajeError
          : 'No se ha podido conectar con el entrenador IA. Comprueba tu conexión e inténtalo de nuevo.';

      return {
        ok: false,
        errorType: serverErrorType,
        message: serverMessage,
      };
    }

    // 5 & 6. Validar estructura y reglas de negocio en cliente también
    const checked = validateAIWorkoutResponse(responseData, validatedInput);
    if (!checked.valid || !checked.data) {
      return {
        ok: false,
        errorType: checked.errorType ?? 'INVALID_RESPONSE',
        message:
          checked.message ??
          'La rutina recibida no cumple con los criterios de validación.',
      };
    }

    // 7 & 8. Transformar y devolver rutina utilizable
    return {
      ok: true,
      routine: transformToRoutine(checked.data, validatedInput, false),
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return {
        ok: false,
        errorType: 'NETWORK',
        message: 'La generación fue cancelada.',
      };
    }
    // 9. Gestionar error de red
    return {
      ok: false,
      errorType: 'NETWORK',
      message:
        'No se ha podido conectar con el entrenador IA. Comprueba tu conexión e inténtalo de nuevo.',
    };
  }
}
