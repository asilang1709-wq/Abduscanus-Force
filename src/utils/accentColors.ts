import type { AccentColorId } from '../types/workout';

export interface AccentColorTheme {
  id: AccentColorId;
  name: string;
  badge?: string;
  primary: string;
  hover: string;
  light: string;
}

export const DEFAULT_ACCENT_COLOR: AccentColorId = 'azul';

export const ACCENT_COLOR_THEMES: AccentColorTheme[] = [
  {
    id: 'azul',
    name: 'Azul eléctrico',
    badge: 'Predeterminado',
    primary: '#287BFF',
    hover: '#1e6ae6',
    light: '#55B6FF',
  },
  {
    id: 'verde',
    name: 'Verde eléctrico',
    primary: '#00B35A',
    hover: '#00994D',
    light: '#34F58C',
  },
  {
    id: 'morado',
    name: 'Morado eléctrico',
    primary: '#8B3DFF',
    hover: '#7524EB',
    light: '#B580FF',
  },
  {
    id: 'rojo',
    name: 'Rojo eléctrico',
    primary: '#FF2E4C',
    hover: '#E01B38',
    light: '#FF6B81',
  },
  {
    id: 'naranja',
    name: 'Naranja eléctrico',
    primary: '#FF6B00',
    hover: '#E05A00',
    light: '#FF9633',
  },
  {
    id: 'cian',
    name: 'Cian eléctrico',
    primary: '#00AEE6',
    hover: '#0093C4',
    light: '#33D6FF',
  },
];

const VALID_ACCENT_IDS = new Set<AccentColorId>(
  ACCENT_COLOR_THEMES.map((t) => t.id)
);

export function isValidAccentColor(value: unknown): value is AccentColorId {
  return (
    typeof value === 'string' && VALID_ACCENT_IDS.has(value as AccentColorId)
  );
}

export function getAccentTheme(id?: AccentColorId | null): AccentColorTheme {
  if (id && isValidAccentColor(id)) {
    return (
      ACCENT_COLOR_THEMES.find((t) => t.id === id) ?? ACCENT_COLOR_THEMES[0]
    );
  }
  return ACCENT_COLOR_THEMES[0];
}

export function applyAccentColorToDocument(colorId: AccentColorId): void {
  const safeId = isValidAccentColor(colorId)
    ? colorId
    : DEFAULT_ACCENT_COLOR;
  document.documentElement.dataset.accent = safeId;
}
