import React, { useState } from 'react';
import { WallpaperConfig } from '../types';

interface BackgroundRendererProps {
  config: WallpaperConfig;
}

const FALLBACK_GRADIENT = 'linear-gradient(135deg, #1a1c29 0%, #0d0e15 60%, #06070c 100%)';

export const BackgroundRenderer: React.FC<BackgroundRendererProps> = ({ config }) => {
  const {
    source,
    unsplashUrl,
    customUrl,
    uploadDataUrl,
    solidColor,
    gradient,
    fit,
    position,
    filters,
  } = config;

  const [isReady, setIsReady] = useState(false);

  let bgImage = '';
  let colorBgStyle: React.CSSProperties = { backgroundImage: FALLBACK_GRADIENT };

  switch (source) {
    case 'unsplash':
      bgImage =
        unsplashUrl ||
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1920&q=70';
      break;
    case 'url':
      bgImage = customUrl;
      break;
    case 'upload':
      bgImage = uploadDataUrl;
      break;
    case 'solid':
      colorBgStyle = { backgroundColor: solidColor || '#121214' };
      break;
    case 'gradient':
      colorBgStyle = { backgroundImage: gradient || 'linear-gradient(135deg, #1a1c29 0%, #0d0e15 100%)' };
      break;
    default:
      bgImage = unsplashUrl;
  }

  // Filters are only attached when they differ from the neutral value so the
  // browser can skip full-screen filter passes on the default wallpaper.
  const filterParts: string[] = [];
  if ((filters.blur || 0) > 0) filterParts.push(`blur(${filters.blur}px)`);
  if ((filters.brightness ?? 100) !== 100) filterParts.push(`brightness(${filters.brightness}%)`);
  if ((filters.contrast ?? 100) !== 100) filterParts.push(`contrast(${filters.contrast}%)`);
  if ((filters.saturation ?? 100) !== 100) filterParts.push(`saturate(${filters.saturation}%)`);
  const filterString = filterParts.join(' ');

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Base layer paints immediately: no blank screen while the image loads */}
      <div className="absolute inset-0" style={colorBgStyle} />

      {bgImage ? (
        <img
          key={bgImage}
          src={bgImage}
          alt=""
          aria-hidden="true"
          decoding="async"
          onLoad={() => setIsReady(true)}
          onError={() => setIsReady(false)}
          className="absolute inset-0 w-full h-full transition-opacity duration-700 ease-out scale-[1.02]"
          style={{
            objectFit: fit || 'cover',
            objectPosition: position || 'center',
            opacity: isReady ? (filters.opacity ?? 1) : 0,
            filter: filterString || undefined,
          }}
        />
      ) : null}

      {/* Overlay Layer */}
      {filters.overlayOpacity > 0 && (
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            backgroundColor: filters.overlayColor || '#000000',
            opacity: filters.overlayOpacity,
          }}
        />
      )}

      {/* Vignette Layer */}
      {filters.vignette > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at center, transparent 40%, rgba(0, 0, 0, ${filters.vignette}) 100%)`,
          }}
        />
      )}
    </div>
  );
};
