import { AppConfig } from '../types';
import { DEFAULT_CONFIG } from '../utils/defaults';

const CONFIG_KEY = 'canvas_newtab_config_v1';
const WALLPAPER_KEY = 'canvas_newtab_wallpaper_v1';
const SAVE_DEBOUNCE_MS = 250;

type Listener = (config: AppConfig) => void;

const listeners: Set<Listener> = new Set();

const isChromeStorageAvailable = (): boolean =>
  typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);

const cloneDefaults = (): AppConfig => JSON.parse(JSON.stringify(DEFAULT_CONFIG));

const isSameValue = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const aKeys = Object.keys(a as object);
  const bKeys = Object.keys(b as object);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) =>
    isSameValue((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
  );
};

const mergeConfig = (saved: Partial<AppConfig>, wallpaper: string): AppConfig => {
  const base = cloneDefaults();
  const merged: AppConfig = {
    ...base,
    ...saved,
    appearance: { ...base.appearance, ...saved.appearance },
    background: {
      ...base.background,
      ...saved.background,
      uploadDataUrl: wallpaper,
      filters: { ...base.background.filters, ...saved.background?.filters },
    },
    collections: saved.collections ?? base.collections,
    widgets: saved.widgets ?? base.widgets,
    quickLinks: saved.quickLinks ?? base.quickLinks,
    search: { ...base.search, ...saved.search },
    clock: { ...base.clock, ...saved.clock },
    weather: { ...base.weather, ...saved.weather },
    music: { ...base.music, ...saved.music },
    todos: saved.todos ?? base.todos,
    pomodoro: { ...base.pomodoro, ...saved.pomodoro },
    countdown: { ...base.countdown, ...saved.countdown },
    quote: { ...base.quote, ...saved.quote },
  };
  return merged;
};

/** Config as it is persisted: the uploaded wallpaper lives in its own key. */
const toPersisted = (config: AppConfig) => {
  const { uploadDataUrl, ...background } = config.background;
  return { payload: { ...config, background }, wallpaper: uploadDataUrl };
};

const serialize = (value: unknown): string => JSON.stringify(value);

let persistedSnapshot = '';
let persistedWallpaper = '';
let pendingConfig: AppConfig | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let watching = false;
let chromeListener: Parameters<typeof chrome.storage.onChanged.addListener>[0] | null = null;
let domStorageListener: ((event: StorageEvent) => void) | null = null;

const flush = async (): Promise<void> => {
  const config = pendingConfig;
  if (!config) return;
  pendingConfig = null;

  const { payload, wallpaper } = toPersisted(config);
  persistedSnapshot = serialize(payload);

  try {
    if (isChromeStorageAvailable()) {
      const write: Record<string, unknown> = { [CONFIG_KEY]: payload };
      if (wallpaper !== persistedWallpaper) {
        write[WALLPAPER_KEY] = wallpaper;
        persistedWallpaper = wallpaper;
      }
      await chrome.storage.local.set(write);
    } else {
      localStorage.setItem(CONFIG_KEY, persistedSnapshot);
      if (wallpaper !== persistedWallpaper) {
        localStorage.setItem(WALLPAPER_KEY, wallpaper);
        persistedWallpaper = wallpaper;
      }
    }
  } catch (error) {
    console.error('Failed to save configuration to storage:', error);
  }
};

export const loadConfig = async (): Promise<AppConfig> => {
  try {
    if (isChromeStorageAvailable()) {
      const result = await chrome.storage.local.get([CONFIG_KEY, WALLPAPER_KEY]);
      const raw = result[CONFIG_KEY] as Partial<AppConfig> | undefined;
      persistedWallpaper = (result[WALLPAPER_KEY] as string) || '';
      if (raw) {
        const config = mergeConfig(raw, persistedWallpaper);
        persistedSnapshot = serialize(toPersisted(config).payload);
        return config;
      }
    } else {
      const raw = localStorage.getItem(CONFIG_KEY);
      persistedWallpaper = localStorage.getItem(WALLPAPER_KEY) || '';
      if (raw) {
        const config = mergeConfig(JSON.parse(raw), persistedWallpaper);
        persistedSnapshot = serialize(toPersisted(config).payload);
        return config;
      }
    }
  } catch (error) {
    console.error('Failed to load configuration from storage:', error);
  }
  return cloneDefaults();
};

/** Debounced write: typing or dragging never triggers a write per keystroke. */
export const saveConfig = (config: AppConfig, immediate = false): void => {
  pendingConfig = config;
  if (debounceTimer !== null) clearTimeout(debounceTimer);
  if (immediate) {
    debounceTimer = null;
    void flush();
    return;
  }
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void flush();
  }, SAVE_DEBOUNCE_MS);
};

export const flushPendingSaves = (): void => {
  if (pendingConfig) void flush();
};

const notify = (config: AppConfig) => {
  listeners.forEach((listener) => listener(config));
};

const handleExternalChange = (
  raw: Partial<AppConfig> | undefined,
  wallpaper: string | null
) => {
  if (!raw) return;
  const next = mergeConfig(raw, wallpaper ?? persistedWallpaper);
  const snapshot = serialize(toPersisted(next).payload);
  // Ignore the echo of our own writes.
  if (snapshot === persistedSnapshot && (wallpaper ?? persistedWallpaper) === persistedWallpaper) {
    return;
  }
  persistedSnapshot = snapshot;
  if (wallpaper !== null) persistedWallpaper = wallpaper;
  notify(next);
};

const startWatching = () => {
  if (watching) return;
  watching = true;

  if (isChromeStorageAvailable()) {
    chromeListener = (changes, areaName) => {
      if (areaName !== 'local' || !changes[CONFIG_KEY]) return;
      const wallpaperChange = changes[WALLPAPER_KEY];
      handleExternalChange(
        changes[CONFIG_KEY].newValue as Partial<AppConfig> | undefined,
        wallpaperChange ? (wallpaperChange.newValue as string) || '' : null
      );
    };
    chrome.storage.onChanged.addListener(chromeListener);
  } else {
    domStorageListener = (event: StorageEvent) => {
      if (event.key !== CONFIG_KEY || !event.newValue) return;
      handleExternalChange(
        JSON.parse(event.newValue) as Partial<AppConfig>,
        localStorage.getItem(WALLPAPER_KEY)
      );
    };
    window.addEventListener('storage', domStorageListener);
  }

  window.addEventListener('pagehide', flushPendingSaves);
};

const stopWatching = () => {
  if (!watching || listeners.size > 0) return;
  watching = false;
  window.removeEventListener('pagehide', flushPendingSaves);
  if (chromeListener) {
    chrome.storage.onChanged.removeListener(chromeListener);
    chromeListener = null;
  }
  if (domStorageListener) {
    window.removeEventListener('storage', domStorageListener);
    domStorageListener = null;
  }
};

export const subscribeConfig = (listener: Listener): (() => void) => {
  listeners.add(listener);
  startWatching();
  return () => {
    listeners.delete(listener);
    stopWatching();
  };
};

export const resetConfig = (): AppConfig => {
  const fresh = cloneDefaults();
  saveConfig(fresh, true);
  notify(fresh);
  return fresh;
};

export { isSameValue };
