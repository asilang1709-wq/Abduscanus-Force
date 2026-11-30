import { useState } from 'react';
import {
  Activity,
  Apple,
  FileText,
  FolderHeart,
  Home,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  User,
  X,
} from 'lucide-react';
import type { AppSection } from '../types/workout';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  isGuest?: boolean;
  onSignOut: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

const PRIMARY_MOBILE_TABS: Array<{
  id: AppSection;
  shortLabel: string;
  fullLabel: string;
  icon: typeof Home;
}> = [
  { id: 'inicio', shortLabel: 'Inicio', fullLabel: 'Inicio', icon: Home },
  {
    id: 'crear',
    shortLabel: 'Crear',
    fullLabel: 'Crear rutina',
    icon: PlusCircle,
  },
  {
    id: 'mis-entrenamientos',
    shortLabel: 'Rutinas',
    fullLabel: 'Mis entrenamientos',
    icon: FolderHeart,
  },
  {
    id: 'actividad',
    shortLabel: 'Progreso',
    fullLabel: 'Actividad y progreso',
    icon: Activity,
  },
  {
    id: 'notas',
    shortLabel: 'Notas',
    fullLabel: 'Bloc de notas',
    icon: FileText,
  },
];

const ALL_MOBILE_ITEMS: Array<{
  id: AppSection;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'crear', label: 'Crear rutina', icon: PlusCircle },
  { id: 'mis-entrenamientos', label: 'Mis entrenamientos', icon: FolderHeart },
  { id: 'actividad', label: 'Actividad y progreso', icon: Activity },
  { id: 'notas', label: 'Bloc de notas', icon: FileText },
  { id: 'nutricion', label: 'Nutrición', icon: Apple },
  { id: 'mi-perfil', label: 'Mi perfil', icon: User },
  { id: 'ajustes', label: 'Ajustes', icon: Settings },
];

export function Navbar({
  activeSection,
  onNavigate,
  isGuest = false,
  onSignOut,
  onOpenAuth,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelect = (section: AppSection) => {
    setMenuOpen(false);
    onNavigate(section);
  };

  return (
    <>
      {/* Compact mobile top bar respecting notch / status bar safe area */}
      <header className="lg:hidden sticky top-0 z-30 pt-[env(safe-area-inset-top)] bg-white/95 dark:bg-[#080B12]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/8">
        <div className="h-12 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleSelect('inicio')}
            className="font-display text-[13px] sm:text-sm font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap min-w-0 truncate focus-visible:outline-2 focus-visible:outline-[#287BFF] rounded"
          >
            ABDUSCANUS{' '}
            <span className="text-[#287BFF] dark:text-[#55B6FF]">FORCE</span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton variant="compact" />

            <button
              type="button"
              onClick={() => handleSelect('crear')}
              className="px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
            >
              Crear
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú completo'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              {menuOpen ? (
                <X className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Menu className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Backdrop + Mobile slide-down drawer for all sections (scrollable for landscape phones) */}
      {menuOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="lg:hidden fixed inset-0 top-[calc(3rem+env(safe-area-inset-top))] z-30 bg-black/50 backdrop-blur-[1px]"
          />
          <div className="lg:hidden fixed inset-x-0 top-[calc(3rem+env(safe-area-inset-top))] z-35 max-h-[calc(100dvh-3.5rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] overflow-y-auto bg-white dark:bg-[#0B101B] border-b border-slate-200 dark:border-white/10 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] py-4 shadow-2xl space-y-3">
            <nav
              aria-label="Menú móvil completo"
              className="grid grid-cols-1 min-[340px]:grid-cols-2 gap-2"
            >
              {ALL_MOBILE_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-xl text-xs font-medium text-left transition-colors ${
                      isActive
                        ? 'bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]'
                        : 'bg-slate-50 dark:bg-white/4 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/8'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <PWAInstallButton
              variant="full"
              showFallbackOnMobile
              onActionTaken={() => setMenuOpen(false)}
            />

            {isGuest ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAuth?.('register');
                  }}
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors"
                >
                  Crear cuenta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenAuth?.('login');
                  }}
                  className="inline-flex items-center justify-center px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  Iniciar sesión
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onSignOut();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Cerrar sesión</span>
              </button>
            )}
          </div>
        </>
      )}

      {/* Fixed bottom tab navigation for mobile & tablet respecting iOS/Android home indicator */}
      <nav
        aria-label="Navegación móvil"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom)] pl-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))] bg-white/95 dark:bg-[#0B101B]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/8"
      >
        <div className="grid grid-cols-5 h-15 max-w-xl mx-auto">
          {PRIMARY_MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelect(tab.id)}
                aria-label={tab.fullLabel}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center min-h-[44px] min-w-0 px-0.5 gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#287BFF] rounded-lg ${
                  isActive
                    ? 'text-[#287BFF] dark:text-[#55B6FF]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-[10px] min-[360px]:text-[11px] font-medium leading-none whitespace-nowrap truncate max-w-full">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
