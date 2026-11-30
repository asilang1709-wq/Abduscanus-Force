import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cloud,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { ProfileFormInput, UserProfile } from '../types/workout';
import {
  MAX_PREFERENCES_LENGTH,
  USER_EXPERIENCE_LEVELS,
  USER_HABITUAL_ACTIVITIES,
  USER_PREFERRED_TRAININGS,
  validateProfileInput,
  type ProfileFieldErrors,
  type ValidatedProfileUpdate,
} from '../utils/validation';

interface ProfileViewProps {
  profile: UserProfile;
  isGuest?: boolean;
  onSaveProfile: (updated: ValidatedProfileUpdate) => Promise<void>;
  onSignOut: () => Promise<void>;
  onDeleteAccountData: () => Promise<void>;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

function profileToFormInput(profile: UserProfile): ProfileFormInput {
  return {
    username: profile.username,
    age: profile.age !== undefined ? String(profile.age) : '',
    experienceLevel: profile.experienceLevel,
    habitualActivity: profile.habitualActivity,
    preferredTrainingType: profile.preferredTrainingType,
    trainingPreferences: profile.trainingPreferences ?? '',
    personalGoal: profile.personalGoal ?? '',
    monthlyTargetSessions: String(profile.monthlyTargetSessions || 12),
  };
}

export function ProfileView({
  profile,
  isGuest = false,
  onSaveProfile,
  onSignOut,
  onDeleteAccountData,
  onOpenAuth,
}: ProfileViewProps) {
  const [form, setForm] = useState<ProfileFormInput>(() =>
    profileToFormInput(profile)
  );
  const [errors, setErrors] = useState<ProfileFieldErrors>({});
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setForm(profileToFormInput(profile));
  }, [profile]);

  const isDirty =
    form.username.trim() !== profile.username ||
    form.age.trim() !== (profile.age !== undefined ? String(profile.age) : '') ||
    form.experienceLevel !== profile.experienceLevel ||
    form.habitualActivity !== profile.habitualActivity ||
    form.preferredTrainingType !== profile.preferredTrainingType ||
    form.trainingPreferences.trim() !== (profile.trainingPreferences ?? '');

  const parsedAge = /^\d+$/.test(form.age.trim()) ? Number(form.age.trim()) : null;
  const isMinor = parsedAge !== null && parsedAge >= 10 && parsedAge < 18;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || isGuest) return;

    setSaveSuccess(false);
    setSaveError(null);

    const validation = validateProfileInput(form);
    if (!validation.valid || !validation.data) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      await onSaveProfile(validation.data);
      setSaveSuccess(true);
    } catch {
      setSaveError(
        'No se pudieron guardar los cambios en la nube. Comprueba tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(profileToFormInput(profile));
    setErrors({});
    setSaveSuccess(false);
    setSaveError(null);
  };

  const handleConfirmDelete = async () => {
    if (isDeleting || isGuest) return;
    setIsDeleting(true);
    try {
      await onDeleteAccountData();
    } catch {
      setSaveError('No se pudieron borrar los datos de la cuenta en este momento.');
      setIsDeleting(false);
      setConfirmingDelete(false);
    }
  };

  if (isGuest) {
    return (
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mi perfil
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Estás navegando sin ninguna cuenta.
          </p>
        </div>

        <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
              <User className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Perfil no disponible sin cuenta
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Sin crear una cuenta no puedes guardar datos personales, nivel deportivo, rutinas, favoritas, progreso ni notas. Crea una cuenta o inicia sesión para guardar todo tu progreso en la nube.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth?.('register')}
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth?.('login')}
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-colors"
            >
              Iniciar sesión
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            Mi perfil
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Tu perfil y tus preferencias de entrenamiento se sincronizan automáticamente en la nube con tu cuenta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-white dark:bg-[#111827] hover:bg-slate-100 dark:hover:bg-white/5 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Cerrar sesión</span>
        </button>
      </div>

      {/* Account info strip */}
      <div className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200">
          <User className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          <span className="font-semibold">{profile.username}</span>
          {profile.age !== undefined && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-slate-500 dark:text-slate-400">
                {profile.age} años
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <Mail className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF]" aria-hidden="true" />
          <span>{profile.email}</span>
        </div>
      </div>

      {/* Editable profile form */}
      <form
        onSubmit={(e) => void handleSave(e)}
        noValidate
        className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-7 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-8">
            <label
              htmlFor="profile-username"
              className="block text-sm font-semibold text-slate-900 dark:text-white mb-1.5"
            >
              Nombre de usuario
            </label>
            <input
              id="profile-username"
              type="text"
              maxLength={20}
              value={form.username}
              onChange={(e) => {
                setForm({ ...form, username: e.target.value });
                setSaveSuccess(false);
                if (errors.username) {
                  setErrors({ ...errors, username: undefined });
                }
              }}
              className={`w-full rounded-xl border px-3.5 py-2.5 min-h-[44px] text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white focus:outline-none focus:ring-2 transition-colors ${
                errors.username
                  ? 'border-red-500 focus:ring-red-500/35'
                  : 'border-slate-200 dark:border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
              }`}
            />
            {errors.username && (
              <p className="mt-1.5 text-xs text-red-500">{errors.username}</p>
            )}
          </div>

          <div className="sm:col-span-4">
            <label
              htmlFor="profile-age"
              className="block text-sm font-semibold text-slate-900 dark:text-white mb-1.5"
            >
              Edad <span className="font-normal text-slate-500">(opcional)</span>
            </label>
            <input
              id="profile-age"
              type="text"
              inputMode="numeric"
              value={form.age}
              onChange={(e) => {
                setForm({ ...form, age: e.target.value });
                setSaveSuccess(false);
                if (errors.age) setErrors({ ...errors, age: undefined });
              }}
              placeholder="Sin especificar"
              className={`w-full rounded-xl border px-3.5 py-2.5 min-h-[44px] text-sm font-mono tabular-nums bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                errors.age
                  ? 'border-red-500 focus:ring-red-500/35'
                  : 'border-slate-200 dark:border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
              }`}
            />
            {errors.age && (
              <p className="mt-1.5 text-xs text-red-500">{errors.age}</p>
            )}
          </div>
        </div>

        {isMinor && (
          <div className="rounded-xl bg-[#287BFF]/10 border border-[#287BFF]/30 px-4 py-2.5 flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200">
            <ShieldCheck
              className="h-4 w-4 text-[#287BFF] dark:text-[#55B6FF] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Perfil joven detectado: adaptamos las recomendaciones priorizando la técnica segura, el aprendizaje progresivo y la recuperación.
            </span>
          </div>
        )}

        {/* Nivel deportivo */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Nivel de experiencia deportiva
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {USER_EXPERIENCE_LEVELS.map((level) => {
              const active = form.experienceLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setForm({ ...form, experienceLevel: level });
                    setSaveSuccess(false);
                  }}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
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

        {/* Actividad habitual */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Actividad física habitual
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {USER_HABITUAL_ACTIVITIES.map((act) => {
              const active = form.habitualActivity === act;
              return (
                <button
                  key={act}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setForm({ ...form, habitualActivity: act });
                    setSaveSuccess(false);
                  }}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                    active
                      ? 'bg-[#287BFF] border-[#287BFF] text-white'
                      : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                  }`}
                >
                  {act}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Entrenamiento preferido */}
        <fieldset>
          <legend className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
            Tipo de entrenamiento preferido
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {USER_PREFERRED_TRAININGS.map((pref) => {
              const active = form.preferredTrainingType === pref;
              return (
                <button
                  key={pref}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setForm({ ...form, preferredTrainingType: pref });
                    setSaveSuccess(false);
                  }}
                  className={`px-3.5 py-2.5 min-h-[44px] rounded-xl border text-xs sm:text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
                    active
                      ? 'bg-[#287BFF] border-[#287BFF] text-white'
                      : 'bg-slate-50 dark:bg-white/4 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#287BFF]/50'
                  }`}
                >
                  {pref}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Preferencias generales de entrenamiento */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="profile-training-prefs"
              className="text-sm font-semibold text-slate-900 dark:text-white"
            >
              Preferencias de entrenamiento{' '}
              <span className="font-normal text-slate-500">(opcional)</span>
            </label>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {form.trainingPreferences.length} / {MAX_PREFERENCES_LENGTH}
            </span>
          </div>
          <textarea
            id="profile-training-prefs"
            rows={2}
            maxLength={MAX_PREFERENCES_LENGTH}
            value={form.trainingPreferences}
            onChange={(e) => {
              setForm({ ...form, trainingPreferences: e.target.value });
              setSaveSuccess(false);
              if (errors.trainingPreferences) {
                setErrors({ ...errors, trainingPreferences: undefined });
              }
            }}
            placeholder="Ej. Prefiero evitar saltos de alto impacto o centrarme en técnica postural."
            className="w-full rounded-xl border border-slate-200 dark:border-white/12 px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-[#080B12] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#287BFF] focus:ring-2 focus:ring-[#287BFF]/30"
          />
          {errors.trainingPreferences && (
            <p className="mt-1.5 text-xs text-red-500">
              {errors.trainingPreferences}
            </p>
          )}
        </div>

        {(errors.general || saveError) && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-red-600 dark:text-red-400"
          >
            <AlertCircle
              className="h-4.5 w-4.5 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{saveError ?? errors.general}</span>
          </div>
        )}

        {saveSuccess && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 px-4 py-3 flex items-center gap-2.5 text-sm text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>
              Cambios guardados en la nube. Tus próximas rutinas utilizarán tu perfil actualizado.
            </span>
          </div>
        )}

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!isDirty || isSaving}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
          >
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isSaving ? 'Guardando...' : 'Guardar cambios'}</span>
          </button>

          <button
            type="button"
            disabled={!isDirty || isSaving}
            onClick={handleCancel}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/12 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-45 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#287BFF]"
          >
            <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Cancelar cambios</span>
          </button>
        </div>
      </form>

      {/* Cloud privacy & Delete data */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
              <Cloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Privacidad y sincronización en la nube
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Tus datos están vinculados exclusivamente a tu cuenta autenticada mediante Firebase Cloud Firestore. Ningún otro usuario puede leer ni modificar tu perfil, rutinas, historial o notas.
              </p>
            </div>
          </div>

          {!confirmingDelete && (
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-500"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>BORRAR DATOS DE CUENTA</span>
            </button>
          )}
        </div>

        {confirmingDelete && (
          <div
            role="alertdialog"
            aria-label="Confirmar borrado de datos de cuenta"
            className="rounded-xl bg-red-500/8 border border-red-500/35 p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="h-5 w-5 text-red-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                  ¿Confirmas que quieres eliminar tus datos guardados en la nube?
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Se borrarán tu perfil, rutinas, historial de progreso y notas almacenadas en Firestore y se cerrará tu sesión actual.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 min-h-[44px] rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
              >
                {isDeleting ? 'Borrando...' : 'Sí, borrar mis datos'}
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setConfirmingDelete(false)}
                className="px-4 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
