import { AppConfig, WidgetLayoutItem, LayoutPresetName } from '../types';

export const DEFAULT_QUICK_LINKS = [
  { id: '1', name: 'GitHub', url: 'https://github.com' },
  { id: '2', name: 'YouTube', url: 'https://youtube.com' },
  { id: '3', name: 'Gmail', url: 'https://mail.google.com' },
  { id: '4', name: 'Figma', url: 'https://figma.com' },
  { id: '5', name: 'Notion', url: 'https://notion.so' },
];

export const PRESET_LAYOUTS: Record<LayoutPresetName, WidgetLayoutItem[]> = {
  centered: [
    { id: 'weather-1', widgetType: 'weather', x: 9, y: 0, w: 3, h: 2, enabled: true },
    { id: 'clock-1', widgetType: 'clock', x: 3, y: 1, w: 6, h: 3, enabled: true },
    { id: 'greeting-1', widgetType: 'greeting', x: 3, y: 4, w: 6, h: 1, enabled: true },
    { id: 'search-1', widgetType: 'search', x: 3, y: 5, w: 6, h: 2, enabled: true },
    { id: 'quicklinks-1', widgetType: 'quickLinks', x: 3, y: 7, w: 6, h: 2, enabled: true },
  ],
  minimal: [
    { id: 'clock-1', widgetType: 'clock', x: 3, y: 2, w: 6, h: 3, enabled: true },
    { id: 'greeting-1', widgetType: 'greeting', x: 3, y: 5, w: 6, h: 1, enabled: true },
    { id: 'search-1', widgetType: 'search', x: 3, y: 6, w: 6, h: 2, enabled: true },
  ],
  focus: [
    { id: 'clock-1', widgetType: 'clock', x: 0, y: 0, w: 4, h: 2, enabled: true },
    { id: 'focus-1', widgetType: 'focus', x: 4, y: 2, w: 4, h: 2, enabled: true },
    { id: 'pomodoro-1', widgetType: 'pomodoro', x: 8, y: 0, w: 4, h: 3, enabled: true },
    { id: 'todo-1', widgetType: 'todo', x: 0, y: 2, w: 4, h: 4, enabled: true },
    { id: 'notes-1', widgetType: 'notes', x: 8, y: 3, w: 4, h: 3, enabled: true },
  ],
  productivity: [
    { id: 'clock-1', widgetType: 'clock', x: 0, y: 0, w: 4, h: 2, enabled: true },
    { id: 'weather-1', widgetType: 'weather', x: 8, y: 0, w: 4, h: 2, enabled: true },
    { id: 'search-1', widgetType: 'search', x: 3, y: 2, w: 6, h: 2, enabled: true },
    { id: 'todo-1', widgetType: 'todo', x: 0, y: 4, w: 4, h: 4, enabled: true },
    { id: 'quicklinks-1', widgetType: 'quickLinks', x: 4, y: 4, w: 4, h: 2, enabled: true },
    { id: 'notes-1', widgetType: 'notes', x: 8, y: 4, w: 4, h: 4, enabled: true },
  ],
  dashboard: [
    { id: 'clock-1', widgetType: 'clock', x: 0, y: 0, w: 4, h: 2, enabled: true },
    { id: 'weather-1', widgetType: 'weather', x: 4, y: 0, w: 4, h: 2, enabled: true },
    { id: 'pomodoro-1', widgetType: 'pomodoro', x: 8, y: 0, w: 4, h: 2, enabled: true },
    { id: 'search-1', widgetType: 'search', x: 2, y: 2, w: 8, h: 2, enabled: true },
    { id: 'quicklinks-1', widgetType: 'quickLinks', x: 2, y: 4, w: 8, h: 2, enabled: true },
    { id: 'todo-1', widgetType: 'todo', x: 0, y: 6, w: 4, h: 4, enabled: true },
    { id: 'notes-1', widgetType: 'notes', x: 4, y: 6, w: 4, h: 4, enabled: true },
    { id: 'quote-1', widgetType: 'quote', x: 8, y: 6, w: 4, h: 2, enabled: true },
  ],
  cinematic: [
    { id: 'clock-1', widgetType: 'clock', x: 0, y: 6, w: 6, h: 3, enabled: true },
    { id: 'greeting-1', widgetType: 'greeting', x: 0, y: 9, w: 6, h: 1, enabled: true },
    { id: 'weather-1', widgetType: 'weather', x: 9, y: 0, w: 3, h: 2, enabled: true },
  ],
  editorial: [
    { id: 'date-1', widgetType: 'date', x: 0, y: 0, w: 12, h: 1, enabled: true },
    { id: 'clock-1', widgetType: 'clock', x: 3, y: 1, w: 6, h: 3, enabled: true },
    { id: 'quote-1', widgetType: 'quote', x: 2, y: 4, w: 8, h: 2, enabled: true },
    { id: 'quicklinks-1', widgetType: 'quickLinks', x: 3, y: 6, w: 6, h: 2, enabled: true },
  ],
  special: [
    { id: 'clock-1', widgetType: 'clock', x: 3, y: 0, w: 6, h: 2, enabled: true },
    { id: 'music-1', widgetType: 'youtubeMusic', x: 2, y: 2, w: 8, h: 5, enabled: true },
    { id: 'search-1', widgetType: 'search', x: 3, y: 7, w: 6, h: 2, enabled: true },
  ],
  custom: [],
};

