import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AccentColorId,
  ActivityRecord,
  UserNote,
  UserProfile,
  WorkoutRoutine,
} from '../types/workout';
import { isValidAccentColor } from '../utils/accentColors';
import { USERNAME_REGEX } from '../utils/validation';

function toIsoString(value: unknown, fallback = new Date().toISOString()): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    return value;
  }
  return fallback;
}

export function getMonthKey(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function sanitizeUsernameForProfile(rawName: string, email: string): string {
  const source = rawName.trim() || email.split('@')[0] || 'Atleta_Force';
  const cleaned = source
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_áéíóúÁÉÍÓÚñÑüÜ]/g, '')
    .slice(0, 20);
  if (cleaned.length >= 3 && USERNAME_REGEX.test(cleaned)) {
    return cleaned;
  }
  return 'Atleta_Force';
}

export function subscribeToUserProfile(
  uid: string,
  onData: (profile: UserProfile | null) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      onData({
        uid: String(data.uid ?? uid),
        username: String(data.username ?? ''),
        email: String(data.email ?? ''),
        ...(typeof data.age === 'number' ? { age: data.age } : {}),
        experienceLevel: data.experienceLevel ?? 'Estoy empezando',
        habitualActivity: data.habitualActivity ?? 'Actividad ocasional',
        preferredTrainingType: data.preferredTrainingType ?? 'Variado',
        ...(typeof data.trainingPreferences === 'string' &&
        data.trainingPreferences.trim().length > 0
          ? { trainingPreferences: data.trainingPreferences }
          : {}),
        ...(typeof data.personalGoal === 'string' &&
        data.personalGoal.trim().length > 0
          ? { personalGoal: data.personalGoal }
          : {}),
        monthlyTargetSessions:
          typeof data.monthlyTargetSessions === 'number'
            ? data.monthlyTargetSessions
            : 12,
        ...(isValidAccentColor(data.accentColor)
          ? { accentColor: data.accentColor }
          : {}),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function ensureUserProfileExists(
  uid: string,
  email: string,
  usernameCandidate: string
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) return;

    const cleanUsername = sanitizeUsernameForProfile(usernameCandidate, email);
    const cleanEmail = email.trim().slice(0, 120);

    await setDoc(ref, {
      uid,
      username: cleanUsername,
      email: cleanEmail,
      experienceLevel: 'Estoy empezando',
      habitualActivity: 'Actividad ocasional',
      preferredTrainingType: 'Variado',
      monthlyTargetSessions: 12,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function createUserProfileDoc(
  uid: string,
  email: string,
  username: string
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const cleanUsername = sanitizeUsernameForProfile(username, email);
    await setDoc(ref, {
      uid,
      username: cleanUsername,
      email: email.trim().slice(0, 120),
      experienceLevel: 'Estoy empezando',
      habitualActivity: 'Actividad ocasional',
      preferredTrainingType: 'Variado',
      monthlyTargetSessions: 12,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfileCloud(
  uid: string,
  updates: {
    username: string;
    age?: number;
    experienceLevel: UserProfile['experienceLevel'];
    habitualActivity: UserProfile['habitualActivity'];
    preferredTrainingType: UserProfile['preferredTrainingType'];
    trainingPreferences?: string;
    personalGoal?: string;
    monthlyTargetSessions: number;
  }
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      username: updates.username.trim().slice(0, 20),
      age:
        updates.age !== undefined ? Math.round(updates.age) : deleteField(),
      experienceLevel: updates.experienceLevel,
      habitualActivity: updates.habitualActivity,
      preferredTrainingType: updates.preferredTrainingType,
      trainingPreferences: updates.trainingPreferences?.trim()
        ? updates.trainingPreferences.trim().slice(0, 200)
        : deleteField(),
      personalGoal: updates.personalGoal?.trim()
        ? updates.personalGoal.trim().slice(0, 200)
        : deleteField(),
      monthlyTargetSessions: Math.max(
        1,
        Math.min(31, Math.round(updates.monthlyTargetSessions))
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserGoalsCloud(
  uid: string,
  personalGoal: string,
  monthlyTargetSessions: number
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    const trimmedGoal = personalGoal.trim().slice(0, 200);
    await updateDoc(ref, {
      personalGoal: trimmedGoal.length > 0 ? trimmedGoal : deleteField(),
      monthlyTargetSessions: Math.max(
        1,
        Math.min(31, Math.round(monthlyTargetSessions))
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateUserAccentColorCloud(
  uid: string,
  accentColor: AccentColorId
): Promise<void> {
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  try {
    await updateDoc(ref, {
      accentColor,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeToWorkouts(
  uid: string,
  onData: (workouts: WorkoutRoutine[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/workouts`;
  const q = query(collection(db, 'users', uid, 'workouts'), where('uid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WorkoutRoutine[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          uid: String(d.uid ?? uid),
          esEntradaValida: true,
          mensajeError: '',
          nombreRutina: String(d.nombreRutina ?? ''),
          tipoEntrenamiento: d.tipoEntrenamiento,
          nivel: d.nivel,
          tiempoMinutos: Number(d.tiempoMinutos ?? 30),
          objetivo: d.objetivo,
          material: d.material,
          esDemo: Boolean(d.esDemo),
          isFavorite: Boolean(d.isFavorite),
          calentamiento: d.calentamiento,
          vueltaCalma: d.vueltaCalma,
          ejercicios: Array.isArray(d.ejercicios) ? d.ejercicios : [],
          consejosSeguridad: Array.isArray(d.consejosSeguridad)
            ? d.consejosSeguridad
            : [],
          ejerciciosCompletados: Array.isArray(d.ejerciciosCompletados)
            ? d.ejerciciosCompletados
            : [],
          completada: Boolean(d.completada),
          fecha: String(d.fecha ?? toIsoString(d.createdAt)),
          ...(typeof d.fechaCompletada === 'string' &&
          d.fechaCompletada.length > 0
            ? { fechaCompletada: d.fechaCompletada }
            : {}),
        };
      });

      items.sort((a, b) => b.fecha.localeCompare(a.fecha));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveWorkoutToCloud(
  uid: string,
  routine: WorkoutRoutine
): Promise<void> {
  const path = `users/${uid}/workouts/${routine.id}`;
  const ref = doc(db, 'users', uid, 'workouts', routine.id);
  try {
    const cleanExercises = routine.ejercicios.slice(0, 15).map((ex) => ({
      nombre: ex.nombre.trim().slice(0, 120),
      descripcion: ex.descripcion.trim().slice(0, 800),
      series: Math.max(1, Math.round(ex.series)),
      repeticiones: ex.repeticiones.trim().slice(0, 60),
      descansoSegundos: Math.max(0, Math.round(ex.descansoSegundos)),
      alternativa: ex.alternativa.trim().slice(0, 400),
    }));

    const cleanSafety = (
      routine.consejosSeguridad.length > 0
        ? routine.consejosSeguridad
        : ['Prioriza la técnica y detén el ejercicio si aparece dolor.']
    )
      .slice(0, 15)
      .map((s) => s.trim().slice(0, 300));

    await setDoc(ref, {
      uid,
      nombreRutina: routine.nombreRutina.trim().slice(0, 120),
      tipoEntrenamiento: routine.tipoEntrenamiento,
      nivel: routine.nivel,
      tiempoMinutos: Math.max(5, Math.min(120, Math.round(routine.tiempoMinutos))),
      objetivo: routine.objetivo,
      material: routine.material,
      esDemo: Boolean(routine.esDemo),
      isFavorite: Boolean(routine.isFavorite),
      calentamiento: {
        duracionMinutos: Math.max(
          1,
          Math.min(30, Math.round(routine.calentamiento.duracionMinutos))
        ),
        descripcion: routine.calentamiento.descripcion.trim().slice(0, 1000),
      },
      vueltaCalma: {
        duracionMinutos: Math.max(
          1,
          Math.min(30, Math.round(routine.vueltaCalma.duracionMinutos))
        ),
        descripcion: routine.vueltaCalma.descripcion.trim().slice(0, 1000),
      },
      ejercicios: cleanExercises,
      consejosSeguridad: cleanSafety,
      ejerciciosCompletados: routine.ejerciciosCompletados
        .slice(0, 15)
        .map((i) => Math.round(i)),
      completada: Boolean(routine.completada),
      fecha: routine.fecha.slice(0, 40),
      ...(routine.fechaCompletada
        ? { fechaCompletada: routine.fechaCompletada.slice(0, 40) }
        : {}),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleWorkoutFavoriteCloud(
  uid: string,
  workoutId: string,
  isFavorite: boolean
): Promise<void> {
  const path = `users/${uid}/workouts/${workoutId}`;
  const ref = doc(db, 'users', uid, 'workouts', workoutId);
  try {
    await updateDoc(ref, {
      isFavorite,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateWorkoutProgressCloud(
  uid: string,
  workoutId: string,
  ejerciciosCompletados: number[],
  completada: boolean,
  fechaCompletada?: string
): Promise<void> {
  const path = `users/${uid}/workouts/${workoutId}`;
  const ref = doc(db, 'users', uid, 'workouts', workoutId);
  try {
    await updateDoc(ref, {
      ejerciciosCompletados: ejerciciosCompletados.slice(0, 15).map((i) => Math.round(i)),
      completada,
      fechaCompletada: fechaCompletada
        ? fechaCompletada.slice(0, 40)
        : deleteField(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkoutFromCloud(
  uid: string,
  workoutId: string
): Promise<void> {
  const path = `users/${uid}/workouts/${workoutId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'workouts', workoutId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeToActivity(
  uid: string,
  onData: (records: ActivityRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/activity`;
  const q = query(collection(db, 'users', uid, 'activity'), where('uid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ActivityRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const fechaCompletada = String(
          d.fechaCompletada ?? toIsoString(d.createdAt)
        );
        return {
          id: docSnap.id,
          uid: String(d.uid ?? uid),
          routineId: String(d.routineId ?? ''),
          nombreRutina: String(d.nombreRutina ?? ''),
          tipoEntrenamiento: d.tipoEntrenamiento,
          tiempoMinutos: Number(d.tiempoMinutos ?? 0),
          fechaCompletada,
          monthKey: String(d.monthKey ?? getMonthKey(fechaCompletada)),
          esDemo: Boolean(d.esDemo),
        };
      });

      items.sort((a, b) => b.fechaCompletada.localeCompare(a.fechaCompletada));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function recordActivityToCloud(
  uid: string,
  routine: WorkoutRoutine,
  existingRecords: ActivityRecord[]
): Promise<void> {
  if (existingRecords.some((r) => r.routineId === routine.id)) return;

  const activityId = `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/activity/${activityId}`;
  const fechaCompletada = (
    routine.fechaCompletada ?? new Date().toISOString()
  ).slice(0, 40);

  try {
    await setDoc(doc(db, 'users', uid, 'activity', activityId), {
      uid,
      routineId: routine.id,
      nombreRutina: routine.nombreRutina.trim().slice(0, 120),
      tipoEntrenamiento: routine.tipoEntrenamiento,
      tiempoMinutos: Math.max(1, Math.min(180, Math.round(routine.tiempoMinutos))),
      fechaCompletada,
      monthKey: getMonthKey(fechaCompletada),
      esDemo: Boolean(routine.esDemo),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeActivityForRoutineCloud(
  uid: string,
  routineId: string,
  existingRecords: ActivityRecord[]
): Promise<void> {
  const matches = existingRecords.filter((r) => r.routineId === routineId);
  for (const record of matches) {
    const path = `users/${uid}/activity/${record.id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'activity', record.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

export function subscribeToNotes(
  uid: string,
  onData: (notes: UserNote[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = `users/${uid}/notes`;
  const q = query(collection(db, 'users', uid, 'notes'), where('uid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: UserNote[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          uid: String(d.uid ?? uid),
          title: String(d.title ?? ''),
          content: String(d.content ?? ''),
          createdAt: toIsoString(d.createdAt),
          updatedAt: toIsoString(d.updatedAt),
        };
      });

      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createNoteInCloud(
  uid: string,
  title: string,
  content: string
): Promise<void> {
  const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'notes', noteId), {
      uid,
      title: title.trim().slice(0, 100),
      content: content.trim().slice(0, 5000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateNoteInCloud(
  uid: string,
  noteId: string,
  title: string,
  content: string
): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'notes', noteId), {
      title: title.trim().slice(0, 100),
      content: content.trim().slice(0, 5000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNoteFromCloud(
  uid: string,
  noteId: string
): Promise<void> {
  const path = `users/${uid}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearCloudWorkoutsAndActivity(
  uid: string,
  workouts: WorkoutRoutine[],
  activityRecords: ActivityRecord[]
): Promise<void> {
  for (const w of workouts) {
    const path = `users/${uid}/workouts/${w.id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'workouts', w.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
  for (const a of activityRecords) {
    const path = `users/${uid}/activity/${a.id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'activity', a.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}

export async function deleteAllUserCloudData(
  uid: string,
  workouts: WorkoutRoutine[],
  activityRecords: ActivityRecord[],
  notes: UserNote[]
): Promise<void> {
  await clearCloudWorkoutsAndActivity(uid, workouts, activityRecords);
  for (const n of notes) {
    const path = `users/${uid}/notes/${n.id}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'notes', n.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
  const profilePath = `users/${uid}`;
  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, profilePath);
  }
}
