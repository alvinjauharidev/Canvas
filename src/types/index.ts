export type ThemePreset = 'cupertino' | 'mono' | 'dark' | 'editorial' | 'glass' | 'minimal';

export type FontOption = 'system' | 'inter' | 'geist' | 'jakarta' | 'mono' | 'space';

export type BackgroundSource = 'unsplash' | 'url' | 'upload' | 'solid' | 'gradient';

export type RotationInterval = 'newtab' | '1h' | '6h' | '24h' | 'manual';

export interface WallpaperFilters {
  opacity: number; // 0 to 1
  blur: number; // 0 to 40px
  brightness: number; // 0 to 200%
  contrast: number; // 0 to 200%
  saturation: number; // 0 to 200%
  overlayOpacity: number; // 0 to 1
  overlayColor: string;
  vignette: number; // 0 to 1
}

export interface WallpaperConfig {
  source: BackgroundSource;
  unsplashQuery: string;
  unsplashUrl: string;
  customUrl: string;
  uploadDataUrl: string;
  solidColor: string;
  gradient: string;
  fit: 'cover' | 'contain';
  position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  filters: WallpaperFilters;
  collection: string[];
  activeCollectionId?: string;
  rotationInterval: RotationInterval;
  lastRotated?: number;
}

export interface WallpaperCollection {
  id: string;
  name: string;
  wallpapers: string[]; // URLs or base64
}

export type WidgetType =
  | 'clock'
  | 'date'
  | 'greeting'
  | 'search'
  | 'quickLinks'
  | 'todo'
  | 'notes'
  | 'weather'
  | 'pomodoro'
  | 'countdown'
  | 'focus'
  | 'quote'
  | 'text'
  | 'worldClock'
  | 'youtubeMusic';

export interface WidgetLayoutItem {
  id: string;
  widgetType: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
  enabled: boolean;
  style?: WidgetStyleConfig;
  config?: Record<string, any>;
}

export interface WidgetStyleConfig {
  font?: FontOption;
  fontSize?: number;
  fontWeight?: string;
  textColor?: string;
  opacity?: number;
  alignment?: 'left' | 'center' | 'right';
  radius?: number;
  shadow?: boolean;
  background?: string;
}

export type LayoutPresetName =
  | 'minimal'
  | 'focus'
  | 'productivity'
  | 'dashboard'
  | 'centered'
  | 'cinematic'
  | 'editorial'
  | 'special'
  | 'custom';

export interface QuickLinkItem {
  id: string;
  name: string;
  url: string;
  icon?: string;
  customIcon?: string;
}

export type SearchProvider = 'google' | 'bing' | 'duckduckgo' | 'brave' | 'custom';

export interface SearchConfig {
  provider: SearchProvider;
  customUrl: string; // e.g. https://kagi.com/search?q=%s
  openInNewTab: boolean;
  showSuggestions: boolean;
}

export interface ClockConfig {
  format24h: boolean;
  showSeconds: boolean;
  showMeridiem: boolean;
  dateFormat: 'full' | 'short' | 'iso';
}

export interface WeatherConfig {
  location: string;
  units: 'metric' | 'imperial';
  autoDetectLocation: boolean;
  apiKey?: string;
}

export interface MusicConfig {
  url: string;
  videoId: string;
  listId?: string;
  title: string;
  autoplay: boolean;
  loop: boolean;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface PomodoroConfig {
  workDuration: number; // in minutes
  breakDuration: number; // in minutes
}

export interface CountdownConfig {
  title: string;
  targetDate: string; // ISO string
}

export interface AppearanceConfig {
  themeMode: 'light' | 'dark' | 'system';
  widgetStyle: 'minimal' | 'soft' | 'glass' | 'flat';
  fontFamily: FontOption;
  cornerRadius: number; // px
  widgetOpacity: number; // 0 to 1
  shadow: boolean;
  blur: boolean;
  accentColor: string;
}

export interface AppConfig {
  schema: 'newtab-config';
  version: number;
  themePreset: ThemePreset;
  appearance: AppearanceConfig;
  background: WallpaperConfig;
  collections: WallpaperCollection[];
  widgets: WidgetLayoutItem[];
  layoutPreset: LayoutPresetName;
  quickLinks: QuickLinkItem[];
  search: SearchConfig;
  clock: ClockConfig;
  weather: WeatherConfig;
  music: MusicConfig;
  todos: TodoItem[];
  notes: string;
  pomodoro: PomodoroConfig;
  countdown: CountdownConfig;
  focusText: string;
  quote: { text: string; author: string };
  customGreeting?: string;
  shortcutsEnabled: boolean;
  ambientSound?: { sound: string; volume: number; playing: boolean };
}
