import React, { Suspense, useCallback, lazy, useState } from 'react';
import { useAppConfig } from '../../hooks/useAppConfig';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { BackgroundRenderer } from '../../background/BackgroundRenderer';
import { CanvasGrid } from '../../layout/CanvasGrid';
import { WidgetLayoutItem } from '../../types';
import { FONT_STACKS } from '../../utils/fonts';
import { Settings, Plus, Check, Sliders, LayoutGrid } from 'lucide-react';

// Both modals are heavy and rarely opened: keep them out of the first paint.
const AddWidgetModal = lazy(() =>
  import('../../components/AddWidgetModal').then((m) => ({ default: m.AddWidgetModal }))
);
const SettingsModal = lazy(() =>
  import('../../settings/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);

export const App: React.FC = () => {
  const { config, updateConfig, loading } = useAppConfig();
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const focusSearch = useCallback(() => {
    const input = document.getElementById('canvas-search-input') as HTMLInputElement | null;
    input?.focus();
  }, []);
  const toggleCustomize = useCallback(() => setIsCustomizing((prev) => !prev), []);
  const exitCustomize = useCallback(() => setIsCustomizing(false), []);

  useKeyboardShortcuts({
    enabled: config.shortcutsEnabled,
    onFocusSearch: focusSearch,
    onToggleCustomize: toggleCustomize,
    onExitCustomize: exitCustomize,
    isCustomizing,
  });

  const handleUpdateLayout = useCallback(
    (newWidgets: WidgetLayoutItem[]) => {
      updateConfig((prev) => ({ ...prev, widgets: newWidgets, layoutPreset: 'custom' }));
    },
    [updateConfig]
  );

  const handleRemoveWidget = useCallback(
    (id: string) => {
      updateConfig((prev) => ({
        ...prev,
        widgets: prev.widgets.filter((w) => w.id !== id),
      }));
    },
    [updateConfig]
  );

  const handleAddWidget = useCallback(
    (newWidget: WidgetLayoutItem) => {
      updateConfig((prev) => ({ ...prev, widgets: [...prev.widgets, newWidget] }));
    },
    [updateConfig]
  );

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center text-white/50 font-medium">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <span>Loading Canvas...</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen w-full font-sans text-white overflow-x-hidden"
      style={{
        fontFamily: FONT_STACKS[config.appearance.fontFamily] || FONT_STACKS.system,
        ['--accent' as string]: config.appearance.accentColor || '#0071e3',
      }}
    >
      {/* Background Layer */}
      <BackgroundRenderer config={config.background} />

      {/* Floating Action Controls Header */}
      <header className="fixed top-6 right-6 z-40 flex items-center gap-3 select-none">
        {isCustomizing ? (
          <>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-[var(--accent)] hover:brightness-110 text-white text-xs font-semibold rounded-2xl shadow-apple transition-[filter,transform] hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              <span>Add Widget</span>
            </button>
            <button
              onClick={() => setIsCustomizing(false)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-2xl shadow-apple transition-colors hover:scale-105"
            >
              <Check className="w-4 h-4" />
              <span>Done (Esc)</span>
            </button>
          </>
        ) : (
          <>
            <button
              onClick={toggleCustomize}
              className="p-3 bg-black/40 hover:bg-black/55 border border-white/10 text-white/80 hover:text-white rounded-2xl shadow-apple transition-colors"
              title="Customize Layout (E)"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-3 bg-black/40 hover:bg-black/55 border border-white/10 text-white/80 hover:text-white rounded-2xl shadow-apple transition-colors"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          </>
        )}
      </header>

      {/* Customize Banner */}
      {isCustomizing && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-40 bg-[var(--accent)] px-5 py-2 rounded-2xl border border-white/25 text-xs font-semibold text-white shadow-xl flex items-center gap-2 select-none">
          <Sliders className="w-4 h-4" />
          <span>Customize Mode Active — Drag or resize widgets freely. Press Esc to exit.</span>
        </div>
      )}

      {/* Main Canvas Area */}
      <main className="relative z-10 pt-6 pb-4">
        <CanvasGrid
          config={config}
          isCustomizing={isCustomizing}
          onUpdateLayout={handleUpdateLayout}
          onRemoveWidget={handleRemoveWidget}
          onUpdateConfig={updateConfig}
        />
      </main>

      <Suspense fallback={null}>
        {isAddModalOpen && (
          <AddWidgetModal
            isOpen={isAddModalOpen}
            onClose={() => setIsAddModalOpen(false)}
            onAddWidget={handleAddWidget}
            existingWidgets={config.widgets}
          />
        )}
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            config={config}
            onUpdateConfig={updateConfig}
          />
        )}
      </Suspense>
    </div>
  );
};
