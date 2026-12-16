import React, { useState } from 'react';
import { AppConfig, LayoutPresetName, SearchProvider, BackgroundSource, ThemePreset, FontOption } from '../types';
import { PRESET_LAYOUTS, DEFAULT_UNSPLASH_WALLPAPERS, toWallpaperThumb } from '../utils/defaults';
import { optimizeWallpaper } from '../utils/image';
import { exportConfiguration, parseAndValidateImportJSON, ImportValidationResult } from '../import-export';
import { resetConfig } from '../storage';
import {
  X,
  Palette,
  Image as ImageIcon,
  LayoutGrid,
  Type,
  Search,
  Bookmark,
  Download,
  Upload,
  RotateCcw,
  Sliders,
  Check,
  AlertTriangle,
  Sun,
  Sparkles,
  Music,
} from 'lucide-react';
import { parseYoutubeUrl } from '../widgets/youtube-music/parse';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AppConfig;
  onUpdateConfig: (updater: (prev: AppConfig) => AppConfig) => void;
}

type TabType = 'appearance' | 'background' | 'layout' | 'typography' | 'search' | 'quickLinks' | 'music' | 'data';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onUpdateConfig,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('appearance');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [importResult, setImportResult] = useState<ImportValidationResult | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  if (!isOpen) return null;

  const handleApplyLayoutPreset = (presetName: LayoutPresetName) => {
    onUpdateConfig((prev) => ({
      ...prev,
      layoutPreset: presetName,
      widgets: PRESET_LAYOUTS[presetName] || prev.widgets,
    }));
  };

  const handleApplyThemePreset = (theme: ThemePreset) => {
    onUpdateConfig((prev) => {
      let appearance = { ...prev.appearance };
      if (theme === 'dark' || theme === 'mono') {
        appearance.themeMode = 'dark';
        appearance.widgetStyle = 'soft';
      } else if (theme === 'glass') {
        appearance.widgetStyle = 'glass';
      } else if (theme === 'minimal') {
        appearance.widgetStyle = 'minimal';
      } else if (theme === 'cupertino') {
        appearance.widgetStyle = 'glass';
        appearance.fontFamily = 'inter';
      }
      return {
        ...prev,
        themePreset: theme,
        appearance,
      };
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      setIsProcessingImage(true);
      const optimized = await optimizeWallpaper(dataUrl);
      setIsProcessingImage(false);
      onUpdateConfig((prev) => ({
        ...prev,
        background: {
          ...prev.background,
          source: 'upload',
          uploadDataUrl: optimized,
        },
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const selectWallpaper = (index: number) => {
    const url = DEFAULT_UNSPLASH_WALLPAPERS[index];
    if (!url) return;
    onUpdateConfig((prev) => ({
      ...prev,
      background: { ...prev.background, unsplashUrl: url, unsplashQuery: `curated-${index}` },
    }));
  };

  const shuffleWallpaper = () => {
    const currentIndex = DEFAULT_UNSPLASH_WALLPAPERS.indexOf(config.background.unsplashUrl);
    const pool = DEFAULT_UNSPLASH_WALLPAPERS.filter((_, index) => index !== currentIndex);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (!next) return;
    onUpdateConfig((prev) => ({
      ...prev,
      background: {
        ...prev.background,
        unsplashUrl: next,
        unsplashQuery: `curated-${DEFAULT_UNSPLASH_WALLPAPERS.indexOf(next)}`,
      },
    }));
  };

  const handleImportFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJsonText(content);
      const res = parseAndValidateImportJSON(content);
      setImportResult(res);
    };
    reader.readAsText(file);
  };

  const handleConfirmImport = () => {
    if (importResult?.valid && importResult.config) {
      onUpdateConfig(() => importResult.config!);
      setImportModalOpen(false);
      setImportJsonText('');
      setImportResult(null);
      onClose();
    }
  };

  const handleConfirmReset = async () => {
    const restored = await resetConfig();
    onUpdateConfig(() => restored);
    setResetConfirmOpen(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-zinc-950/90 border border-white/15 rounded-3xl w-full max-w-4xl h-[85vh] flex flex-col sm:flex-row shadow-2xl text-white overflow-hidden animate-modal-in">
        {/* Sidebar Nav */}
        <div className="w-full sm:w-60 bg-white/[0.03] border-b sm:border-b-0 sm:border-r border-white/10 p-4 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-y-auto custom-scrollbar shrink-0">
          <div className="hidden sm:block px-3 py-2 mb-2">
            <h2 className="text-base font-semibold tracking-tight text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" /> Settings
            </h2>
          </div>

          {[
            { id: 'appearance', label: 'Appearance', icon: Palette },
            { id: 'background', label: 'Background', icon: ImageIcon },
            { id: 'layout', label: 'Layout & Presets', icon: LayoutGrid },
            { id: 'typography', label: 'Typography', icon: Type },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'quickLinks', label: 'Quick Links', icon: Bookmark },
            { id: 'music', label: 'Music', icon: Music },
            { id: 'data', label: 'Data & Import/Export', icon: Download },
          ].map((item) => {
            const IconComp = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as TabType)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-white/70 hover:text-white hover:bg-white/10'
                }`}
              >
                <IconComp className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between shrink-0">
            <h3 className="text-lg font-semibold text-white capitalize">{activeTab} Settings</h3>
            <button
              onClick={onClose}
              className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="p-6 overflow-y-auto flex-1 space-y-6 custom-scrollbar">
            {/* APPEARANCE TAB */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Theme Presets
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(['cupertino', 'mono', 'dark', 'editorial', 'glass', 'minimal'] as ThemePreset[]).map(
                      (preset) => (
                        <button
                          key={preset}
                          onClick={() => handleApplyThemePreset(preset)}
                          className={`p-3.5 rounded-2xl border text-left capitalize text-xs font-semibold transition-all ${
                            config.themePreset === preset
                              ? 'bg-blue-600/20 border-blue-500 text-blue-300 ring-2 ring-blue-500/50'
                              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          {preset}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10">
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Widget Visual Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(['glass', 'soft', 'minimal', 'flat'] as const).map((style) => (
                      <button
                        key={style}
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            appearance: { ...prev.appearance, widgetStyle: style },
                          }))
                        }
                        className={`p-3 rounded-xl border text-center capitalize text-xs font-medium transition-all ${
                          config.appearance.widgetStyle === style
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        {style}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-medium text-white/80 mb-1">
                      <span>Corner Radius</span>
                      <span>{config.appearance.cornerRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={32}
                      value={config.appearance.cornerRadius}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          appearance: { ...prev.appearance, cornerRadius: Number(e.target.value) },
                        }))
                      }
                      className="w-full accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-medium text-white/80 mb-1">
                      <span>Widget Opacity</span>
                      <span>{Math.round((config.appearance.widgetOpacity || 0.85) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={config.appearance.widgetOpacity}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          appearance: {
                            ...prev.appearance,
                            widgetOpacity: Number(e.target.value),
                          },
                        }))
                      }
                      className="w-full accent-blue-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* BACKGROUND TAB */}
            {activeTab === 'background' && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Wallpaper Source
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(['unsplash', 'url', 'upload', 'solid', 'gradient'] as BackgroundSource[]).map(
                      (src) => (
                        <button
                          key={src}
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              background: { ...prev.background, source: src },
                            }))
                          }
                          className={`p-2.5 rounded-xl border capitalize text-xs font-semibold transition-all ${
                            config.background.source === src
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                          }`}
                        >
                          {src}
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Curated wallpaper picker */}
                {config.background.source === 'unsplash' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium text-white/80 block">
                        Curated Wallpapers
                      </label>
                      <button
                        onClick={shuffleWallpaper}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium border bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white transition-all"
                      >
                        Shuffle
                      </button>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {DEFAULT_UNSPLASH_WALLPAPERS.map((url, index) => {
                        const selected = config.background.unsplashUrl === url;
                        return (
                          <button
                            key={url}
                            onClick={() => selectWallpaper(index)}
                            title={`Wallpaper ${index + 1}`}
                            className={`relative aspect-video rounded-xl overflow-hidden border transition-all ${
                              selected
                                ? 'border-blue-500 ring-2 ring-blue-500/50'
                                : 'border-white/10 hover:border-white/30 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img
                              src={toWallpaperThumb(url)}
                              alt={`Wallpaper ${index + 1}`}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Custom URL */}
                {config.background.source === 'url' && (
                  <div>
                    <label className="text-xs font-medium text-white/80 block mb-1">Image URL</label>
                    <input
                      type="text"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={config.background.customUrl}
                      onChange={(e) =>
                        onUpdateConfig((prev) => ({
                          ...prev,
                          background: { ...prev.background, customUrl: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 bg-white/10 border border-white/15 rounded-xl text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Upload */}
                {config.background.source === 'upload' && (
                  <div>
                    <label className="text-xs font-medium text-white/80 block mb-1">Upload File</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
                    />
                    <p className="mt-2 text-[11px] text-white/50">
                      {isProcessingImage
                        ? 'Optimizing image…'
                        : 'Images are resized to 1920px before they are stored.'}
                    </p>
                  </div>
                )}

                {/* Filters Adjustments */}
                <div className="pt-4 border-t border-white/10 space-y-4">
                  <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                    Wallpaper Controls
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-xs text-white/80 mb-1">
                        <span>Blur</span>
                        <span>{config.background.filters.blur}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={30}
                        value={config.background.filters.blur}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              filters: { ...prev.background.filters, blur: Number(e.target.value) },
                            },
                          }))
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-white/80 mb-1">
                        <span>Brightness</span>
                        <span>{config.background.filters.brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={150}
                        value={config.background.filters.brightness}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              filters: {
                                ...prev.background.filters,
                                brightness: Number(e.target.value),
                              },
                            },
                          }))
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-white/80 mb-1">
                        <span>Contrast</span>
                        <span>{config.background.filters.contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={150}
                        value={config.background.filters.contrast}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              filters: {
                                ...prev.background.filters,
                                contrast: Number(e.target.value),
                              },
                            },
                          }))
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-white/80 mb-1">
                        <span>Vignette Depth</span>
                        <span>{Math.round(config.background.filters.vignette * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={config.background.filters.vignette}
                        onChange={(e) =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            background: {
                              ...prev.background,
                              filters: {
                                ...prev.background.filters,
                                vignette: Number(e.target.value),
                              },
                            },
                          }))
                        }
                        className="w-full accent-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LAYOUT TAB */}
            {activeTab === 'layout' && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Layout Presets
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(['centered', 'minimal', 'focus', 'productivity', 'dashboard', 'cinematic', 'editorial', 'special'] as LayoutPresetName[]).map(
                      (preset) => (
                        <button
                          key={preset}
                          onClick={() => handleApplyLayoutPreset(preset)}
                          className={`p-3.5 rounded-2xl border text-left capitalize text-xs font-semibold transition-all ${
                            config.layoutPreset === preset
                              ? 'bg-blue-600/20 border-blue-500 text-blue-300 ring-2 ring-blue-500/50'
                              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          {preset} Layout
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TYPOGRAPHY TAB */}
            {activeTab === 'typography' && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Font Family
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {(['system', 'inter', 'geist', 'jakarta', 'mono', 'space'] as FontOption[]).map(
                      (font) => (
                        <button
                          key={font}
                          onClick={() =>
                            onUpdateConfig((prev) => ({
                              ...prev,
                              appearance: { ...prev.appearance, fontFamily: font },
                            }))
                          }
                          className={`p-3.5 rounded-2xl border text-center capitalize text-xs font-semibold transition-all ${
                            config.appearance.fontFamily === font
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                          }`}
                        >
                          {font}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SEARCH TAB */}
            {activeTab === 'search' && (
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block mb-3">
                    Default Search Engine
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(['google', 'bing', 'duckduckgo', 'brave'] as SearchProvider[]).map((prov) => (
                      <button
                        key={prov}
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            search: { ...prev.search, provider: prov },
                          }))
                        }
                        className={`p-3 rounded-xl border text-center capitalize text-xs font-semibold transition-all ${
                          config.search.provider === prov
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
                        }`}
                      >
                        {prov}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* QUICK LINKS TAB */}
            {activeTab === 'quickLinks' && (
              <div className="space-y-4">
                <h4 className="text-xs font-semibold text-white/70 uppercase tracking-wider">
                  Quick Links List ({config.quickLinks.length})
                </h4>
                <div className="space-y-2">
                  {config.quickLinks.map((link) => (
                    <div
                      key={link.id}
                      className="flex items-center justify-between p-3 bg-white/5 border border-white/10 rounded-xl text-sm"
                    >
                      <div>
                        <span className="font-semibold text-white">{link.name}</span>
                        <span className="text-xs text-white/50 block truncate max-w-xs">{link.url}</span>
                      </div>
                      <button
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            quickLinks: prev.quickLinks.filter((l) => l.id !== link.id),
                          }))
                        }
                        className="p-1.5 text-white/40 hover:text-red-400"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MUSIC TAB */}
            {activeTab === 'music' && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block">
                    Song Link (YouTube / YouTube Music)
                  </label>
                  <input
                    type="url"
                    value={config.music.url}
                    placeholder="https://music.youtube.com/watch?v=..."
                    onChange={(e) => {
                      const url = e.target.value;
                      const parsed = parseYoutubeUrl(url);
                      onUpdateConfig((prev) => ({
                        ...prev,
                        music: {
                          ...prev.music,
                          url,
                          videoId: parsed?.videoId ?? '',
                          listId: parsed?.listId,
                        },
                      }));
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 hover/[0.14] border border-white/15 text-sm text-white placeholder:text-white/40 outline-none focus:border-blue-500/70 transition-colors"
                  />
                  {config.music.url.trim() && !config.music.videoId && !config.music.listId && (
                    <p className="text-xs text-red-400">Unrecognized link — paste a full watch/playlist URL.</p>
                  )}
                  {config.music.videoId && (
                    <div className="flex items-center gap-3 p-3 bg-white/5 border border-white/10 rounded-xl">
                      <img
                        src={`https://i.ytimg.com/vi/${config.music.videoId}/mqdefault.jpg`}
                        alt=""
                        className="w-24 h-14 rounded-lg object-cover border border-white/10"
                        draggable={false}
                      />
                      <div className="min-w-0">
                        <p className="text-xs text-white/50 uppercase tracking-wider">Ready</p>
                        <p className="text-sm text-white truncate">{config.music.title || 'Untitled (set a title below)'}</p>
                      </div>
                    </div>
                  )}
                  {config.music.listId && !config.music.videoId && (
                    <p className="text-xs text-white/50">Playlist detected: {config.music.listId}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-white/70 uppercase tracking-wider block">
                    Song Title
                  </label>
                  <input
                    type="text"
                    value={config.music.title}
                    placeholder="e.g. Never Gonna Give You Up"
                    onChange={(e) =>
                      onUpdateConfig((prev) => ({
                        ...prev,
                        music: { ...prev.music, title: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-3 rounded-xl bg-white/10 hover/[0.14] border border-white/15 text-sm text-white placeholder:text-white/40 outline-none focus:border-blue-500/70 transition-colors"
                  />
                  <p className="text-xs text-white/50">Shown on the mini player.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      { key: 'autoplay', label: 'Autoplay on open', hint: 'Tries to start playback automatically' },
                      { key: 'loop', label: 'Loop track', hint: 'Replay when the song ends' },
                    ] as const
                  ).map((opt) => {
                    const enabled = config.music[opt.key];
                    return (
                      <button
                        key={opt.key}
                        onClick={() =>
                          onUpdateConfig((prev) => ({
                            ...prev,
                            music: { ...prev.music, [opt.key]: !prev.music[opt.key] },
                          }))
                        }
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          enabled
                            ? 'bg-blue-600/20 border-blue-500 text-blue-300 ring-2 ring-blue-500/50'
                            : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                        }`}
                      >
                        <span className="text-xs font-semibold block">{opt.label}</span>
                        <span className="text-[11px] text-white/50 block mt-1">{opt.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* DATA & IMPORT/EXPORT TAB */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                  <h4 className="text-sm font-semibold text-white">Export Configuration</h4>
                  <p className="text-xs text-white/60">
                    Export your entire canvas setup (widgets, wallpapers, layout, preferences) to a clean JSON file to share or backup.
                  </p>
                  <button
                    onClick={() => exportConfiguration(config)}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs rounded-xl shadow transition"
                  >
                    <Download className="w-4 h-4" /> Export Configuration (.json)
                  </button>
                </div>

                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                  <h4 className="text-sm font-semibold text-white">Import Configuration</h4>
                  <p className="text-xs text-white/60">
                    Import a saved JSON theme file. Validates schema and sanitizes properties before applying.
                  </p>
                  <button
                    onClick={() => setImportModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-medium text-xs rounded-xl border border-white/15 transition"
                  >
                    <Upload className="w-4 h-4" /> Import JSON Theme...
                  </button>
                </div>

                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl space-y-3">
                  <h4 className="text-sm font-semibold text-red-300">Reset Configuration</h4>
                  <p className="text-xs text-red-200/70">
                    Restore the dashboard to factory Apple-style defaults.
                  </p>
                  <button
                    onClick={() => setResetConfirmOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-medium text-xs rounded-xl shadow transition"
                  >
                    <RotateCcw className="w-4 h-4" /> Reset to Defaults
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* IMPORT JSON MODAL */}
      {importModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/15 rounded-3xl w-full max-w-lg p-6 text-white space-y-4 shadow-2xl">
            <h3 className="text-lg font-semibold">Import Theme Configuration</h3>
            <p className="text-xs text-white/60">Select a `.json` theme file to preview and apply.</p>

            <input
              type="file"
              accept=".json"
              onChange={handleImportFileSelect}
              className="w-full text-xs text-white/70 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
            />

            {importResult && (
              <div
                className={`p-4 rounded-xl border text-xs ${
                  importResult.valid
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-red-500/10 border-red-500/30 text-red-300'
                }`}
              >
                {importResult.valid ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-emerald-400">Valid Configuration Detected!</p>
                    <p>Widgets: {importResult.summary?.widgetsCount}</p>
                    <p>Quick Links: {importResult.summary?.quickLinksCount}</p>
                    <p>Theme: {importResult.summary?.themeMode}</p>
                  </div>
                ) : (
                  <p className="font-semibold text-red-400">{importResult.error}</p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setImportModalOpen(false)}
                className="px-4 py-2 text-xs text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                disabled={!importResult?.valid}
                onClick={handleConfirmImport}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-xs font-semibold text-white rounded-xl shadow transition"
              >
                Import & Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
          <div className="bg-zinc-900 border border-white/15 rounded-3xl w-full max-w-sm p-6 text-white space-y-4 shadow-2xl text-center">
            <AlertTriangle className="w-10 h-10 text-amber-400 mx-auto" />
            <h3 className="text-lg font-semibold">Reset Dashboard?</h3>
            <p className="text-xs text-white/60">
              Are you sure you want to reset all widgets, background settings, and layout to defaults?
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 text-xs text-white/70 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-xs font-semibold text-white rounded-xl shadow transition"
              >
                Reset All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
