import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { Layout } from 'react-grid-layout';
import { WidgetLayoutItem, AppConfig, WidgetType } from '../types';
import { WIDGET_REGISTRY } from '../widgets/registry';
import { X, GripVertical } from 'lucide-react';

interface CanvasGridProps {
  config: AppConfig;
  isCustomizing: boolean;
  onUpdateLayout: (newWidgets: WidgetLayoutItem[]) => void;
  onRemoveWidget: (id: string) => void;
  onUpdateConfig: (updater: (prev: AppConfig) => AppConfig) => void;
}

type WidgetProps = Record<string, unknown>;
type WidgetComponent = React.ComponentType<WidgetProps>;
type GridLayoutComponent = React.ComponentType<Record<string, unknown>>;

// Widgets are memoized once per type so an unrelated config change
// (typing a note, dragging a slider) never re-renders every widget.
const memoizedComponents = new Map<WidgetType, WidgetComponent>();

const getWidgetComponent = (widgetType: WidgetType): WidgetComponent | null => {
  const cached = memoizedComponents.get(widgetType);
  if (cached) return cached;
  const definition = WIDGET_REGISTRY[widgetType];
  if (!definition) return null;
  const Memoized = React.memo(definition.component as React.ComponentType<WidgetProps>);
  memoizedComponents.set(widgetType, Memoized);
  return Memoized;
};

// Mirrors react-grid-layout geometry (margin [16,16], containerPadding 16,
// rowHeight 70) so the pre-load fallback renders identically to the real grid.
const FALLBACK_GRID_STYLE: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(12, 1fr)',
  gridAutoRows: '70px',
  gap: '16px',
  padding: '16px',
  position: 'relative',
};

const hasLocalConfig = (local: Record<string, any> | undefined) =>
  Boolean(local && Object.keys(local).length > 0);

