import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Info,
  Moon,
  Smartphone,
  Sun,
  Trash2,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { AccentColorId, AppSettings } from '../types/workout';
import { ColorCustomizationSection } from './ColorCustomizationSection';
import type { ViewportViewMode } from './DualViewBar';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsPanelProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  savedCount: number;
  activityCount: number;
  aiConfigured: boolean | null;
  accentColor: AccentColorId;
  accentPendingSync: boolean;
  isGuest?: boolean;
  viewMode?: ViewportViewMode;
  onChangeViewMode?: (mode: ViewportViewMode) => void;
  onSelectAccentColor: (color: AccentColorId) => void;
  onClearAllData: () => Promise<void>;
}

export function SettingsPanel({
  settings,
  onUpdateSettings,
  savedCount,
  activityCount,
  aiConfigured,
  accentColor,
  accentPendingSync,
  isGuest = false,
  viewMode,
  onChangeViewMode,
  onSelectAccentColor,
  onClearAllData,
}: SettingsPanelProps) {
  const { isInstalled, isInstallable, isIOS } = usePWAInstall();
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [clearSuccessMessage, setClearSuccessMessage] = useState<string | null>(
    null
  );
  const [clearErrorMessage, setClearErrorMessage] = useState<string | null>(
    null
  );

  const handleConfirmClear = async () => {
    if (isClearing || isGuest) return;
    setIsClearing(true);
    setClearErrorMessage(null);
    try {
      await onClearAllData();
      setConfirmingClear(false);
      setClearSuccessMessage(
        'Se han borrado correctamente todas las rutinas guardadas y el historial de actividad de tu cuenta en la nube.'
      );
    } catch {
      setClearErrorMessage(
        'No se pudieron borrar los datos en este momento. Comprueba tu conexión e inténtalo de nuevo.'
      );
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
          Ajustes
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          {isGuest
            ? 'Estás en modo sin cuenta: puedes probar la interfaz en esta sesión, pero no se guardará ningún ajuste.'
            : 'Configura la apariencia, el modo de demostración y la gestión de tus entrenamientos sincronizados.'}
        </p>
      </div>

      {/* Apariencia: Tema oscuro */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
              {settings.darkMode ? (
                <Moon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Sun className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Tema oscuro
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                Estilo deportivo nocturno de alto contraste optimizado para reducir la fatiga visual.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.darkMode}
            aria-label="Activar o desactivar tema oscuro"
            onClick={() =>
              onUpdateSettings({ ...settings, darkMode: !settings.darkMode })
            }
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
              settings.darkMode ? 'bg-[#287BFF]' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                settings.darkMode ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Personalización de color */}
      <ColorCustomizationSection
        selectedColor={accentColor}
        pendingSync={accentPendingSync}
        isGuest={isGuest}
        onSelectColor={onSelectAccentColor}
      />

      {/* Modo Demostración */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Modo Demostración (MODO DEMO)
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Permite probar el formulario, el cronómetro, el progreso y la sincronización en la nube mediante rutinas de ejemplo predeterminadas sin consultar al modelo Gemini. Todas las rutinas generadas en este modo muestran la etiqueta MODO DEMO.
              </p>
              {aiConfigured === false && (
                <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-300">
                  El servidor no tiene credenciales activas de Gemini en este momento. Se recomienda activar el MODO DEMO para realizar pruebas de interfaz.
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.demoMode}
            aria-label="Activar o desactivar Modo Demo"
            onClick={() =>
              onUpdateSettings({ ...settings, demoMode: !settings.demoMode })
            }
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] ${
              settings.demoMode ? 'bg-[#287BFF]' : 'bg-slate-300 dark:bg-white/20'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                settings.demoMode ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Versión móvil e instalación (PWA) */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
              <Smartphone className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Aplicación móvil (PWA)
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isInstalled
                  ? 'ABDUSCANUS FORCE ya se está ejecutando como aplicación instalada en tu dispositivo.'
                  : isInstallable
                    ? 'Instala ABDUSCANUS FORCE en la pantalla de inicio de tu móvil o equipo para usarla a pantalla completa y con acceso rápido.'
                    : isIOS
                      ? 'En iPhone o iPad puedes añadir la aplicación a tu pantalla de inicio desde Safari para abrirla como una app nativa.'
                      : 'La interfaz se adapta automáticamente a cualquier móvil Android, iPhone o tablet. Desde navegadores compatibles puedes añadirla a tu pantalla de inicio.'}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-auto shrink-0">
            {isInstalled ? (
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/12 border border-emerald-500/35 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>App instalada</span>
              </span>
            ) : (
              <PWAInstallButton variant="full" showFallbackOnMobile />
            )}
          </div>
        </div>

        {viewMode && onChangeViewMode && (
          <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-200 dark:border-white/8">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                Doble vista y vista previa móvil:
              </span>{' '}
              Alterna entre escritorio, móvil o ambos al mismo tiempo.
            </div>
            <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#080B12] border border-slate-200 dark:border-white/10">
              {(
                [
                  { id: 'desktop', label: 'Escritorio' },
                  { id: 'mobile', label: 'Vista móvil' },
                  { id: 'dual', label: 'Doble vista' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={viewMode === item.id}
                  onClick={() => onChangeViewMode(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    viewMode === item.id
                      ? 'bg-[#287BFF] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-white/8'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Información y funcionamiento de la IA */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Sobre ABDUSCANUS FORCE y su IA
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              ABDUSCANUS FORCE es una aplicación educativa y deportiva diseñada bajo metodología Spec-Driven Development (1.º de Bachillerato) para fomentar hábitos de entrenamiento seguros, progresivos y accesibles.
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-white/8 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
              Cómo funciona el entrenador IA
            </h3>
            <p>
              Al pulsar «GENERAR MI RUTINA», la aplicación valida tus parámetros y envía una petición segura al servidor, que consulta al modelo Gemini con un esquema JSON estricto (Structured Outputs) y reglas pedagógicas de seguridad.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
              Límites de seguridad y salud
            </h3>
            <p>
              El sistema bloquea peticiones ajenas al ámbito deportivo, respeta el material y el tiempo seleccionado, evita cargas máximas o dietas restrictivas, y recomienda consultar a un profesional sanitario ante dolor o lesión.
            </p>
          </div>
        </div>
      </section>

      {/* Gestión y borrado de datos en la nube */}
      <section className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Entrenamientos guardados en la nube
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
              {isGuest
                ? 'Has iniciado sesión sin cuenta. No tienes entrenamientos ni datos guardados en la nube.'
                : `Actualmente tienes ${savedCount} rutinas y ${activityCount} sesiones completadas sincronizadas en Firebase Cloud Firestore.`}
            </p>
          </div>

          {!confirmingClear && (
            <button
              type="button"
              disabled={savedCount === 0 && activityCount === 0}
              onClick={() => {
                setClearSuccessMessage(null);
                setClearErrorMessage(null);
                setConfirmingClear(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-500/40 bg-red-500/10 hover:bg-red-500/15 disabled:opacity-40 disabled:cursor-not-allowed text-red-600 dark:text-red-400 text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-red-500"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Borrar entrenamientos guardados</span>
            </button>
          )}
        </div>

        {confirmingClear && (
          <div
            role="alertdialog"
            aria-label="Confirmar borrado de entrenamientos"
            className="rounded-xl bg-red-500/8 border border-red-500/35 p-4 space-y-3"
          >
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="h-5 w-5 text-red-500 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                  ¿Confirmas que deseas borrar todos tus entrenamientos guardados?
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  Esta acción eliminará permanentemente tus rutinas y tu historial de actividad de tu cuenta en la nube (tus notas y perfil se conservarán).
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isClearing}
                onClick={() => void handleConfirmClear()}
                className="px-4 py-2 min-h-[44px] rounded-lg bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-red-500"
              >
                {isClearing ? 'Borrando...' : 'Sí, borrar todo'}
              </button>
              <button
                type="button"
                disabled={isClearing}
                onClick={() => setConfirmingClear(false)}
                className="px-4 py-2 min-h-[44px] rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {clearErrorMessage && (
          <div
            role="alert"
            className="rounded-xl bg-red-500/10 border border-red-500/35 px-4 py-3 text-sm text-red-600 dark:text-red-400"
          >
            {clearErrorMessage}
          </div>
        )}

        {clearSuccessMessage && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300"
          >
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{clearSuccessMessage}</span>
          </div>
        )}
      </section>
    </div>
  );
}
