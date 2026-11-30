import { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full' | 'subtle';
  showFallbackOnMobile?: boolean;
  onActionTaken?: () => void;
}

export function PWAInstallButton({
  variant = 'full',
  showFallbackOnMobile = false,
  onActionTaken,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isMobileBrowser, install } =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleDirectInstall = async () => {
    await install();
    onActionTaken?.();
  };

  const canDirectInstall = isInstallable;
  const shouldShowGuideTrigger = !canDirectInstall && (isIOS || (showFallbackOnMobile && isMobileBrowser));

  if (!canDirectInstall && !shouldShowGuideTrigger) {
    return null;
  }

  const buttonClasses =
    variant === 'compact'
      ? 'inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg border border-[#287BFF]/40 bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF] hover:bg-[#287BFF]/20 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#287BFF]'
      : variant === 'subtle'
        ? 'inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-slate-200 hover:text-white text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#55B6FF]'
        : 'w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]';

  return (
    <>
      {canDirectInstall ? (
        <button
          type="button"
          onClick={() => void handleDirectInstall()}
          className={buttonClasses}
        >
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{variant === 'compact' ? 'Instalar' : 'Instalar app'}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={buttonClasses}
        >
          <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            {variant === 'compact'
              ? 'Instalar'
              : isIOS
                ? 'Instalar en iPhone / iPad'
                : 'Añadir a pantalla de inicio'}
          </span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/12 p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF]">
                  <Smartphone className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="pwa-guide-title"
                    className="font-display text-base font-bold text-slate-900 dark:text-white"
                  >
                    {isIOS ? 'Instalar en iPhone o iPad' : 'Instalar en tu móvil'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Acceso directo y pantalla completa
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Cerrar instrucciones de instalación"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF] font-mono text-xs font-bold">
                    1
                  </span>
                  <span>
                    Pulsa el botón{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      Compartir <Share className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>{' '}
                    en la barra de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF] font-mono text-xs font-bold">
                    2
                  </span>
                  <span>
                    Desliza hacia abajo y selecciona{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      Añadir a pantalla de inicio{' '}
                      <PlusSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF] font-mono text-xs font-bold">
                    3
                  </span>
                  <span>Pulsa «Añadir» arriba a la derecha para abrirla como app.</span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF] font-mono text-xs font-bold">
                    1
                  </span>
                  <span>
                    Abre el menú del navegador (los tres puntos{' '}
                    <strong className="text-slate-900 dark:text-white">⋮</strong> en Chrome o Samsung Internet).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#287BFF]/15 text-[#287BFF] dark:text-[#55B6FF] font-mono text-xs font-bold">
                    2
                  </span>
                  <span>
                    Pulsa{' '}
                    <strong className="text-slate-900 dark:text-white">
                      Instalar aplicación
                    </strong>{' '}
                    o{' '}
                    <strong className="text-slate-900 dark:text-white">
                      Añadir a pantalla de inicio
                    </strong>
                    .
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => {
                setShowGuide(false);
                onActionTaken?.();
              }}
              className="w-full py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
