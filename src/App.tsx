import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { AlertCircle, Dumbbell, X } from 'lucide-react';
import { ActivityView } from './components/ActivityView';
import { AuthScreen } from './components/AuthScreen';
import { DashboardHome } from './components/DashboardHome';
import {
  DualViewBar,
  type MobilePreviewWidth,
  type ViewportViewMode,
} from './components/DualViewBar';
import { ErrorMessage } from './components/ErrorMessage';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { NotesView } from './components/NotesView';
import { NutritionView } from './components/NutritionView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileView } from './components/ProfileView';
import { SavedWorkoutsView } from './components/SavedWorkoutsView';
import { SettingsPanel } from './components/SettingsPanel';
import { Sidebar } from './components/Sidebar';
import { WorkoutForm } from './components/WorkoutForm';
import { WorkoutResult } from './components/WorkoutResult';
import { auth } from './firebase';
import {
  clearCloudWorkoutsAndActivity,
  createNoteInCloud,
  deleteAllUserCloudData,
  deleteNoteFromCloud,
  deleteWorkoutFromCloud,
  ensureUserProfileExists,
  recordActivityToCloud,
  removeActivityForRoutineCloud,
  saveWorkoutToCloud,
  subscribeToActivity,
  subscribeToNotes,
  subscribeToUserProfile,
  subscribeToWorkouts,
  toggleWorkoutFavoriteCloud,
  updateNoteInCloud,
  updateUserAccentColorCloud,
  updateUserGoalsCloud,
  updateUserProfileCloud,
  updateWorkoutProgressCloud,
} from './services/firestoreSync';
import { generateWorkout } from './services/workoutGenerator';
import type {
  AccentColorId,
  ActivityRecord,
  AppSection,
  AppSettings,
  GenerationErrorType,
  UserNote,
  UserProfile,
  WorkoutFormInput,
  WorkoutRoutine,
} from './types/workout';
import {
  applyAccentColorToDocument,
  DEFAULT_ACCENT_COLOR,
} from './utils/accentColors';
import {
  clearLocalAccentPreference,
  loadLocalAccentPreference,
  loadSettings,
  saveLocalAccentPreference,
  saveSettings,
} from './utils/storage';
import {
  mapExperienceToWorkoutLevel,
  mapPreferredTypeToWorkoutType,
  validateWorkoutInput,
  type ValidatedProfileUpdate,
} from './utils/validation';

const INITIAL_FORM_INPUT: WorkoutFormInput = {
  level: null,
  type: null,
  duration: null,
  equipment: null,
  goal: null,
  preferences: '',
};

const GUEST_PROFILE: UserProfile = {
  uid: 'guest',
  username: 'Invitado',
  email: 'Sin cuenta activa',
  experienceLevel: 'Estoy empezando',
  habitualActivity: 'Actividad ocasional',
  preferredTrainingType: 'Variado',
  monthlyTargetSessions: 12,
  createdAt: '',
  updatedAt: '',
};

const VALID_SECTIONS: AppSection[] = [
  'inicio',
  'crear',
  'mis-entrenamientos',
  'actividad',
  'notas',
  'nutricion',
  'mi-perfil',
  'ajustes',
];

