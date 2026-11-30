import {
  Activity,
  Apple,
  Dumbbell,
  FileText,
  FolderHeart,
  Home,
  LogOut,
  PlusCircle,
  Settings,
  User,
} from 'lucide-react';
import type { AppSection, UserProfile } from '../types/workout';
import { PWAInstallButton } from './PWAInstallButton';

interface SidebarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  savedCount: number;
  notesCount: number;
  demoMode: boolean;
  userProfile: UserProfile;
  isGuest?: boolean;
  onSignOut: () => void;
  onOpenAuth?: (mode: 'register' | 'login') => void;
}

const NAV_ITEMS: Array<{
  id: AppSection;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'crear', label: 'Crear rutina', icon: PlusCircle },
  { id: 'mis-entrenamientos', label: 'Mis entrenamientos', icon: FolderHeart },
  { id: 'actividad', label: 'Actividad', icon: Activity },
  { id: 'notas', label: 'Bloc de notas', icon: FileText },
  { id: 'nutricion', label: 'Nutrición', icon: Apple },
  { id: 'mi-perfil', label: 'Mi perfil', icon: User },
  { id: 'ajustes', label: 'Ajustes', icon: Settings },
];

export function Sidebar({
  activeSection,
  onNavigate,
  savedCount,
  notesCount,
  demoMode,
  userProfile,
  isGuest = false,
  onSignOut,
  onOpenAuth,
}: SidebarProps) {
  return (
    <aside
      aria-label="Navegación principal"
      className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-[calc(100dvh-2.75rem)] bg-white dark:bg-[#0B101B] border-r border-slate-200 dark:border-white/8 select-none"
    >
      <div className="px-6 pt-7 pb-6 border-b border-slate-200 dark:border-white/8">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="text-left group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#287BFF] rounded-lg"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#287BFF]/12 text-[#287BFF]">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              ABDUSCANUS
              <span className="block text-[#287BFF] dark:text-[#55B6FF]">
                FORCE
              </span>
            </span>
          </div>
          <p className="mt-2.5 text-[11px] font-medium tracking-[0.14em] text-slate-500 dark:text-slate-400">
            TRAIN SMART. MOVE STRONG.
          </p>
        </button>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#287BFF] whitespace-nowrap ${
                isActive
                  ? 'bg-[#287BFF]/12 text-[#287BFF] dark:text-[#55B6FF]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {!isGuest && item.id === 'mis-entrenamientos' && savedCount > 0 && (
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {savedCount}
                </span>
              )}
              {!isGuest && item.id === 'notas' && notesCount > 0 && (
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {notesCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-white/8 space-y-2.5">
        {isGuest ? (
          <>
            <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                Modo sin cuenta
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                No se guardará ningún dato.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth?.('register')}
              className="w-full inline-flex items-center justify-center px-3 py-2 min-h-[40px] rounded-lg bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors"
            >
              Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth?.('login')}
              className="w-full inline-flex items-center justify-center px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Iniciar sesión
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => onNavigate('mi-perfil')}
              className="w-full text-left px-3 py-2 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            >
              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {userProfile.username}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {userProfile.email}
              </p>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 min-h-[40px] rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Cerrar sesión</span>
            </button>
          </>
        )}

        {demoMode && (
          <button
            type="button"
            onClick={() => onNavigate('ajustes')}
            className="w-full text-left px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-500/15 transition-colors"
          >
            MODO DEMO activo · Ajustes
          </button>
        )}

        <PWAInstallButton variant="full" />
      </div>
    </aside>
  );
}
