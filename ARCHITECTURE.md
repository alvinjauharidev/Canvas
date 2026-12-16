# Canvas - Apple-Style Customizable New Tab Browser Extension

## Architecture Specification

### 1. Extension Architecture
* **Manifest Version**: V3
* **Entry Point**: `index.html` overrides Chrome `newtab` page.
* **Storage Layer**: Local-first storage abstraction that seamlessly falls back from `chrome.storage.local` to browser `localStorage` (ideal for web preview and standard Chrome extension runtime).
* **Permissions**: Minimal required permission (`storage` only).

### 2. State Management & Storage Model
* **Central Store**: A lightweight TypeScript storage module (`src/storage/index.ts`) managing reactive application state with subscriptions.
* **Write Behaviour**: Config writes are debounced (250ms), coalesced, and flushed on `pagehide`. Self-notification is avoided — updates propagate through `chrome.storage.onChanged` (extension) and the `storage` event (web preview), so no save/reload loop.
* **Key Split**: Large base64 wallpapers live in a separate key (`canvas_newtab_wallpaper_v1`); the main config key (`canvas_newtab_config_v1`) stays small so widget edits never rewrite megabytes of image data.
* **Config Schema (`newtab-config`)**:
  - `schema`: `"newtab-config"`
  - `version`: `1`
  - `theme`: Preset identifier & custom color overrides
  - `background`: Source configuration (Unsplash, URL, File Upload, Solid, Gradient) and filter adjustments (opacity, blur, brightness, contrast, saturation, overlay, vignette, fit, position)
  - `wallpapers`: Custom wallpaper collections & rotation schedules (New Tab, 1 Hour, 6 Hours, 24 Hours)
  - `widgets`: Active widget list, coordinates `(x, y, w, h)`, enabled state, and individual widget configs
  - `layout`: Layout preset name & responsive grid options
  - `quickLinks`: User quick links array
  - `search`: Search provider selection (Google, Bing, DuckDuckGo, Brave, Custom)
  - `appearance`: Glass/minimal styling preferences, typography selection, corner radius
  - `clock`: 12h/24h toggle, format, date format
  - `preferences`: Sound/ambient settings, keyboard shortcuts toggle

### 3. Widget Architecture
* **Registry Pattern**: All widgets are registered in `WidgetRegistry` (`src/widgets/registry.ts`).
* **Widget Interface**:
  ```ts
  export interface WidgetDefinition {
    id: string;
    type: WidgetType;
    name: string;
    description: string;
    icon: string;
    defaultSize: { w: number; h: number };
    minSize: { w: number; h: number };
    maxSize?: { w: number; h: number };
    component: React.ComponentType<WidgetProps>;
  }
  ```
* **Supported Widgets**:
  - General: `clock`, `date`, `greeting`, `text`, `quote`
  - Productivity: `todo`, `notes`, `pomodoro`, `countdown`, `focus`
  - Information: `weather`, `worldClock`
  - Navigation: `search`, `quickLinks`
  - Media: `youtubeMusic` (mini player; song link pasted in Settings → Music)
    - MV3 CSP forbids remote scripts, so the official IFrame API is replaced by a raw `postMessage` channel: on iframe `load` the page sends `{"event":"listening","id":1}`, the player answers `onReady`/`infoDelivery` (state, currentTime, duration, videoData) and accepts `{"event":"command","func":"playVideo","args":[]}`-style commands. If no reply arrives within a few seconds the widget falls back to a plain embed with native controls; `onError` (e.g. 150 = embed not allowed) renders an inline notice + "Open on YouTube" link.

### 4. Layout Architecture
* **Grid Canvas**: Built with dynamic column layout (12 columns default), supporting dragging, snapping, positioning, and resizing widgets in Customize Mode (`E` key or top right toggle).
* **Layout Presets**: Minimal, Focus, Productivity, Dashboard, Centered, Cinematic, Editorial, Special (clock + music player + search, fits a 900px viewport without scrolling).
* **Responsive Adapt**: Auto-recalculates columns on smaller viewports to ensure seamless visual display on mobile or split windows.

