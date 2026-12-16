import { AppConfig } from '../types';

export interface ImportValidationResult {
  valid: boolean;
  error?: string;
  config?: AppConfig;
  summary?: {
    widgetsCount: number;
    quickLinksCount: number;
    wallpapersCount: number;
    themeMode: string;
    version: number;
  };
}

export const exportConfiguration = (config: AppConfig, filename = 'canvas-newtab-theme.json') => {
  // Ensure sensitive data is strictly omitted (only config properties)
  const exportData: AppConfig = {
    schema: 'newtab-config',
    version: 1,
    themePreset: config.themePreset,
    appearance: config.appearance,
    background: config.background,
    collections: config.collections,
    widgets: config.widgets,
    layoutPreset: config.layoutPreset,
    quickLinks: config.quickLinks,
    search: config.search,
    clock: config.clock,
    weather: config.weather,
    music: config.music,
    todos: config.todos,
    notes: config.notes,
    pomodoro: config.pomodoro,
    countdown: config.countdown,
    focusText: config.focusText,
    quote: config.quote,
    customGreeting: config.customGreeting,
    shortcutsEnabled: config.shortcutsEnabled,
  };

  const jsonStr = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const parseAndValidateImportJSON = (jsonString: string): ImportValidationResult => {
  try {
    const data = JSON.parse(jsonString);

    if (typeof data !== 'object' || data === null) {
      return { valid: false, error: 'File content must be a valid JSON object.' };
    }

    if (data.schema !== 'newtab-config') {
      return { valid: false, error: 'Invalid schema. File is not a valid Canvas configuration.' };
    }

    if (typeof data.version !== 'number' || data.version < 1) {
      return { valid: false, error: 'Unsupported version format.' };
    }

    // Basic structure checking & sanitization
    if (!Array.isArray(data.widgets)) {
      return { valid: false, error: 'Invalid format: "widgets" property must be an array.' };
    }

    // Sanitize string values to avoid any inline javascript script injection attacks
    const sanitizeStr = (str: any, fallback = '') => (typeof str === 'string' ? str : fallback);
    // Number() yields NaN for missing values, and NaN passes `??` — so use this.
    const num = (value: any, fallback: number) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : fallback;
    };

    const sanitizedConfig: AppConfig = {
      schema: 'newtab-config',
      version: data.version,
      themePreset: data.themePreset || 'cupertino',
      appearance: {
        themeMode: data.appearance?.themeMode === 'light' ? 'light' : 'dark',
        widgetStyle: data.appearance?.widgetStyle || 'glass',
        fontFamily: data.appearance?.fontFamily || 'inter',
        cornerRadius: num(data.appearance?.cornerRadius, 16),
        widgetOpacity: num(data.appearance?.widgetOpacity, 0.85),
        shadow: Boolean(data.appearance?.shadow),
        blur: Boolean(data.appearance?.blur),
        accentColor: sanitizeStr(data.appearance?.accentColor, '#0071e3'),
      },
      background: {
        source: data.background?.source || 'unsplash',
        unsplashQuery: sanitizeStr(data.background?.unsplashQuery, 'nature'),
        unsplashUrl: sanitizeStr(data.background?.unsplashUrl, ''),
        customUrl: sanitizeStr(data.background?.customUrl, ''),
        uploadDataUrl: sanitizeStr(data.background?.uploadDataUrl, ''),
        solidColor: sanitizeStr(data.background?.solidColor, '#121214'),
        gradient: sanitizeStr(data.background?.gradient, 'linear-gradient(135deg, #1a1c29 0%, #0d0e15 100%)'),
        fit: data.background?.fit === 'contain' ? 'contain' : 'cover',
        position: data.background?.position || 'center',
        filters: {
          opacity: num(data.background?.filters?.opacity, 1),
          blur: num(data.background?.filters?.blur, 0),
          brightness: num(data.background?.filters?.brightness, 90),
          contrast: num(data.background?.filters?.contrast, 100),
          saturation: num(data.background?.filters?.saturation, 105),
          overlayOpacity: num(data.background?.filters?.overlayOpacity, 0.25),
          overlayColor: sanitizeStr(data.background?.filters?.overlayColor, '#000000'),
          vignette: num(data.background?.filters?.vignette, 0.3),
        },
        collection: Array.isArray(data.background?.collection) ? data.background.collection.map((u: any) => sanitizeStr(u)) : [],
        rotationInterval: data.background?.rotationInterval || 'manual',
      },
      collections: Array.isArray(data.collections) ? data.collections : [],
      widgets: data.widgets.map((w: any) => ({
        id: sanitizeStr(w.id, String(Math.random())),
        widgetType: w.widgetType || 'clock',
        x: Number(w.x) || 0,
        y: Number(w.y) || 0,
        w: Number(w.w) || 4,
        h: Number(w.h) || 2,
        enabled: w.enabled !== false,
        style: w.style || {},
        config: w.config || {},
      })),
      layoutPreset: data.layoutPreset || 'custom',
      quickLinks: Array.isArray(data.quickLinks)
        ? data.quickLinks.map((q: any) => ({
            id: sanitizeStr(q.id, String(Math.random())),
            name: sanitizeStr(q.name, 'Link'),
            url: sanitizeStr(q.url, '#'),
            icon: sanitizeStr(q.icon, ''),
          }))
        : [],
      search: {
        provider: data.search?.provider || 'google',
        customUrl: sanitizeStr(data.search?.customUrl, 'https://google.com/search?q=%s'),
        openInNewTab: Boolean(data.search?.openInNewTab),
        showSuggestions: data.search?.showSuggestions !== false,
      },
      clock: {
        format24h: Boolean(data.clock?.format24h),
        showSeconds: Boolean(data.clock?.showSeconds),
        showMeridiem: data.clock?.showMeridiem !== false,
        dateFormat: data.clock?.dateFormat || 'full',
      },
      weather: {
        location: sanitizeStr(data.weather?.location, 'Surabaya'),
        units: data.weather?.units === 'imperial' ? 'imperial' : 'metric',
        autoDetectLocation: Boolean(data.weather?.autoDetectLocation),
      },
      music: {
        url: sanitizeStr(data.music?.url, '').slice(0, 300),
        videoId:
          typeof data.music?.videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(data.music.videoId)
            ? data.music.videoId
            : '',
        listId:
          typeof data.music?.listId === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(data.music.listId)
            ? data.music.listId
            : undefined,
        title: sanitizeStr(data.music?.title, '').slice(0, 200),
        autoplay: Boolean(data.music?.autoplay),
        loop: data.music?.loop !== false,
      },
      todos: Array.isArray(data.todos)
        ? data.todos.map((t: any) => ({
            id: sanitizeStr(t.id, String(Math.random())),
            text: sanitizeStr(t.text, ''),
            completed: Boolean(t.completed),
            createdAt: Number(t.createdAt) || Date.now(),
          }))
        : [],
      notes: sanitizeStr(data.notes, ''),
      pomodoro: {
        workDuration: Number(data.pomodoro?.workDuration) || 25,
        breakDuration: Number(data.pomodoro?.breakDuration) || 5,
      },
      countdown: {
        title: sanitizeStr(data.countdown?.title, 'Event'),
        targetDate: sanitizeStr(data.countdown?.targetDate, new Date().toISOString()),
      },
      focusText: sanitizeStr(data.focusText, ''),
      quote: {
        text: sanitizeStr(data.quote?.text, ''),
        author: sanitizeStr(data.quote?.author, ''),
      },
      customGreeting: sanitizeStr(data.customGreeting, ''),
      shortcutsEnabled: data.shortcutsEnabled !== false,
    };

    return {
      valid: true,
      config: sanitizedConfig,
      summary: {
        widgetsCount: sanitizedConfig.widgets.length,
        quickLinksCount: sanitizedConfig.quickLinks.length,
        wallpapersCount: sanitizedConfig.background.collection.length,
        themeMode: sanitizedConfig.appearance.themeMode,
        version: sanitizedConfig.version,
      },
    };
  } catch (err: any) {
    return { valid: false, error: `JSON Parse error: ${err.message}` };
  }
};