function getInitialPreviewParams() {
  if (typeof window === 'undefined') {
    return {
      isMobilePreviewFrame: false,
      initialGuest: false,
      initialSection: 'inicio' as AppSection,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const sectionParam = params.get('section') as AppSection | null;
  return {
    isMobilePreviewFrame: params.get('mobilePreview') === '1',
    initialGuest: params.get('guest') === '1',
    initialSection:
      sectionParam && VALID_SECTIONS.includes(sectionParam)
        ? sectionParam
        : ('inicio' as AppSection),
  };
}

export default function App() {
  const [{ isMobilePreviewFrame, initialGuest, initialSection }] = useState(() =>
    getInitialPreviewParams()
  );

  const [viewMode, setViewMode] = useState<ViewportViewMode>('desktop');
  const [mobileWidth, setMobileWidth] = useState<MobilePreviewWidth>(390);
  const mobileIframeRef = useRef<HTMLIFrameElement | null>(null);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isGuestMode, setIsGuestMode] = useState(initialGuest);
  const [authEntryMode, setAuthEntryMode] = useState<'register' | 'login'>(
    'register'
  );

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<AppSection>(initialSection);
  const [formInput, setFormInput] =
    useState<WorkoutFormInput>(INITIAL_FORM_INPUT);
  const [formValidationError, setFormValidationError] = useState<string | null>(
    null
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<{
    type: GenerationErrorType;
    message: string;
  } | null>(null);

  const [activeRoutine, setActiveRoutine] = useState<WorkoutRoutine | null>(
    null
  );
  const [savedWorkouts, setSavedWorkouts] = useState<WorkoutRoutine[]>([]);
  const [activityRecords, setActivityRecords] = useState<ActivityRecord[]>([]);
  const [notes, setNotes] = useState<UserNote[]>([]);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [accentColor, setAccentColor] = useState<AccentColorId>(
    DEFAULT_ACCENT_COLOR
  );
  const [accentPendingSync, setAccentPendingSync] = useState(false);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  const isSubmittingRef = useRef(false);
  const ensuredProfileUidRef = useRef<string | null>(null);

  const sendSyncToMobileIframe = () => {
    if (isMobilePreviewFrame || viewMode === 'desktop') return;
    mobileIframeRef.current?.contentWindow?.postMessage(
      {
        type: 'ABDUSCANUS_DUAL_SYNC',
        activeSection,
        darkMode: settings.darkMode,
        accentColor,
        isGuestMode,
        authEntryMode,
      },
      window.location.origin
    );
  };

  // Sync view state from desktop parent into mobile preview iframe when Dual View is active
  useEffect(() => {
    sendSyncToMobileIframe();
  }, [
    isMobilePreviewFrame,
    viewMode,
    activeSection,
    settings.darkMode,
    accentColor,
    isGuestMode,
    authEntryMode,
  ]);

  // Receive sync messages inside the mobile preview iframe
  useEffect(() => {
    if (!isMobilePreviewFrame) return;

    const handleSyncMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        type?: string;
        activeSection?: AppSection;
        darkMode?: boolean;
        accentColor?: AccentColorId;
        isGuestMode?: boolean;
        authEntryMode?: 'register' | 'login';
      } | null;

      if (!data || data.type !== 'ABDUSCANUS_DUAL_SYNC') return;

      if (data.activeSection && VALID_SECTIONS.includes(data.activeSection)) {
        setActiveSection(data.activeSection);
      }
      if (typeof data.darkMode === 'boolean') {
        setSettings((prev) =>
          prev.darkMode === data.darkMode
            ? prev
            : { ...prev, darkMode: data.darkMode! }
        );
      }
      if (data.accentColor) {
        setAccentColor(data.accentColor);
      }
      if (typeof data.isGuestMode === 'boolean') {
        setIsGuestMode(data.isGuestMode);
      }
      if (data.authEntryMode) {
        setAuthEntryMode(data.authEntryMode);
      }
    };

    window.addEventListener('message', handleSyncMessage);
    return () => window.removeEventListener('message', handleSyncMessage);
  }, [isMobilePreviewFrame]);

  // Sync dark mode class on <html> and browser theme-color; never persist settings without an authenticated account
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', settings.darkMode ? '#080B12' : '#f8fafc');
    }
    if (authUser && !isGuestMode) {
      saveSettings(settings);
    }
  }, [settings, authUser, isGuestMode]);

  // Apply selected electric accent color immediately to document root
  useEffect(() => {
    applyAccentColorToDocument(accentColor);
  }, [accentColor]);

  // Check server AI configuration status on mount
  useEffect(() => {
    let cancelled = false;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiConfigured?: boolean } | null) => {
        if (!cancelled && data && typeof data.aiConfigured === 'boolean') {
          setAiConfigured(data.aiConfigured);
        }
      })
      .catch(() => {
        if (!cancelled) setAiConfigured(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);

      if (user) {
        setIsGuestMode(false);
        return;
      }

      ensuredProfileUidRef.current = null;
      setUserProfile(null);
      setProfileLoaded(false);
      setSavedWorkouts([]);
      setActivityRecords([]);
      setNotes([]);
      setActiveRoutine(null);
      setFormInput(INITIAL_FORM_INPUT);
      setGenerationError(null);
      setFormValidationError(null);
      setActiveSection('inicio');
      setAccentColor(DEFAULT_ACCENT_COLOR);
      setAccentPendingSync(false);
    });
    return unsubscribe;
  }, []);

  // Real-time Firestore synchronization scoped strictly to authenticated UID
  useEffect(() => {
    if (!authUser) return;

    const uid = authUser.uid;
    setProfileLoaded(false);
    setCloudError(null);

    // Apply cached per-UID accent immediately while Firestore loads
    const cachedAccent = loadLocalAccentPreference(uid);
    if (cachedAccent) {
      setAccentColor(cachedAccent.color);
      setAccentPendingSync(cachedAccent.pendingSync);
    } else {
      setAccentColor(DEFAULT_ACCENT_COLOR);
      setAccentPendingSync(false);
    }

    const flushPendingAccent = async () => {
      const pending = loadLocalAccentPreference(uid);
      if (!pending?.pendingSync) return;
      try {
        await updateUserAccentColorCloud(uid, pending.color);
        saveLocalAccentPreference(uid, pending.color, false);
        setAccentPendingSync(false);
      } catch {
        // Keep pending in localStorage until connection is restored
      }
    };

    const handleOnline = () => {
      void flushPendingAccent();
    };
    window.addEventListener('online', handleOnline);

    const handleSyncError = () => {
      setCloudError(
        'No se pudieron sincronizar tus datos con la nube. Comprueba tu conexión o vuelve a iniciar sesión.'
      );
      setProfileLoaded(true);
    };

    const unsubProfile = subscribeToUserProfile(
      uid,
      (profile) => {
        if (!profile && ensuredProfileUidRef.current !== uid) {
          ensuredProfileUidRef.current = uid;
          void ensureUserProfileExists(
            uid,
            authUser.email ?? '',
            authUser.displayName ?? ''
          ).catch(handleSyncError);
          return;
        }
        setUserProfile(profile);
        setProfileLoaded(true);

        const localPending = loadLocalAccentPreference(uid);
        if (localPending?.pendingSync) {
          setAccentColor(localPending.color);
          setAccentPendingSync(true);
          if (navigator.onLine) {
            void flushPendingAccent();
          }
        } else {
          const cloudColor = profile?.accentColor ?? DEFAULT_ACCENT_COLOR;
          setAccentColor(cloudColor);
          setAccentPendingSync(false);
          saveLocalAccentPreference(uid, cloudColor, false);
        }
      },
      handleSyncError
    );

    const unsubWorkouts = subscribeToWorkouts(
      uid,
      (items) => {
        setSavedWorkouts(items);
      },
      handleSyncError
    );

    const unsubActivity = subscribeToActivity(
      uid,
      (items) => {
        setActivityRecords(items);
      },
      handleSyncError
    );

    const unsubNotes = subscribeToNotes(
      uid,
      (items) => {
        setNotes(items);
      },
      handleSyncError
    );

    return () => {
      window.removeEventListener('online', handleOnline);
      unsubProfile();
      unsubWorkouts();
      unsubActivity();
      unsubNotes();
    };
  }, [authUser]);

  // Keep activeRoutine synchronized with cloud updates (e.g. favorite status or completion)
  useEffect(() => {
    if (!activeRoutine) return;
    const synced = savedWorkouts.find((w) => w.id === activeRoutine.id);
    if (synced) {
      setActiveRoutine(synced);
    }
  }, [savedWorkouts, activeRoutine?.id]);

  const handleEnterGuestMode = () => {
    setCloudError(null);
    setGenerationError(null);
    setFormValidationError(null);
    setSavedWorkouts([]);
    setActivityRecords([]);
    setNotes([]);
    setActiveRoutine(null);
    setFormInput(INITIAL_FORM_INPUT);
    setActiveSection('inicio');
    setAccentColor(DEFAULT_ACCENT_COLOR);
    setAccentPendingSync(false);
    setIsGuestMode(true);
  };

  const handleExitGuestToAuth = (mode: 'register' | 'login' = 'register') => {
    setAuthEntryMode(mode);
    setIsGuestMode(false);
    setActiveRoutine(null);
    setGenerationError(null);
    setFormValidationError(null);
    setActiveSection('inicio');
    setAccentColor(DEFAULT_ACCENT_COLOR);
    setAccentPendingSync(false);
  };

  const handleSignOut = async () => {
    setCloudError(null);
    if (isGuestMode && !authUser) {
      handleExitGuestToAuth('login');
      return;
    }
    try {
      await signOut(auth);
    } catch {
      setCloudError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    }
  };

  const handleSelectAccentColor = async (nextColor: AccentColorId) => {
    setAccentColor(nextColor);
    applyAccentColorToDocument(nextColor);

    if (!authUser || isGuestMode) return;
    const uid = authUser.uid;
    saveLocalAccentPreference(uid, nextColor, true);

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setAccentPendingSync(true);
      return;
    }

    try {
      await updateUserAccentColorCloud(uid, nextColor);
      saveLocalAccentPreference(uid, nextColor, false);
      setAccentPendingSync(false);
    } catch {
      setAccentPendingSync(true);
    }
  };

  const handleSaveProfile = async (updated: ValidatedProfileUpdate) => {
    if (!authUser || isGuestMode) return;
    await updateUserProfileCloud(authUser.uid, updated);
  };

  const handleUpdateGoals = async (
    personalGoal: string,
    monthlyTargetSessions: number
  ) => {
    if (!authUser || isGuestMode) return;
    await updateUserGoalsCloud(
      authUser.uid,
      personalGoal,
      monthlyTargetSessions
    );
  };

  const handleDeleteAccountData = async () => {
    if (!authUser || isGuestMode) return;
    clearLocalAccentPreference(authUser.uid);
    await deleteAllUserCloudData(
      authUser.uid,
      savedWorkouts,
      activityRecords,
      notes
    );
    await signOut(auth);
  };

  const handleNavigate = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartCreating = (prefill?: Partial<WorkoutFormInput>) => {
    setGenerationError(null);
    setFormValidationError(null);

    if (prefill) {
      setFormInput({
        ...INITIAL_FORM_INPUT,
        ...(!isGuestMode && userProfile
          ? {
              level: mapExperienceToWorkoutLevel(userProfile.experienceLevel),
              type: mapPreferredTypeToWorkoutType(
                userProfile.preferredTrainingType
              ),
            }
          : {}),
        ...prefill,
      });
      setActiveRoutine(null);
    }

    handleNavigate('crear');
  };

  const runGeneration = async (overrideDemoMode?: boolean) => {
    if (isSubmittingRef.current) return;

    setFormValidationError(null);
    setGenerationError(null);

    const validation = validateWorkoutInput(formInput);
    if (!validation.valid) {
      setFormValidationError(
        validation.message ??
          'Completa todos los campos antes de generar tu rutina.'
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsGenerating(true);

    try {
      const result = await generateWorkout(formInput, {
        demoMode: overrideDemoMode ?? settings.demoMode,
        profile:
          !isGuestMode && userProfile
            ? {
                username: userProfile.username,
                ...(userProfile.age !== undefined ? { age: userProfile.age } : {}),
                experienceLevel: userProfile.experienceLevel,
                habitualActivity: userProfile.habitualActivity,
                preferredTrainingType: userProfile.preferredTrainingType,
                ...(userProfile.trainingPreferences
                  ? { trainingPreferences: userProfile.trainingPreferences }
                  : {}),
              }
            : undefined,
      });

      if (!result.ok || !result.routine) {
        setGenerationError({
          type: result.errorType ?? 'NETWORK',
          message:
            result.message ??
            'No se ha podido conectar con el entrenador IA. Comprueba tu conexión e inténtalo de nuevo.',
        });
        return;
      }

      setActiveRoutine(result.routine);
      setGenerationError(null);

      // Automatically save generated routine to Cloud Firestore only when authenticated
      if (authUser && !isGuestMode) {
        try {
          await saveWorkoutToCloud(authUser.uid, result.routine);
        } catch {
          setCloudError(
            'La rutina se generó correctamente, pero no pudo sincronizarse con la nube. Puedes pulsar «Guardar rutina» para reintentarlo.'
          );
        }
      }
    } finally {
      isSubmittingRef.current = false;
      setIsGenerating(false);
    }
  };

  const handleSaveRoutine = async (routine: WorkoutRoutine) => {
    if (!authUser || isGuestMode) return;
    try {
      setCloudError(null);
      await saveWorkoutToCloud(authUser.uid, routine);
    } catch {
      setCloudError('No se pudo guardar la rutina en la nube. Inténtalo de nuevo.');
    }
  };

  const handleDeleteRoutine = async (routineId: string) => {
    if (!authUser || isGuestMode) return;
    try {
      setCloudError(null);
      await deleteWorkoutFromCloud(authUser.uid, routineId);
      if (activeRoutine?.id === routineId) {
        setActiveRoutine(null);
      }
    } catch {
      setCloudError('No se pudo eliminar la rutina de la nube.');
    }
  };

  const handleToggleFavorite = async (
    routineId: string,
    nextFavorite: boolean
  ) => {
    if (!authUser || isGuestMode) return;
    try {
      setCloudError(null);
      const existsInCloud = savedWorkouts.some((w) => w.id === routineId);
      if (!existsInCloud && activeRoutine && activeRoutine.id === routineId) {
        await saveWorkoutToCloud(authUser.uid, {
          ...activeRoutine,
          isFavorite: nextFavorite,
        });
      } else {
        await toggleWorkoutFavoriteCloud(authUser.uid, routineId, nextFavorite);
      }
      if (activeRoutine && activeRoutine.id === routineId) {
        setActiveRoutine({ ...activeRoutine, isFavorite: nextFavorite });
      }
    } catch {
      setCloudError('No se pudo actualizar el estado de favorita en la nube.');
    }
  };

  const handleOpenRoutine = (routine: WorkoutRoutine) => {
    setActiveRoutine(routine);
    setGenerationError(null);
    setFormValidationError(null);
    handleNavigate('crear');
  };

  const handleToggleExercise = async (exerciseIndex: number) => {
    if (!activeRoutine) return;

    const exists = activeRoutine.ejerciciosCompletados.includes(exerciseIndex);
    const nextCompleted = exists
      ? activeRoutine.ejerciciosCompletados.filter((i) => i !== exerciseIndex)
      : [...activeRoutine.ejerciciosCompletados, exerciseIndex];

    const total = activeRoutine.ejercicios.length;
    const isNowComplete = total > 0 && nextCompleted.length === total;
    const nextCompletedDate = isNowComplete
      ? activeRoutine.fechaCompletada ?? new Date().toISOString()
      : undefined;

    const updatedRoutine: WorkoutRoutine = {
      ...activeRoutine,
      ejerciciosCompletados: nextCompleted,
      completada: isNowComplete,
      fechaCompletada: nextCompletedDate,
    };

    setActiveRoutine(updatedRoutine);

    // Without an account, progress stays ephemeral in the current view only
    if (!authUser || isGuestMode) return;

    try {
      setCloudError(null);
      const isSaved = savedWorkouts.some((w) => w.id === updatedRoutine.id);
      if (isSaved) {
        await updateWorkoutProgressCloud(
          authUser.uid,
          updatedRoutine.id,
          nextCompleted,
          isNowComplete,
          nextCompletedDate
        );
      } else {
        await saveWorkoutToCloud(authUser.uid, updatedRoutine);
      }

      if (isNowComplete) {
        await recordActivityToCloud(
          authUser.uid,
          updatedRoutine,
          activityRecords
        );
      } else if (activeRoutine.completada && !isNowComplete) {
        await removeActivityForRoutineCloud(
          authUser.uid,
          updatedRoutine.id,
          activityRecords
        );
      }
    } catch {
      setCloudError('No se pudo guardar el progreso de la sesión en la nube.');
    }
  };

  const handleResetToForm = () => {
    setActiveRoutine(null);
    setGenerationError(null);
    setFormValidationError(null);
  };

  const handleEnableDemoAndGenerate = () => {
    setSettings((prev) => ({ ...prev, demoMode: true }));
    void runGeneration(true);
  };

  const handleClearAllData = async () => {
    if (!authUser || isGuestMode) return;
    await clearCloudWorkoutsAndActivity(
      authUser.uid,
      savedWorkouts,
      activityRecords
    );
    if (activeRoutine) {
      setActiveRoutine(null);
    }
  };

  const handleCreateNote = async (title: string, content: string) => {
    if (!authUser || isGuestMode) return;
    await createNoteInCloud(authUser.uid, title, content);
  };

  const handleUpdateNote = async (
    noteId: string,
    title: string,
    content: string
  ) => {
    if (!authUser || isGuestMode) return;
    await updateNoteInCloud(authUser.uid, noteId, title, content);
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!authUser || isGuestMode) return;
    await deleteNoteFromCloud(authUser.uid, noteId);
  };

  const renderMobilePreviewPane = (fullCentered: boolean) => {
    const iframeSrc = '/?mobilePreview=1';

    return (
      <div
        className={
          fullCentered
            ? 'hidden lg:flex flex-1 min-h-0 items-center justify-center bg-[#05070C] p-6 overflow-auto'
            : 'hidden lg:flex shrink-0 h-full flex-col items-center justify-center bg-[#0B101B] border-l border-white/10 px-5 py-3'
        }
      >
        <div className="mb-2 flex items-center justify-between w-full max-w-[430px] text-[11px] text-slate-400">
          <span className="font-semibold tracking-wide text-[#55B6FF]">
            Vista móvil interactiva
          </span>
          <span className="font-mono tabular-nums">{mobileWidth} px</span>
        </div>

        <div
          style={{ width: `${mobileWidth}px` }}
          className="relative flex-1 min-h-0 max-h-[820px] rounded-[2.25rem] border-[6px] border-slate-800 bg-[#080B12] shadow-2xl overflow-hidden flex flex-col"
        >
          <div
            aria-hidden="true"
            className="h-5 bg-[#080B12] border-b border-white/6 flex items-center justify-center shrink-0"
          >
            <span className="h-1.5 w-14 rounded-full bg-slate-700" />
          </div>
          <iframe
            ref={mobileIframeRef}
            src={iframeSrc}
            onLoad={sendSyncToMobileIframe}
            title="Vista móvil de ABDUSCANUS FORCE"
            className="w-full flex-1 min-h-0 border-0 bg-[#080B12]"
          />
        </div>
      </div>
    );
  };

  let primaryContent: React.ReactNode;

  // Loading state while verifying Firebase session
  if (!authReady) {
    primaryContent = (
      <div className="min-h-[100dvh] bg-[#080B12] text-white flex flex-col items-center justify-center px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#287BFF]/15 text-[#55B6FF] animate-pulse">
          <Dumbbell className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 text-sm font-medium text-slate-300">
          Comprobando sesión...
        </p>
        <OfflineIndicator />
      </div>
    );
  } else if (!authUser && !isGuestMode) {
    // Unauthenticated gate: Login / Register / Reset password / Continue without account
    primaryContent = (
      <>
        <AuthScreen
          externalError={cloudError}
          initialMode={authEntryMode}
          onContinueWithoutAccount={handleEnterGuestMode}
        />
        <OfflineIndicator />
      </>
    );
  } else if (authUser && (!profileLoaded || !userProfile)) {
    // Loading state while fetching user profile from Firestore (authenticated users only)
    primaryContent = (
      <div className="min-h-[100dvh] bg-[#080B12] text-white flex flex-col items-center justify-center px-4 text-center space-y-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#287BFF]/15 text-[#55B6FF]">
          <Dumbbell className="h-6 w-6 animate-pulse" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">
            Cargando tu espacio personal en la nube...
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Sincronizando perfil, rutinas, progreso y notas.
          </p>
        </div>
        {cloudError && (
          <div className="max-w-md rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 text-xs text-red-300 space-y-2">
            <p>{cloudError}</p>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold"
            >
              Volver al acceso
            </button>
          </div>
        )}
        <OfflineIndicator />
      </div>
    );
  } else {
    const isGuest = !authUser && isGuestMode;
    const effectiveProfile = userProfile ?? GUEST_PROFILE;
    const todayWorkout = activeRoutine ?? (isGuest ? null : savedWorkouts[0] ?? null);
    const isActiveRoutineSaved =
      !isGuest && activeRoutine
        ? savedWorkouts.some((w) => w.id === activeRoutine.id)
        : false;

    primaryContent = (
      <div className="min-h-[100dvh] bg-[#f8fafc] dark:bg-[#080B12] text-slate-900 dark:text-white flex flex-col lg:flex-row">
        <Sidebar
          activeSection={activeSection}
          onNavigate={handleNavigate}
          savedCount={savedWorkouts.length}
          notesCount={notes.length}
          demoMode={settings.demoMode}
          userProfile={effectiveProfile}
          isGuest={isGuest}
          onSignOut={() => void handleSignOut()}
          onOpenAuth={handleExitGuestToAuth}
        />

        <div className="flex-1 min-w-0 flex flex-col">
          <Navbar
            activeSection={activeSection}
            onNavigate={handleNavigate}
            isGuest={isGuest}
            onSignOut={() => void handleSignOut()}
            onOpenAuth={handleExitGuestToAuth}
          />

          <main className="flex-1 w-full max-w-6xl mx-auto px-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6 lg:px-8 py-5 sm:py-8 pb-[calc(5.25rem+env(safe-area-inset-bottom))] lg:pb-12">
            {isGuest && (
              <div
                role="status"
                className="mb-6 rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
              >
                <span>
                  Modo sin cuenta activo: puedes explorar y generar rutinas en esta sesión, pero <strong>no se guardará nada</strong> hasta que crees una cuenta.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleExitGuestToAuth('register')}
                    className="px-3 py-1.5 rounded-lg bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors"
                  >
                    Crear cuenta
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExitGuestToAuth('login')}
                    className="px-3 py-1.5 rounded-lg border border-amber-500/35 hover:bg-amber-500/10 text-xs font-semibold transition-colors"
                  >
                    Iniciar sesión
                  </button>
                </div>
              </div>
            )}

            {cloudError && (
              <div
                role="alert"
                className="mb-6 rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start justify-between gap-3 text-sm text-red-600 dark:text-red-300"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{cloudError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCloudError(null)}
                  aria-label="Cerrar aviso"
                  className="p-1 rounded-lg hover:bg-red-500/15"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {activeSection === 'inicio' && (
              <DashboardHome
                userProfile={effectiveProfile}
                todayWorkout={todayWorkout}
                isGuest={isGuest}
                onCreateRoutine={handleStartCreating}
                onOpenRoutine={handleOpenRoutine}
                onOpenProfile={() => handleNavigate('mi-perfil')}
                onOpenAuth={handleExitGuestToAuth}
              />
            )}

            {activeSection === 'crear' && (
              <div className="space-y-6">
                {!activeRoutine && (
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                      Crear rutina
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Personaliza tu entrenamiento de forma segura según tus objetivos y recursos.
                    </p>
                  </div>
                )}

                {isGenerating && <LoadingScreen />}

                {!isGenerating && generationError && (
                  <ErrorMessage
                    title={
                      generationError.type === 'OUT_OF_DOMAIN'
                        ? 'Solicitud fuera del ámbito de entrenamiento'
                        : generationError.type === 'AI_NOT_CONFIGURED'
                          ? 'Servicio de IA no disponible'
                          : 'Error al generar la rutina'
                    }
                    message={generationError.message}
                    onRetry={
                      generationError.type === 'NETWORK' ||
                      generationError.type === 'INVALID_RESPONSE'
                        ? () => void runGeneration()
                        : undefined
                    }
                    onEnableDemo={
                      generationError.type === 'AI_NOT_CONFIGURED' &&
                      !settings.demoMode
                        ? handleEnableDemoAndGenerate
                        : undefined
                    }
                  />
                )}

                {!isGenerating && activeRoutine && (
                  <WorkoutResult
                    routine={activeRoutine}
                    isSaved={isActiveRoutineSaved}
                    isGuest={isGuest}
                    onSave={(r) => void handleSaveRoutine(r)}
                    onToggleFavorite={(id, fav) => void handleToggleFavorite(id, fav)}
                    onToggleExercise={(idx) => void handleToggleExercise(idx)}
                    onCreateNew={handleResetToForm}
                    onOpenAuth={handleExitGuestToAuth}
                  />
                )}

                {!isGenerating && !activeRoutine && (
                  <WorkoutForm
                    value={formInput}
                    onChange={(next) => {
                      setFormInput(next);
                      if (formValidationError) setFormValidationError(null);
                    }}
                    onSubmit={() => void runGeneration()}
                    validationError={formValidationError}
                    isGenerating={isGenerating}
                    demoMode={settings.demoMode}
                    userProfile={isGuest ? undefined : effectiveProfile}
                  />
                )}
              </div>
            )}

            {activeSection === 'mis-entrenamientos' && (
              <SavedWorkoutsView
                workouts={isGuest ? [] : savedWorkouts}
                isGuest={isGuest}
                onOpenRoutine={handleOpenRoutine}
                onDeleteRoutine={(id) => void handleDeleteRoutine(id)}
                onToggleFavorite={(id, fav) => void handleToggleFavorite(id, fav)}
                onCreateRoutine={() => handleStartCreating()}
                onOpenAuth={handleExitGuestToAuth}
              />
            )}

            {activeSection === 'actividad' && (
              <ActivityView
                records={isGuest ? [] : activityRecords}
                savedWorkouts={isGuest ? [] : savedWorkouts}
                userProfile={effectiveProfile}
                isGuest={isGuest}
                onUpdateGoals={handleUpdateGoals}
                onCreateRoutine={() => handleStartCreating()}
                onOpenAuth={handleExitGuestToAuth}
              />
            )}

            {activeSection === 'notas' && (
              <NotesView
                notes={isGuest ? [] : notes}
                isGuest={isGuest}
                onCreateNote={handleCreateNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
                onOpenAuth={handleExitGuestToAuth}
              />
            )}

            {activeSection === 'nutricion' && (
              <NutritionView userProfile={effectiveProfile} />
            )}

            {activeSection === 'mi-perfil' && (
              <ProfileView
                profile={effectiveProfile}
                isGuest={isGuest}
                onSaveProfile={handleSaveProfile}
                onSignOut={handleSignOut}
                onDeleteAccountData={handleDeleteAccountData}
                onOpenAuth={handleExitGuestToAuth}
              />
            )}

            {activeSection === 'ajustes' && (
              <SettingsPanel
                settings={settings}
                onUpdateSettings={setSettings}
                savedCount={isGuest ? 0 : savedWorkouts.length}
                activityCount={isGuest ? 0 : activityRecords.length}
                aiConfigured={aiConfigured}
                accentColor={accentColor}
                accentPendingSync={accentPendingSync}
                isGuest={isGuest}
                viewMode={isMobilePreviewFrame ? undefined : viewMode}
                onChangeViewMode={isMobilePreviewFrame ? undefined : setViewMode}
                onSelectAccentColor={(c) => void handleSelectAccentColor(c)}
                onClearAllData={handleClearAllData}
              />
            )}
          </main>
        </div>
        <OfflineIndicator />
      </div>
    );
  }

  // Inside the mobile preview iframe or on real mobile/tablet viewports (< lg), render directly
  if (isMobilePreviewFrame) {
    return <>{primaryContent}</>;
  }

  if (viewMode === 'desktop') {
    return (
      <div className="min-h-[100dvh] flex flex-col">
        <DualViewBar
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          mobileWidth={mobileWidth}
          onChangeMobileWidth={setMobileWidth}
        />
        <div className="flex-1 min-h-0">{primaryContent}</div>
      </div>
    );
  }

  if (viewMode === 'mobile') {
    return (
      <div className="h-[100dvh] flex flex-col bg-[#05070C] overflow-hidden">
        <DualViewBar
          viewMode={viewMode}
          onChangeViewMode={setViewMode}
          mobileWidth={mobileWidth}
          onChangeMobileWidth={setMobileWidth}
        />
        {/* On small screens (< lg), show normal responsive mobile app automatically */}
        <div className="lg:hidden flex-1 min-h-0 overflow-y-auto">
          {primaryContent}
        </div>
        {renderMobilePreviewPane(true)}
      </div>
    );
  }

  // Dual View: Desktop + Mobile side by side on lg+ screens
  return (
    <div className="h-[100dvh] flex flex-col bg-[#05070C] overflow-hidden">
      <DualViewBar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        mobileWidth={mobileWidth}
        onChangeMobileWidth={setMobileWidth}
      />
      <div className="lg:hidden flex-1 min-h-0 overflow-y-auto">
        {primaryContent}
      </div>
      <div className="hidden lg:flex flex-1 min-h-0 overflow-hidden">
        <div className="flex-1 min-w-0 h-full overflow-y-auto bg-[#f8fafc] dark:bg-[#080B12]">
          {primaryContent}
        </div>
        {renderMobilePreviewPane(false)}
      </div>
    </div>
  );
}