### 5. Import / Export System
* **JSON Schema Verification**: Strict validation of uploaded `.json` files.
* **Security & Sanitization**: Filters out all script injections, javascript URIs, or unsafe properties. Excludes sensitive browser data (history, cookies, passwords, tokens).
* **Preview & Migration**: Offers a visual modal preview of theme metrics before applying and supports version migration functions (`v1` -> `v2`).

### 6. Background System
* **Sources**: Curated Unsplash wallpapers (picker + shuffle), custom image URLs, local base64 image upload (auto-optimized to ≤1920px JPEG), solid colors, dynamic gradients.
* **Progressive Paint**: The default gradient is painted first, the wallpaper `<img>` loads asynchronously and fades in on `onLoad` — no blank or black frame while the image resolves.
* **Live Filters**: Real-time CSS transformations for opacity, blur, brightness, contrast, saturation, overlay color, and vignette depth (applied only when non-default).
* **Wallpaper Collections**: Management of user wallpaper lists with automated rotation timers.

### 7. Performance & Loading Strategy
* **Fonts (CDN, non-blocking)**: `src/utils/fonts.ts` injects the Google Fonts stylesheet after first paint (`injectFontStylesheet()`), with `preconnect` hints in `index.html`. Nothing render-blocking; font stacks fall back cleanly via `--font-sans` / `FONT_STACKS`.
* **Code Splitting**: `React.lazy` for the Settings and Add Widget modals; `react-grid-layout` + its CSS are dynamically imported and only fetched when the grid mounts (with a CSS-grid fallback of identical geometry).
* **Chunking**: `vite.config.ts` uses `base: './'` (required for `chrome-extension://` pages) and `manualChunks` for `react` and `grid`.
* **Ticks**: `src/hooks/useNow.ts` provides one shared, second-aligned clock; widgets subscribe at the resolution they need (`showSeconds` off ⇒ per-minute re-render).
* **Wallpaper Transfer**: Preset wallpapers use Unsplash `w=1920&q=70` thumbnails (`w=80` for the picker); uploads are compressed by `src/utils/image.ts`.
* **Weather**: Real data from Open-Meteo (geocoding + forecast) cached for 10 minutes under `canvas_newtab_weather_v1`, with an offline fallback.
* **Rendering**: Widgets are `React.memo`-ised per type with stable props/callbacks; the grid layout and per-widget prop maps are memoised.

### 8. Modular Folder Structure
```
src/
├── components/       # Common UI elements (Modals, Sliders, Dropdowns, Cards)
├── widgets/          # Modular widget implementations & registry
│   ├── clock/
│   ├── greeting/
│   ├── search/
│   ├── quick-links/
│   ├── todo/
│   ├── notes/
│   ├── weather/      # Open-Meteo client + on-disk cache
│   ├── pomodoro/
│   ├── countdown/
│   ├── quote/
│   ├── focus/
│   └── registry.ts
├── layout/           # Canvas grid (dynamic react-grid-layout) & preset layouts
├── background/       # Wallpaper renderer (async image + gradient fallback)
├── settings/         # Apple-inspired Settings Modal & Tabs
├── storage/          # Local-first persistence adapter (debounced, synced)
├── import-export/    # JSON Schema validator, import/export helpers
├── themes/           # Visual presets (Cupertino, Mono, Dark, Editorial, Glass, Minimal)
├── hooks/            # useNow (global ticker), useClock, useAppConfig, useShortcuts
├── utils/            # fonts.ts (CDN loader), image.ts (optimization), defaults.ts
├── types/            # TypeScript schemas and definitions
└── pages/
    └── newtab/       # Main New Tab page application entry
```

### 9. Styling
* **Tailwind CSS v4** (`@tailwindcss/postcss`) with the theme declared in `src/index.css` via `@theme` — custom shadows (`--shadow-apple`, `--shadow-glow`), animations (`--animate-spin-slow`, `--animate-modal-in`) and the `--color-apple-*` palette. The legacy `tailwind.config.js` was removed (v4 ignores it).
* Accent colour is exposed as the CSS variable `--accent`, set from React at the app root.

