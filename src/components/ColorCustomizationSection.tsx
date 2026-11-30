import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Check,
  Cloud,
  CloudOff,
  Dumbbell,
  Palette,
  Sparkles,
} from 'lucide-react';
import type { AccentColorId } from '../types/workout';
import {
  ACCENT_COLOR_THEMES,
  getAccentTheme,
} from '../utils/accentColors';

interface ColorCustomizationSectionProps {
  selectedColor: AccentColorId;
  pendingSync: boolean;
  isGuest?: boolean;
  onSelectColor: (color: AccentColorId) => void;
}

export function ColorCustomizationSection({
  selectedColor,
  pendingSync,
  isGuest = false,
  onSelectColor,
}: ColorCustomizationSectionProps) {
  const [hoveredColor, setHoveredColor] = useState<AccentColorId | null>(null);
  const [justApplied, setJustApplied] = useState(false);

  const previewColorId = hoveredColor ?? selectedColor;
  const previewTheme = getAccentTheme(previewColorId);
  const isPreviewingDifferent =
    hoveredColor !== null && hoveredColor !== selectedColor;

  const handleSelect = (id: AccentColorId) => {
    setJustApplied(true);
    onSelectColor(id);
  };

  return (
    <section
      aria-label="Personalización de color"
      className="rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/8 p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]">
            <Palette className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Personalización de color
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Elige el tono eléctrico principal para botones, bordes iluminados, iconos destacados, barras de progreso y elementos interactivos.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {isGuest ? (
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-300 font-medium">
              <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Sin cuenta · No se guarda</span>
            </span>
          ) : pendingSync ? (
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-300 font-medium">
              <CloudOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Pendiente de sincronizar</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Cloud
                className="h-3.5 w-3.5 text-[#287BFF] dark:text-[#55B6FF] shrink-0"
                aria-hidden="true"
              />
              <span>Sincronizado con tu perfil</span>
            </span>
          )}
        </div>
      </div>

      {/* 6 electric color swatch cards */}
      <div
        role="radiogroup"
        aria-label="Seleccionar color principal de la interfaz"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3"
      >
        {ACCENT_COLOR_THEMES.map((theme) => {
          const isSelected = selectedColor === theme.id;
          return (
            <motion.button
              key={theme.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => handleSelect(theme.id)}
              onMouseEnter={() => setHoveredColor(theme.id)}
              onMouseLeave={() => setHoveredColor(null)}
              onFocus={() => setHoveredColor(theme.id)}
              onBlur={() => setHoveredColor(null)}
              whileTap={{ scale: 0.97 }}
              className={`group relative flex flex-col items-center justify-center gap-2.5 rounded-xl border p-3.5 min-h-[104px] text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isSelected
                  ? 'bg-slate-50 dark:bg-white/[0.06] text-slate-900 dark:text-white'
                  : 'bg-slate-50/70 dark:bg-[#080B12]/70 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              }`}
              style={
                isSelected
                  ? {
                      borderColor: theme.primary,
                      boxShadow: `0 0 0 1px ${theme.primary}, 0 8px 24px -10px ${theme.primary}80`,
                    }
                  : undefined
              }
            >
              <motion.span
                animate={{ scale: isSelected ? 1.08 : 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/25 transition-shadow duration-200"
                style={{
                  backgroundColor: theme.primary,
                  boxShadow: isSelected
                    ? `0 0 18px ${theme.primary}cc`
                    : `0 0 10px ${theme.primary}55`,
                }}
              >
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Check
                      className="h-4.5 w-4.5 text-white stroke-[2.75]"
                      aria-hidden="true"
                    />
                  </motion.span>
                )}
              </motion.span>

              <div className="min-w-0 w-full">
                <span className="block text-xs font-semibold leading-tight truncate">
                  {theme.name}
                </span>
                {theme.badge && (
                  <span className="mt-0.5 block text-[10px] text-slate-500 dark:text-slate-400">
                    {theme.badge}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Live theme preview before selecting */}
      <div
        aria-label="Previsualización del tema"
        className="rounded-xl bg-[#080B12] border p-4 sm:p-5 transition-colors duration-200"
        style={{
          borderColor: `${previewTheme.primary}55`,
          boxShadow: `inset 0 1px 0 0 ${previewTheme.primary}26`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/8">
          <div className="flex items-center gap-2 text-xs">
            <Sparkles
              className="h-3.5 w-3.5 transition-colors duration-200"
              style={{ color: previewTheme.light }}
              aria-hidden="true"
            />
            <span className="font-semibold text-white">
              {isPreviewingDifferent
                ? `Vista previa: ${previewTheme.name}`
                : `Tema activo: ${previewTheme.name}`}
            </span>
          </div>
          <span className="text-[11px] text-slate-400">
            {isPreviewingDifferent
              ? 'Haz clic para aplicar este color'
              : 'Pasa el cursor o enfoca un color para previsualizarlo'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Mini preview card showing glowing icon, active selector, progress & chart */}
          <div
            className="md:col-span-7 rounded-xl bg-[#111827] border p-3.5 space-y-3 transition-colors duration-200"
            style={{ borderColor: `${previewTheme.primary}40` }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200"
                  style={{
                    backgroundColor: `${previewTheme.primary}22`,
                    color: previewTheme.light,
                  }}
                >
                  <Dumbbell className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">
                    Sesión personalizada
                  </p>
                  <p
                    className="text-[11px] font-medium truncate transition-colors duration-200"
                    style={{ color: previewTheme.light }}
                  >
                    Fuerza · 30 min · Progreso activo
                  </p>
                </div>
              </div>

              <span
                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-white shrink-0 transition-colors duration-200"
                style={{ backgroundColor: previewTheme.primary }}
              >
                Activo
              </span>
            </div>

            {/* Mini progress bar */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] tabular-nums">
                <span className="text-slate-300">Progreso semanal</span>
                <span
                  className="font-mono font-semibold transition-colors duration-200"
                  style={{ color: previewTheme.light }}
                >
                  75%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full w-3/4 transition-colors duration-200"
                  style={{ backgroundColor: previewTheme.primary }}
                />
              </div>
            </div>
          </div>

          {/* Mini chart & primary CTA preview */}
          <div className="md:col-span-5 flex flex-col justify-between gap-3">
            <div className="rounded-xl bg-[#111827] border border-white/8 p-3 flex items-end justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
                  <Activity
                    className="h-3.5 w-3.5 transition-colors duration-200"
                    style={{ color: previewTheme.light }}
                    aria-hidden="true"
                  />
                  <span>Actividad</span>
                </div>
                <p className="font-mono text-sm font-bold text-white tabular-nums">
                  4 sesiones
                </p>
              </div>
              <div
                aria-hidden="true"
                className="flex items-end gap-1.5 h-9"
              >
                <span
                  className="w-2 rounded-t h-4 transition-colors duration-200"
                  style={{ backgroundColor: `${previewTheme.primary}66` }}
                />
                <span
                  className="w-2 rounded-t h-7 transition-colors duration-200"
                  style={{ backgroundColor: `${previewTheme.primary}aa` }}
                />
                <span
                  className="w-2 rounded-t h-9 transition-colors duration-200"
                  style={{ backgroundColor: previewTheme.primary }}
                />
                <span
                  className="w-2 rounded-t h-6 transition-colors duration-200"
                  style={{ backgroundColor: previewTheme.light }}
                />
              </div>
            </div>

            <div
              aria-hidden="true"
              className="w-full py-2 px-3 rounded-xl text-center text-xs font-semibold text-white transition-colors duration-200"
              style={{
                backgroundColor: previewTheme.primary,
                boxShadow: `0 6px 18px -6px ${previewTheme.primary}aa`,
              }}
            >
              GENERAR ENTRENAMIENTO
            </div>
          </div>
        </div>
      </div>

      {!isGuest && pendingSync && (
        <div
          role="status"
          className="rounded-xl bg-amber-500/10 border border-amber-500/35 px-4 py-3 text-xs sm:text-sm text-amber-800 dark:text-amber-200"
        >
          Sin conexión con la nube: tu color se ha conservado temporalmente en este dispositivo y se sincronizará automáticamente al recuperar la conexión.
        </div>
      )}

      {isGuest && justApplied && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-amber-700 dark:text-amber-300"
        >
          Color aplicado solo para esta sesión. Crea una cuenta para guardar tus preferencias.
        </p>
      )}

      {!isGuest && !pendingSync && justApplied && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-medium text-emerald-600 dark:text-emerald-400"
        >
          Color aplicado y guardado en tu cuenta de Firebase Firestore.
        </p>
      )}
    </section>
  );
}