export const CanvasGrid: React.FC<CanvasGridProps> = ({
  config,
  isCustomizing,
  onUpdateLayout,
  onRemoveWidget,
  onUpdateConfig,
}) => {
  // react-grid-layout is only needed for dragging, so it loads as an async
  // chunk after first paint instead of being parsed up front.
  const [GridLayout, setGridLayout] = useState<GridLayoutComponent | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        await Promise.all([
          import('react-grid-layout/css/styles.css'),
          import('react-resizable/css/styles.css'),
        ]);
        const mod = (await import('react-grid-layout')) as any;
        if (!alive) return;
        const RGL = mod.default?.default ?? mod.default ?? mod;
        const WidthProvider = mod.WidthProvider ?? mod.default?.WidthProvider;
        setGridLayout(() => (WidthProvider ? WidthProvider(RGL) : RGL));
      } catch (error) {
        console.error('[Canvas] failed to load grid layout module', error);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const activeWidgets = useMemo(
    () => config.widgets.filter((w) => w.enabled !== false),
    [config.widgets]
  );

  const rglLayout = useMemo<Layout[]>(
    () =>
      activeWidgets.map((w) => ({
        i: w.id,
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        minW: WIDGET_REGISTRY[w.widgetType]?.minW || 2,
        minH: WIDGET_REGISTRY[w.widgetType]?.minH || 1,
      })),
    [activeWidgets]
  );

  const handleLayoutChange = useCallback(
    (newRglLayout: Layout[]) => {
      if (!isCustomizing) return;

      const updatedWidgets = config.widgets.map((widget) => {
        const match = newRglLayout.find((l) => l.i === widget.id);
        if (match) {
          return { ...widget, x: match.x, y: match.y, w: match.w, h: match.h };
        }
        return widget;
      });

      onUpdateLayout(updatedWidgets);
    },
    [isCustomizing, config.widgets, onUpdateLayout]
  );

  const updateQuickLinks = useCallback(
    (items: unknown) => onUpdateConfig((prev) => ({ ...prev, quickLinks: items as AppConfig['quickLinks'] })),
    [onUpdateConfig]
  );
  const updateTodos = useCallback(
    (todos: unknown) => onUpdateConfig((prev) => ({ ...prev, todos: todos as AppConfig['todos'] })),
    [onUpdateConfig]
  );
  const updateNotes = useCallback(
    (notes: string) => onUpdateConfig((prev) => ({ ...prev, notes })),
    [onUpdateConfig]
  );
  const updateFocusText = useCallback(
    (focusText: string) => onUpdateConfig((prev) => ({ ...prev, focusText })),
    [onUpdateConfig]
  );

  const updateMusic = useCallback(
    (patch: Partial<AppConfig['music']>) =>
      onUpdateConfig((prev) => ({ ...prev, music: { ...prev.music, ...patch } })),
    [onUpdateConfig]
  );

  const widgetPropsMap = useMemo(() => {
    const map = new Map<string, WidgetProps>();
    for (const item of activeWidgets) {
      const local = hasLocalConfig(item.config) ? item.config : undefined;
      const shared: WidgetProps = { isCustomizing };
      switch (item.widgetType) {
        case 'clock':
        case 'date':
          map.set(item.id, { config: { ...config.clock, ...local }, ...shared });
          break;
        case 'search':
          map.set(item.id, { config: { ...config.search, ...local }, ...shared });
          break;
        case 'weather':
          map.set(item.id, { config: { ...config.weather, ...local }, ...shared });
          break;
        case 'pomodoro':
          map.set(item.id, { config: { ...config.pomodoro, ...local }, ...shared });
          break;
        case 'countdown':
          map.set(item.id, { config: { ...config.countdown, ...local }, ...shared });
          break;
        case 'greeting':
          map.set(item.id, { customName: config.customGreeting, ...shared });
          break;
        case 'quickLinks':
          map.set(item.id, { items: config.quickLinks, onUpdateItems: updateQuickLinks, ...shared });
          break;
        case 'todo':
          map.set(item.id, { todos: config.todos, onUpdateTodos: updateTodos, ...shared });
          break;
        case 'notes':
          map.set(item.id, { notes: config.notes, onUpdateNotes: updateNotes, ...shared });
          break;
        case 'focus':
        case 'text':
          map.set(item.id, {
            focusText: config.focusText,
            onUpdateFocusText: updateFocusText,
            ...shared,
          });
          break;
        case 'quote':
          map.set(item.id, { quote: config.quote, ...shared });
          break;
        case 'youtubeMusic':
          map.set(item.id, {
            config: { ...config.music, ...local },
            onUpdate: updateMusic,
            ...shared,
          });
          break;
        default:
          map.set(item.id, shared);
          break;
      }
    }
    return map;
  }, [
    activeWidgets,
    isCustomizing,
    config.clock,
    config.search,
    config.weather,
    config.pomodoro,
    config.countdown,
    config.customGreeting,
    config.quickLinks,
    config.todos,
    config.notes,
    config.focusText,
    config.quote,
    config.music,
    updateMusic,
    updateQuickLinks,
    updateTodos,
    updateNotes,
    updateFocusText,
  ]);

  const styleMode = config.appearance.widgetStyle || 'glass';
  const cornerRadius = config.appearance.cornerRadius ?? 16;
  const widgetOpacity = config.appearance.widgetOpacity ?? 0.95;

  const widgetStyleClasses =
    styleMode === 'minimal'
      ? 'bg-transparent border border-transparent shadow-none'
      : styleMode === 'soft'
        ? 'bg-transparent border border-white/6 shadow-none'
        : styleMode === 'flat'
          ? 'bg-transparent border border-white/6 shadow-none'
          : 'bg-transparent border border-white/8 shadow-none';

  const renderWidget = (item: WidgetLayoutItem) => {
    const definition = WIDGET_REGISTRY[item.widgetType];
    const Component = getWidgetComponent(item.widgetType);
    if (!definition || !Component) return null;

    const props = widgetPropsMap.get(item.id) ?? { isCustomizing };

    return (
      <div
        key={item.id}
        className={`group relative overflow-hidden flex flex-col transition-[background-color,border-color,box-shadow,opacity] duration-200 ${widgetStyleClasses} ${
          isCustomizing
            ? 'ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-black/20 cursor-move'
            : ''
        }`}
        style={{ borderRadius: `${cornerRadius}px`, opacity: widgetOpacity }}
      >
        {isCustomizing && (
          <div className="absolute inset-x-0 top-0 h-8 bg-[var(--accent)]/30 border-b border-white/20 z-20 flex items-center justify-between px-3 select-none">
            <div className="widget-drag-handle flex items-center gap-1.5 text-xs font-semibold text-white cursor-grab active:cursor-grabbing">
              <GripVertical className="w-4 h-4 text-white/80" />
              <span>{definition.name}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveWidget(item.id);
              }}
              className="p-1 hover:bg-red-500/80 text-white/80 hover:text-white rounded-md transition-colors"
              title="Remove Widget"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className={`w-full h-full flex-1 ${isCustomizing ? 'pt-8' : ''}`}>
          <Component {...props} />
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100vh-100px)]">
      {GridLayout ? (
        <GridLayout
          className="layout min-h-[600px]"
          layout={rglLayout}
          cols={12}
          rowHeight={70}
          margin={[16, 16]}
          isDraggable={isCustomizing}
          isResizable={isCustomizing}
          draggableHandle=".widget-drag-handle"
          onLayoutChange={handleLayoutChange}
          compactType={null}
          preventCollision={false}
        >
          {activeWidgets.map(renderWidget)}
        </GridLayout>
      ) : (
        <div className="layout min-h-[600px]" style={FALLBACK_GRID_STYLE}>
          {activeWidgets.map(renderWidget)}
        </div>
      )}
    </div>
  );
};
