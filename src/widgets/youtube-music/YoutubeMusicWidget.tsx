import React, { useEffect, useRef, useState } from 'react';
import { Music, Play, Pause, SkipBack, SkipForward, AlertTriangle } from 'lucide-react';
import { MusicConfig } from '../../types';

interface YoutubeMusicWidgetProps {
  config?: MusicConfig;
  onUpdate?: (patch: Partial<MusicConfig>) => void;
  isCustomizing?: boolean;
}

type Mode = 'api' | 'embed';

const buildEmbedSrc = (music: MusicConfig, mode: Mode) => {
  const parts = [
    `controls=${mode === 'api' ? 0 : 1}`,
    'playsinline=1',
    'rel=0',
    'modestbranding=1',
  ];
  if (mode === 'api') {
    parts.push('enablejsapi=1');
    parts.push(`origin=${encodeURIComponent(window.location.origin)}`);
  }
  const qs = parts.join('&');
  if (music.videoId) return `https://www.youtube.com/embed/${music.videoId}?${qs}`;
  if (music.listId)
    return `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(music.listId)}&${qs}`;
  return '';
};

const errorLabel = (code: number): string => {
  if (code === 153) return 'Playback blocked — missing YouTube permission';
  if (code === 100 || code === 150 || code === 152) return "This video can't be embedded";
  if (code === 2 || code === 5 || code === 101) return 'Video unavailable';
  return `Playback error (${code})`;
};

