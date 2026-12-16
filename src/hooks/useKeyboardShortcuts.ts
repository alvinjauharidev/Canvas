import { useEffect } from 'react';

interface ShortcutOptions {
  enabled: boolean;
  onFocusSearch?: () => void;
  onToggleCustomize?: () => void;
  onExitCustomize?: () => void;
  isCustomizing?: boolean;
}

export const useKeyboardShortcuts = ({
  enabled,
  onFocusSearch,
  onToggleCustomize,
  onExitCustomize,
  isCustomizing,
}: ShortcutOptions) => {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts if target is input, textarea, or contentEditable
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        if (e.key === 'Escape') {
          target.blur();
        }
        return;
      }

      if (e.key === '/' && onFocusSearch) {
        e.preventDefault();
        onFocusSearch();
      } else if ((e.key === 'e' || e.key === 'E') && onToggleCustomize) {
        e.preventDefault();
        onToggleCustomize();
      } else if (e.key === 'Escape') {
        if (isCustomizing && onExitCustomize) {
          e.preventDefault();
          onExitCustomize();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, onFocusSearch, onToggleCustomize, onExitCustomize, isCustomizing]);
};
