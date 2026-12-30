import type { StreamingPlatform } from '../shared/types';

const ACTIVE_PLATFORM_KEY = 'dexterx_cenima_platform_v2';
const PLATFORM_EVENT = 'dexterx-cenima-platform-update';
const LAUNCHER_OPEN_EVENT = 'dexterx-cenima-launcher-open';

export interface PlatformThemeMeta {
  id: StreamingPlatform;
  name: string;
  shortName: string;
  tagline: string;
  accent: string;
  accentHover: string;
  accentHexNoHash: string;
  bg: string;
  surface: string;
  card: string;
  elevated: string;
  hasProfileGate: boolean;
}

const EDITORIAL_CINEMA_THEME: PlatformThemeMeta = {
  id: 'allmovies',
  name: 'Dexterx Cenima',
  shortName: 'Cenima',
  tagline: 'Hindi, Nepali & English Cinema · Classics to 2026 Premieres',
  accent: '#F5A623',
  accentHover: '#FFB84D',
  accentHexNoHash: 'f5a623',
  bg: '#0B0A0E',
  surface: '#141218',
  card: '#1D1A22',
  elevated: '#26222C',
  hasProfileGate: false,
};

export const PLATFORM_THEMES: Record<StreamingPlatform, PlatformThemeMeta> = {
  netflix: EDITORIAL_CINEMA_THEME,
  prime: EDITORIAL_CINEMA_THEME,
  crunchyroll: EDITORIAL_CINEMA_THEME,
  sports: EDITORIAL_CINEMA_THEME,
  worldchannels: EDITORIAL_CINEMA_THEME,
  allmovies: EDITORIAL_CINEMA_THEME,
};

export function normalizePlatform(_val?: string | null): StreamingPlatform {
  return 'allmovies';
}

export function applyPlatformThemeCssVars(_platform: StreamingPlatform = 'allmovies'): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.platform = 'allmovies';
  root.style.setProperty('--dx-bg', EDITORIAL_CINEMA_THEME.bg);
  root.style.setProperty('--dx-surface', EDITORIAL_CINEMA_THEME.surface);
  root.style.setProperty('--dx-surface-card', EDITORIAL_CINEMA_THEME.card);
  root.style.setProperty('--dx-surface-elevated', EDITORIAL_CINEMA_THEME.elevated);
  root.style.setProperty('--dx-accent', EDITORIAL_CINEMA_THEME.accent);
  root.style.setProperty('--dx-accent-hover', EDITORIAL_CINEMA_THEME.accentHover);
  root.style.setProperty('--dx-red', EDITORIAL_CINEMA_THEME.accent);
  root.style.setProperty('--dx-red-hover', EDITORIAL_CINEMA_THEME.accentHover);
  if (document.body) {
    document.body.style.backgroundColor = EDITORIAL_CINEMA_THEME.bg;
  }
}

export function getActivePlatform(): StreamingPlatform {
  return 'allmovies';
}

export function setActivePlatform(
  _platform: StreamingPlatform,
  _dismissLauncher = true,
): StreamingPlatform {
  try {
    localStorage.setItem(ACTIVE_PLATFORM_KEY, 'allmovies');
  } catch {
    /* ignore */
  }
  applyPlatformThemeCssVars('allmovies');
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLATFORM_EVENT, { detail: 'allmovies' }));
  }
  return 'allmovies';
}

export function shouldShowPlatformLauncher(): boolean {
  return false;
}

export function openPlatformLauncher(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(LAUNCHER_OPEN_EVENT));
  }
}

export function dismissPlatformLauncher(): void {
  /* Single-app direct open mode — no launcher */
}

export function subscribePlatformUpdates(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener(PLATFORM_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(PLATFORM_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

export function subscribePlatformLauncherOpen(_callback: () => void): () => void {
  return () => {};
}
