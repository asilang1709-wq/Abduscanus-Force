import { useState } from 'react';
import { Check, Columns2, Copy, Monitor, Smartphone } from 'lucide-react';

export type ViewportViewMode = 'desktop' | 'mobile' | 'dual';
export type MobilePreviewWidth = 360 | 390 | 430;

interface DualViewBarProps {
  viewMode: ViewportViewMode;
  onChangeViewMode: (mode: ViewportViewMode) => void;
  mobileWidth: MobilePreviewWidth;
  onChangeMobileWidth: (width: MobilePreviewWidth) => void;
}

const VIEW_MODE_OPTIONS: Array<{
  id: ViewportViewMode;
  label: string;
  icon: typeof Monitor;
}> = [
  { id: 'desktop', label: 'Escritorio', icon: Monitor },
  { id: 'mobile', label: 'Móvil', icon: Smartphone },
  { id: 'dual', label: 'Doble vista', icon: Columns2 },
];

const MOBILE_WIDTH_OPTIONS: Array<{
  width: MobilePreviewWidth;
  label: string;
}> = [
  { width: 360, label: '360px' },
  { width: 390, label: '390px' },
  { width: 430, label: '430px' },
];

export function DualViewBar({
  viewMode,
  onChangeViewMode,
  mobileWidth,
  onChangeMobileWidth,
}: DualViewBarProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyMobileUrl = async () => {
    try {
      const cleanUrl = `${window.location.origin}/`;
      await navigator.clipboard.writeText(cleanUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <div
      role="region"
      aria-label="Selector de vista escritorio y móvil"
      className="hidden lg:flex items-center justify-between gap-4 h-11 px-4 bg-[#0B101B] text-white border-b border-white/10 shrink-0 select-none"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-slate-400 whitespace-nowrap">
          Modo de pantalla
        </span>

        <div
          role="group"
          aria-label="Cambiar entre vista escritorio, móvil o doble vista"
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#080B12] border border-white/10"
        >
          {VIEW_MODE_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = viewMode === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeViewMode(option.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#55B6FF] ${
                  active
                    ? 'bg-[#287BFF] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/6'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {viewMode !== 'desktop' && (
          <div
            role="group"
            aria-label="Ancho de pantalla móvil"
            className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#080B12] border border-white/10"
          >
            {MOBILE_WIDTH_OPTIONS.map((opt) => {
              const active = mobileWidth === opt.width;
              return (
                <button
                  key={opt.width}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeMobileWidth(opt.width)}
                  className={`px-2 py-1 rounded-md font-mono text-[11px] font-medium tabular-nums transition-colors ${
                    active
                      ? 'bg-[#287BFF]/20 text-[#55B6FF]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() => void handleCopyMobileUrl()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#55B6FF]"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span className="text-emerald-300">Enlace copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copiar enlace móvil</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
