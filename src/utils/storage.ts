import type { AccentColorId, AppSettings } from '../types/workout';
import { isValidAccentColor } from './accentColors';

const SETTINGS_STORAGE_KEY = 'abduscanus_force_settings_v1';
const ACCENT_STORAGE_PREFIX = 'abduscanus_force_accent_v1_';

const DEFAULT_SETTINGS: AppSettings = {
  darkMode: true,
  demoMode: false,
};

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSettings(): AppSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    const parsed = safeParse<Partial<AppSettings>>(raw, DEFAULT_SETTINGS);
    return {
      darkMode:
        typeof parsed.darkMode === 'boolean'
          ? parsed.darkMode
          : DEFAULT_SETTINGS.darkMode,
      demoMode:
        typeof parsed.demoMode === 'boolean'
          ? parsed.demoMode
          : DEFAULT_SETTINGS.demoMode,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage error safely
  }
}

export interface LocalAccentPreference {
  color: AccentColorId;
  pendingSync: boolean;
}

export function loadLocalAccentPreference(
  uid: string
): LocalAccentPreference | null {
  try {
    const raw = window.localStorage.getItem(`${ACCENT_STORAGE_PREFIX}${uid}`);
    const parsed = safeParse<Partial<LocalAccentPreference> | null>(raw, null);
    if (!parsed || !isValidAccentColor(parsed.color)) {
      return null;
    }
    return {
      color: parsed.color,
      pendingSync: Boolean(parsed.pendingSync),
    };
  } catch {
    return null;
  }
}

export function saveLocalAccentPreference(
  uid: string,
  color: AccentColorId,
  pendingSync: boolean
): void {
  try {
    window.localStorage.setItem(
      `${ACCENT_STORAGE_PREFIX}${uid}`,
      JSON.stringify({ color, pendingSync })
    );
  } catch {
    // Ignore storage error safely
  }
}

export function clearLocalAccentPreference(uid: string): void {
  try {
    window.localStorage.removeItem(`${ACCENT_STORAGE_PREFIX}${uid}`);
  } catch {
    // Ignore storage error safely
  }
}