export const YoutubeMusicWidget: React.FC<YoutubeMusicWidgetProps> = ({
  config,
  onUpdate,
  isCustomizing,
}) => {
  const music: MusicConfig = config ?? { url: '', videoId: '', title: '', autoplay: false, loop: true };
  const hasTrack = Boolean(music.videoId || music.listId);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const gotMessageRef = useRef(false);
  const playheadRef = useRef({ time: 0, at: 0 });
  const retriedRef = useRef(false);

  const [mode, setMode] = useState<Mode>('api');
  const [handshake, setHandshake] = useState(false);
  const [loadCount, setLoadCount] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [errorCode, setErrorCode] = useState<number | null>(null);
  const [coverBroken, setCoverBroken] = useState(false);
  const [duration, setDuration] = useState(0);
  const [displayTime, setDisplayTime] = useState(0);
  const [retryToken, setRetryToken] = useState(0);

  const send = (func: string, args: unknown[] = []) => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    } catch {
      /* ignore */
    }
  };

  const handshakeOnce = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: 'listening', id: 1 }),
        '*'
      );
    } catch {
      /* ignore */
    }
  };

  // message channel with the YouTube iframe
  useEffect(() => {
    if (!hasTrack || mode !== 'api') return;

    const onMessage = (e: MessageEvent) => {
      if (typeof e.data !== 'string' || !/youtube/i.test(e.origin)) return;
      let data: { event?: string; info?: Record<string, unknown> };
      try {
        data = JSON.parse(e.data);
      } catch {
        return;
      }
      if (!data || typeof data.event !== 'string') return;
      gotMessageRef.current = true;

      if (data.event === 'onReady' || data.event === 'initialDelivery') {
        setHandshake(true);
        setErrorCode(null);
        if (music.autoplay) send('playVideo');
      } else if (data.event === 'onError' && typeof data.info === 'number') {
        setErrorCode(data.info);
        // 153 = no Referer yet (extension just updated, referer rule not active).
        // One delayed remount gives the declarativeNetRequest rule time to apply.
        if (data.info === 153 && !retriedRef.current) {
          retriedRef.current = true;
          window.setTimeout(() => {
            gotMessageRef.current = false;
            setErrorCode(null);
            setRetryToken((t) => t + 1);
          }, 1500);
        }
      } else if (data.event === 'infoDelivery' && data.info) {
        const info = data.info;
        if (typeof info.playerState === 'number') {
          setPlaying(info.playerState === 1);
          if (info.playerState === 0 && music.loop) send('playVideo');
        }
        if (typeof info.currentTime === 'number') {
          playheadRef.current = { time: info.currentTime, at: performance.now() };
        }
        if (typeof info.duration === 'number' && info.duration > 0) setDuration(info.duration);
        const title = (info.videoData as { title?: string } | undefined)?.title;
        if (!music.title && typeof title === 'string' && title.trim() && onUpdate) {
          onUpdate({ title: title.trim() });
        }
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [hasTrack, mode, music.autoplay, music.loop, music.title, onUpdate]);

  // kick off the handshake once the iframe is in the DOM (player waits for the parent)
  useEffect(() => {
    if (!hasTrack || mode !== 'api') return;
    handshakeOnce();
    const t = window.setTimeout(handshakeOnce, 600);
    return () => window.clearTimeout(t);
  }, [hasTrack, mode, music.videoId, music.listId, retryToken, loadCount]);

  // fallback: if the player never talks back, use a plain embed with native controls
  useEffect(() => {
    if (!hasTrack || mode !== 'api') return;
    const t = window.setTimeout(() => {
      if (!gotMessageRef.current) setMode('embed');
    }, loadCount > 0 ? 4000 : 7000);
    return () => window.clearTimeout(t);
  }, [hasTrack, mode, music.videoId, music.listId, retryToken, loadCount]);

  // local playhead estimation: deliveries can be sparse, so interpolate while playing
  useEffect(() => {
    if (!handshake) return;
    const id = window.setInterval(() => {
      const { time, at } = playheadRef.current;
      setDisplayTime(playing ? time + (performance.now() - at) / 1000 : time);
      if (playing) send('getCurrentTime');
    }, 500);
    return () => window.clearInterval(id);
  }, [handshake, playing]);

  // reset when the track changes
  useEffect(() => {
    setPlaying(false);
    setDuration(0);
    setDisplayTime(0);
    setCoverBroken(false);
    setErrorCode(null);
    setMode('api');
    setHandshake(false);
    setLoadCount(0);
    retriedRef.current = false;
    playheadRef.current = { time: 0, at: 0 };
  }, [music.videoId, music.listId]);

  if (!hasTrack) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-white select-none p-4 text-center">
        <Music className="w-7 h-7 text-white/50" />
        <p className="text-sm font-semibold text-white/85">No song set</p>
        <p className="text-xs text-white/55 leading-relaxed">
          Paste a YouTube / YouTube Music link in Settings → Music
        </p>
      </div>
    );
  }

  const src = buildEmbedSrc(music, mode);
  const cover = music.videoId
    ? `https://i.ytimg.com/vi/${music.videoId}/${coverBroken ? 'mqdefault' : 'hq720'}.jpg`
    : '';
  const showProgress = duration > 0;
  const progressPct = showProgress ? Math.min(100, (displayTime / duration) * 100) : 0;
  const title = music.title.trim() || 'Untitled';
  const watchUrl = music.url || `https://www.youtube.com/watch?v=${music.videoId}`;

  const togglePlay = () => {
    if (mode === 'api' && handshake) send(playing ? 'pauseVideo' : 'playVideo');
  };

  return (
    <div className="relative h-full w-full overflow-hidden select-none">
      {/* player layer */}
      <iframe
        ref={iframeRef}
        key={`${mode}-${music.videoId}-${music.listId ?? ''}-${retryToken}`}
        src={src}
        title="YouTube Music player"
        onLoad={() => setLoadCount((c) => c + 1)}
        className={`absolute inset-0 w-full h-full border-0 ${
          mode === 'api' ? 'opacity-0 pointer-events-none' : ''
        }`}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />

      {/* custom mini player UI (api mode only) */}
      {mode === 'api' && (
        <div className="absolute inset-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/60 to-black/30">
          {cover && (
            <img
              src={cover}
              alt=""
              onError={() => setCoverBroken(true)}
              className="absolute inset-0 w-full h-full object-cover opacity-40"
              draggable={false}
            />
          )}
          <div className="relative flex items-center gap-3 p-3 sm:p-4 min-w-0">
            {cover && (
              <img
                src={cover}
                alt=""
                onError={() => setCoverBroken(true)}
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-white/15 shrink-0"
                draggable={false}
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/55 flex items-center gap-1">
                {errorCode ? (
                  <>
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                    <span className="text-amber-300 normal-case tracking-normal">
                      {errorLabel(errorCode)}
                    </span>
                  </>
                ) : (
                  'YouTube Music'
                )}
              </div>
              <div className="text-sm font-medium text-white truncate" title={title}>
                {title}
              </div>
              {errorCode && (
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-blue-300 hover:text-blue-200 underline underline-offset-2"
                >
                  Open on YouTube
                </a>
              )}
            </div>
            <div
              className={`flex items-center gap-1.5 shrink-0 ${isCustomizing ? 'pointer-events-none' : ''}`}
            >
              {music.listId && (
                <>
                  <button
                    onClick={() => send('previousVideo')}
                    className="w-8 h-8 rounded-full text-white/75 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors"
                    aria-label="Previous"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => send('nextVideo')}
                    className="w-8 h-8 rounded-full text-white/75 hover:text-white hover:bg-white/15 flex items-center justify-center transition-colors"
                    aria-label="Next"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                onClick={togglePlay}
                className="w-10 h-10 rounded-full bg-white text-black hover:scale-105 active:scale-95 flex items-center justify-center transition-transform shadow-lg"
                aria-label={playing ? 'Pause' : 'Play'}
              >
                {playing ? (
                  <Pause className="w-4.5 h-4.5" />
                ) : (
                  <Play className="w-4.5 h-4.5 translate-x-[1px]" />
                )}
              </button>
            </div>
          </div>
          <div className="px-3 sm:px-4 pb-3 sm:pb-4">
            <div className="h-1 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-white/90 rounded-full transition-[width] duration-500 ease-linear"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
