import { FontOption } from '../types';

export const FONT_STYLESHEET_URL =
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Plus+Jakarta+Sans:wght@400;600;700&family=Space+Grotesk:wght@400;600&display=swap';

const SYSTEM_STACK =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif';

export const FONT_STACKS: Record<FontOption, string> = {
  system: SYSTEM_STACK,
  inter: `"Inter", ${SYSTEM_STACK}`,
  geist: `"Geist", "Inter", ${SYSTEM_STACK}`,
  jakarta: `"Plus Jakarta Sans", "Inter", ${SYSTEM_STACK}`,
  mono: `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`,
  space: `"Space Grotesk", "Inter", ${SYSTEM_STACK}`,
};

// Web fonts stay on the CDN but are loaded asynchronously so they never
// block first paint of the new tab page.
export const injectFontStylesheet = (): void => {
  if (document.querySelector('link[data-canvas-fonts]')) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONT_STYLESHEET_URL;
  link.setAttribute('data-canvas-fonts', '');
  document.head.appendChild(link);
};
