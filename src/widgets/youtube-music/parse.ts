export interface ParsedYoutube {
  videoId?: string;
  listId?: string;
}

export const isValidVideoId = (id: string) => /^[A-Za-z0-9_-]{11}$/.test(id);

export function parseYoutubeUrl(raw: string): ParsedYoutube | null {
  const input = (raw || '').trim();
  if (!input) return null;

  if (isValidVideoId(input)) return { videoId: input };

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./i, '').toLowerCase();

  if (host === 'youtu.be') {
    const id = url.pathname.split('/')[1] || '';
    const list = url.searchParams.get('list') || undefined;
    if (isValidVideoId(id)) return { videoId: id, listId: list };
    return list ? { listId: list } : null;
  }

  const ytHosts = ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtube-nocookie.com'];
  if (ytHosts.includes(host)) {
    const list = url.searchParams.get('list') || undefined;
    let id = url.searchParams.get('v') || '';
    if (!id && /^\/shorts\//.test(url.pathname)) id = url.pathname.split('/')[2] || '';
    if (isValidVideoId(id)) return { videoId: id, listId: list };
    if (list) return { listId: list };
    return null;
  }

  return null;
}
