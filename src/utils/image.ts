const MAX_EDGE = 1920;
const QUALITY = 0.82;

/**
 * Uploaded wallpapers are downscaled and re-encoded before they are stored so
 * a large photo can never blow the chrome.storage quota (which would silently
 * stop all settings from persisting).
 */
export const optimizeWallpaper = (dataUrl: string): Promise<string> =>
  new Promise((resolve) => {
    if (!dataUrl.startsWith('data:image')) {
      resolve(dataUrl);
      return;
    }

    const image = new Image();
    image.onload = () => {
      try {
        const longest = Math.max(image.width, image.height);
        const scale = Math.min(1, MAX_EDGE / longest);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));

        const context = canvas.getContext('2d');
        if (!context) {
          resolve(dataUrl);
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const encoded = canvas.toDataURL('image/jpeg', QUALITY);
        // Keep the original if compression did not actually help.
        resolve(encoded.length < dataUrl.length ? encoded : dataUrl);
      } catch {
        resolve(dataUrl);
      }
    };
    image.onerror = () => resolve(dataUrl);
    image.src = dataUrl;
  });