// High quality curated unsplash image URLs so extension starts with an immediate wowed visual
export const DEFAULT_UNSPLASH_WALLPAPERS = [
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=70',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1920&q=70',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=70',
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=70',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=70',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1920&q=70'
];

// Tiny preview variant of a wallpaper URL (same asset, small transfer)
export const toWallpaperThumb = (url: string, width = 320): string =>
  url.replace(/([?&])w=\d+/, `$1w=${width}`).replace(/([?&])q=\d+/, '$1q=55');


export const DEFAULT_CONFIG: AppConfig = {
  schema: 'newtab-config',
  version: 1,
  themePreset: 'cupertino',
  appearance: {
    themeMode: 'dark',
    widgetStyle: 'glass',
    fontFamily: 'inter',
    cornerRadius: 16,
    widgetOpacity: 0.85,
    shadow: true,
    blur: true,
    accentColor: '#0071e3',
  },
  background: {
    source: 'unsplash',
    unsplashQuery: 'nature',
    unsplashUrl: DEFAULT_UNSPLASH_WALLPAPERS[0],
    customUrl: '',
    uploadDataUrl: '',
    solidColor: '#121214',
    gradient: 'linear-gradient(135deg, #1a1c29 0%, #0d0e15 100%)',
    fit: 'cover',
    position: 'center',
    filters: {
      opacity: 1,
      blur: 0,
      brightness: 90,
      contrast: 100,
      saturation: 105,
      overlayOpacity: 0.25,
      overlayColor: '#000000',
      vignette: 0.3,
    },
    collection: DEFAULT_UNSPLASH_WALLPAPERS,
    rotationInterval: 'manual',
  },
  collections: [
    {
      id: 'nature',
      name: 'Nature & Landscapes',
      wallpapers: DEFAULT_UNSPLASH_WALLPAPERS,
    }
  ],
  widgets: PRESET_LAYOUTS.centered,
  layoutPreset: 'centered',
  quickLinks: DEFAULT_QUICK_LINKS,
  search: {
    provider: 'google',
    customUrl: 'https://google.com/search?q=%s',
    openInNewTab: false,
    showSuggestions: true,
  },
  clock: {
    format24h: false,
    showSeconds: false,
    showMeridiem: true,
    dateFormat: 'full',
  },
  weather: {
    location: 'Surabaya',
    units: 'metric',
    autoDetectLocation: true,
  },
  music: {
    url: '',
    videoId: '',
    title: '',
    autoplay: false,
    loop: true,
  },
  todos: [
    { id: '1', text: 'Finish UI design architecture', completed: true, createdAt: Date.now() - 3600000 },
    { id: '2', text: 'Review project requirements', completed: false, createdAt: Date.now() },
  ],
  notes: 'Welcome to Canvas. Press E to enter customize mode or click the gear icon to modify background & layout.',
  pomodoro: {
    workDuration: 25,
    breakDuration: 5,
  },
  countdown: {
    title: 'Project Launch',
    targetDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
  focusText: 'Create something amazing today',
  quote: {
    text: 'Simplicity is the ultimate sophistication.',
    author: 'Leonardo da Vinci',
  },
  shortcutsEnabled: true,
};
