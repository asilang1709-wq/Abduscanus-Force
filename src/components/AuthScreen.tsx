import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  User,
  UserX,
} from 'lucide-react';
import { auth } from '../firebase';
import { PWAInstallButton } from './PWAInstallButton';
import {
  createUserProfileDoc,
  ensureUserProfileExists,
} from '../services/firestoreSync';
import {
  validateEmailInput,
  validateLoginInput,
  validateRegistrationInput,
  type AuthFieldErrors,
} from '../utils/validation';

type AuthMode = 'login' | 'register' | 'reset';

interface AuthScreenProps {
  externalError?: string | null;
  initialMode?: 'login' | 'register';
  onContinueWithoutAccount: () => void;
}

function mapFirebaseAuthError(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code: string }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo electrónico o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.';
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado. Prueba a iniciar sesión o recuperar tu contraseña.';
    case 'auth/weak-password':
      return 'La contraseña es demasiado débil. Debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/too-many-requests':
      return 'Se han realizado demasiados intentos seguidos. Espera unos minutos antes de volver a intentarlo.';
    case 'auth/network-request-failed':
      return 'No se ha podido conectar con el servicio de autenticación. Comprueba tu conexión a internet.';
    case 'auth/operation-not-allowed':
      return 'El método de correo y contraseña debe activarse en la consola de Firebase Authentication (Sign-in method > Email/Password).';
    case 'auth/user-disabled':
      return 'Esta cuenta se encuentra deshabilitada.';
    default:
      return 'No se pudo completar la operación. Verifica tus datos e inténtalo de nuevo.';
  }
}

