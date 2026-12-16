# Canvas

> **Your new tab, redesigned.** An Apple-inspired, fully customizable New Tab dashboard for Chrome — minimal, fast, and yours.

[English](README.md) · [Bahasa Indonesia](READMEID.md)

![Manifest V3](https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS%20v4-06B6D4?logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

---

## Why Canvas?

Most new tab extensions force a layout on you. Canvas does the opposite — a drag-and-drop widget canvas where **you** decide what appears, where it appears, and how it looks. Every detail, from the wallpaper blur to the corner radius, is one slider away.

- **Featherweight** — no analytics, no accounts, `storage` permission only.
- **Local-first** — everything lives in your browser. Nothing ever leaves your machine.
- **Zero blank frames** — progressive wallpaper painting and non-blocking fonts.

## Features

### Widgets
| Category | Widgets |
| --- | --- |
| General | Clock, Date, Greeting, Text, Quote |
| Productivity | To-do, Notes, Pomodoro, Countdown, Focus |
| Information | Weather (Open-Meteo), World Clock |
| Navigation | Search, Quick Links |
| Media | YouTube Music mini-player |

All widgets are drag, drop, resize, and toggle-able in **Customize Mode** (`E` or the top-right toggle).

### Backgrounds
- Curated **Unsplash** wallpaper picker with shuffle
- Custom image URL or local file upload (auto-compressed to ≤1920px JPEG)
- Solid colors and dynamic gradients
- Live filters: opacity, blur, brightness, contrast, saturation, overlay, vignette
- **Wallpaper collections** with automatic rotation (1h / 6h / 24h)

### Layout & Themes
- 12-column responsive grid with snapping and presets: *Minimal, Focus, Productivity, Dashboard, Centered, Cinematic, Editorial, Special*
- Theme presets: *Cupertino, Mono, Dark, Editorial, Glass, Minimal* — plus custom accent colors, typography, and corner radius
- Auto-adapts columns on narrow viewports and split windows

### Search & Data
- Search providers: Google, Bing, DuckDuckGo, Brave, or your own custom URL
- **Import / Export** settings as JSON with strict schema validation, script-injection sanitization, and a visual preview before applying

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server (web preview)
npm run dev

# 3. Production build → dist/
npm run build
```

### Load as a Chrome extension

1. Run `npm run build`
2. Open `chrome://extensions`
3. Enable **Developer mode** (top right)
4. Click **Load unpacked** and select the `dist/` folder
5. Open a new tab — Canvas takes over

## Project Structure

```
src/
├── components/       # Shared UI (modals, sliders, dropdowns, cards)
├── widgets/          # Widget implementations + registry
├── layout/           # Canvas grid & preset layouts
├── background/       # Wallpaper renderer (async image + gradient fallback)
├── settings/         # Apple-style settings modal & tabs
├── storage/          # Local-first persistence (debounced, synced)
├── import-export/    # JSON schema validator & helpers
├── themes/           # Visual presets
├── hooks/            # useNow, useClock, useAppConfig, useShortcuts
├── utils/            # fonts, image optimization, defaults
├── types/            # TypeScript schemas
└── pages/newtab/     # App entry
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full technical specification — storage model, widget registry, CSP-safe YouTube player channel, and performance strategy.

## Tech Stack

React 18 · TypeScript 5.7 · Vite 6 · Tailwind CSS v4 · react-grid-layout · lucide-react · Open-Meteo

## Roadmap

- [ ] Firefox & Edge packaging
- [ ] Sync across devices via `chrome.storage.sync`
- [ ] More widgets: calendar, Spotify player, bookmarks bar
- [ ] Animation & sound packs

## Contributing

Issues and PRs are welcome. Fork it, branch it (`feat/…`, `fix/…`), open a PR.

## License

MIT © [malvinjauhari](https://github.com/malvinjauhari)