export function AuthScreen({
  externalError,
  initialMode = 'register',
  onContinueWithoutAccount,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setFieldErrors({});
    setAuthError(null);
    setResetSuccess(null);
  }, [initialMode]);

  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setAuthError(null);
    setResetSuccess(null);
    setPassword('');
    setConfirmPassword('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setAuthError(null);
    const validation = validateRegistrationInput({
      username,
      email,
      password,
      confirmPassword,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const cleanEmail = email.trim();
      const cleanUsername = username.trim();
      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      await updateProfile(credential.user, { displayName: cleanUsername });
      await createUserProfileDoc(
        credential.user.uid,
        cleanEmail,
        cleanUsername
      );
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setAuthError(null);
    const validation = validateLoginInput({ email, password });
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const cleanEmail = email.trim();
      const credential = await signInWithEmailAndPassword(
        auth,
        cleanEmail,
        password
      );
      await ensureUserProfileExists(
        credential.user.uid,
        credential.user.email ?? cleanEmail,
        credential.user.displayName ?? ''
      );
      setPassword('');
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setAuthError(null);
    setResetSuccess(null);

    const emailErr = validateEmailInput(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSuccess(
        'Si existe una cuenta asociada a ese correo, recibirás un enlace para restablecer tu contraseña en unos instantes.'
      );
    } catch (error) {
      setAuthError(mapFirebaseAuthError(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#080B12] text-white flex flex-col justify-center px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-96 w-[38rem] rounded-full bg-[#287BFF]/14 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-lg mx-auto space-y-6"
      >
        <header className="text-center space-y-2.5">
          <div className="inline-flex items-center justify-center h-11 w-11 rounded-xl bg-[#287BFF]/15 text-[#55B6FF] mb-1">
            <Dumbbell className="h-5.5 w-5.5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white text-balance">
            WELCOME TO ABDUSCANUS FORCE
          </h1>
          <p className="text-sm sm:text-base text-[#55B6FF] font-medium">
            Tu entrenamiento. Tu ritmo. Tu progreso.
          </p>
        </header>

        {externalError && (
          <div
            role="alert"
            className="rounded-xl bg-amber-500/10 border border-amber-500/35 p-4 flex items-start gap-3 text-sm text-amber-200"
          >
            <AlertCircle
              className="h-5 w-5 text-amber-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>{externalError}</span>
          </div>
        )}

        <div className="rounded-2xl bg-[#111827] border border-white/10 p-5 sm:p-8 space-y-6">
          {/* Primary mode selector: Crear cuenta / Iniciar sesión */}
          {mode !== 'reset' ? (
            <div
              role="tablist"
              aria-label="Acceso a cuenta"
              className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#080B12] border border-white/8"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                onClick={() => switchMode('register')}
                className={`py-2.5 px-3 min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#55B6FF] ${
                  mode === 'register'
                    ? 'bg-[#287BFF] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Crear cuenta
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                onClick={() => switchMode('login')}
                className={`py-2.5 px-3 min-h-[44px] rounded-lg text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#55B6FF] ${
                  mode === 'login'
                    ? 'bg-[#287BFF] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                Iniciar sesión
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/8">
              <div className="flex items-center gap-2.5">
                <KeyRound className="h-4.5 w-4.5 text-[#55B6FF]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-white">
                  Recuperar contraseña
                </h2>
              </div>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#55B6FF] hover:underline focus-visible:outline-2 focus-visible:outline-[#55B6FF] rounded"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver</span>
              </button>
            </div>
          )}

          {/* Register Form */}
          {mode === 'register' && (
            <form onSubmit={(e) => void handleRegister(e)} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="auth-reg-username"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Nombre de usuario
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-reg-username"
                    type="text"
                    autoComplete="username"
                    maxLength={20}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (fieldErrors.username) {
                        setFieldErrors({ ...fieldErrors, username: undefined });
                      }
                    }}
                    placeholder="Ej. Alex_24"
                    className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.username
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                </div>
                {fieldErrors.username ? (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.username}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-slate-400">
                    3–20 caracteres (letras, números y guion bajo).
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-reg-email"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-reg-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors({ ...fieldErrors, email: undefined });
                      }
                    }}
                    placeholder="tu@correo.com"
                    className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.email
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-reg-password"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors({ ...fieldErrors, password: undefined });
                      }
                    }}
                    placeholder="Mínimo 6 caracteres"
                    className={`w-full rounded-xl border pl-10 pr-11 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.password
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.password}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-reg-confirm"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Confirmar contraseña
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors({
                          ...fieldErrors,
                          confirmPassword: undefined,
                        });
                      }
                    }}
                    placeholder="Repite tu contraseña"
                    className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.confirmPassword
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-red-400"
                >
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 text-white text-sm font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
              >
                <span>{isSubmitting ? 'CREANDO CUENTA...' : 'CREAR CUENTA'}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Login Form */}
          {mode === 'login' && (
            <form onSubmit={(e) => void handleLogin(e)} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="auth-login-email"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors({ ...fieldErrors, email: undefined });
                      }
                    }}
                    placeholder="tu@correo.com"
                    className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.email
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="auth-login-password"
                    className="block text-sm font-semibold text-white"
                  >
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => switchMode('reset')}
                    className="text-xs font-medium text-[#55B6FF] hover:underline focus-visible:outline-2 focus-visible:outline-[#55B6FF] rounded"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (fieldErrors.password) {
                        setFieldErrors({ ...fieldErrors, password: undefined });
                      }
                    }}
                    placeholder="Tu contraseña"
                    className={`w-full rounded-xl border pl-10 pr-11 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.password
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.password}</p>
                )}
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-red-400"
                >
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 text-white text-sm font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
              >
                <span>{isSubmitting ? 'INICIANDO SESIÓN...' : 'INICIAR SESIÓN'}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </form>
          )}

          {/* Password Reset Form */}
          {mode === 'reset' && (
            <form
              onSubmit={(e) => void handleResetPassword(e)}
              noValidate
              className="space-y-4"
            >
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Introduce el correo electrónico asociado a tu cuenta y te enviaremos un enlace seguro para restablecer tu contraseña.
              </p>

              <div>
                <label
                  htmlFor="auth-reset-email"
                  className="block text-sm font-semibold text-white mb-1.5"
                >
                  Correo electrónico
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-reset-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors({ ...fieldErrors, email: undefined });
                      }
                    }}
                    placeholder="tu@correo.com"
                    className={`w-full rounded-xl border pl-10 pr-3.5 py-2.5 min-h-[44px] text-sm bg-[#080B12] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition-colors ${
                      fieldErrors.email
                        ? 'border-red-500 focus:ring-red-500/35'
                        : 'border-white/12 focus:border-[#287BFF] focus:ring-[#287BFF]/30'
                    }`}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs text-red-400">{fieldErrors.email}</p>
                )}
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-red-400"
                >
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{authError}</span>
                </div>
              )}

              {resetSuccess && (
                <div
                  role="status"
                  className="rounded-xl bg-emerald-500/10 border border-emerald-500/35 px-4 py-3 flex items-start gap-2.5 text-sm text-emerald-300"
                >
                  <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{resetSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] disabled:opacity-50 text-white text-sm font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
              >
                <span>
                  {isSubmitting
                    ? 'ENVIANDO ENLACE...'
                    : 'ENVIAR ENLACE DE RECUPERACIÓN'}
                </span>
              </button>
            </form>
          )}

          {mode !== 'reset' && (
            <div className="pt-4 border-t border-white/8 space-y-3">
              <button
                type="button"
                onClick={onContinueWithoutAccount}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
              >
                <UserX className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Continuar sin cuenta</span>
              </button>
              <p className="text-xs text-slate-400 leading-relaxed text-center">
                Si entras sin crear una cuenta podrás probar las rutinas y herramientas en esta sesión, pero <span className="text-slate-200 font-medium">no podrás guardar nada</span>.
              </p>
            </div>
          )}

          <p className="pt-4 border-t border-white/8 text-xs text-slate-400 leading-relaxed text-center">
            Con cuenta, tus datos de entrenamiento, perfil y notas se guardan de forma privada en la nube mediante Firebase.
          </p>

          <div className="flex justify-center">
            <PWAInstallButton variant="subtle" showFallbackOnMobile />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
