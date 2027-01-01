import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface CinemaDirectEmbedProps {
  videoId: string;
  title: string;
  poster?: string;
  reloadNonce?: number;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  destroy: () => void;
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          host?: string;
          videoId: string;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YTPlayerInstance }) => void;
            onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
          };
        },
      ) => YTPlayerInstance;
      PlayerState?: {
        ENDED: number;
        PLAYING: number;
        PAUSED: number;
        BUFFERING: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadIframePlayerApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT?.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<void>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousReady) previousReady();
      resolve();
    };

    const existing = document.querySelector('script[data-dx-media-api="1"]');
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.dataset.dxMediaApi = '1';
      document.head.appendChild(script);
    }

    const fallbackPoll = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(fallbackPoll);
        resolve();
      }
    }, 150);
    window.setTimeout(() => window.clearInterval(fallbackPoll), 10000);
  });

  return ytApiPromise;
}

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function CinemaDirectEmbed({
  videoId,
  title,
  poster,
  reloadNonce = 0,
}: CinemaDirectEmbedProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const hideTimerRef = useRef<number | null>(null);

  const [ready, setReady] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const scheduleHideControls = () => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setShowControls(true);
    hideTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
    }, 2800);
  };

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setHasStarted(false);
    setIsPlaying(false);
    setIsBuffering(true);
    setCurrentTime(0);
    setDuration(0);

    loadIframePlayerApi().then(() => {
      if (cancelled || !mountRef.current || !window.YT?.Player) return;

      mountRef.current.innerHTML = '';
      const hostEl = document.createElement('div');
      hostEl.className = 'h-full w-full';
      mountRef.current.appendChild(hostEl);

      const player = new window.YT.Player(hostEl, {
        host: 'https://www.youtube-nocookie.com',
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          iv_load_policy: 3,
          cc_load_policy: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;
            playerRef.current = event.target;
            setReady(true);
            setIsBuffering(false);
            const dur = event.target.getDuration?.() || 0;
            if (dur > 0) setDuration(dur);
            try {
              event.target.playVideo();
            } catch {
              /* autoplay may require user click */
            }
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const state = event.data;
            if (state === 1) {
              setHasStarted(true);
              setIsPlaying(true);
              setIsBuffering(false);
              const dur = event.target.getDuration?.() || 0;
              if (dur > 0) setDuration(dur);
              scheduleHideControls();
            } else if (state === 2) {
              setIsPlaying(false);
              setIsBuffering(false);
              setShowControls(true);
            } else if (state === 3) {
              setIsBuffering(true);
            } else if (state === 0) {
              setIsPlaying(false);
              setIsBuffering(false);
              setShowControls(true);
            }
          },
        },
      });
      playerRef.current = player;
    });

    return () => {
      cancelled = true;
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          /* ignore */
        }
        playerRef.current = null;
      }
    };
  }, [videoId, reloadNonce]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || !ready) return;
      try {
        const t = p.getCurrentTime?.() || 0;
        const d = p.getDuration?.() || 0;
        setCurrentTime(t);
        if (d > 0) setDuration(d);
      } catch {
        /* ignore */
      }
    }, 350);
    return () => window.clearInterval(timer);
  }, [ready]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isPlaying) {
        p.pauseVideo();
      } else {
        setHasStarted(true);
        p.playVideo();
      }
    } catch {
      /* ignore */
    }
    scheduleHideControls();
  };

  const skipBy = (delta: number) => {
    const p = playerRef.current;
    if (!p) return;
    const next = Math.max(0, Math.min(duration || Number.MAX_SAFE_INTEGER, currentTime + delta));
    try {
      p.seekTo(next, true);
      setCurrentTime(next);
    } catch {
      /* ignore */
    }
    scheduleHideControls();
  };

  const handleSeek = (val: number) => {
    const p = playerRef.current;
    if (!p) return;
    try {
      p.seekTo(val, true);
      setCurrentTime(val);
    } catch {
      /* ignore */
    }
    scheduleHideControls();
  };

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    try {
      if (muted) {
        p.unMute();
        setMuted(false);
        if (volume === 0) {
          p.setVolume(80);
          setVolume(80);
        }
      } else {
        p.mute();
        setMuted(true);
      }
    } catch {
      /* ignore */
    }
    scheduleHideControls();
  };

  const handleVolumeChange = (val: number) => {
    const p = playerRef.current;
    setVolume(val);
    if (!p) return;
    try {
      if (val === 0) {
        p.mute();
        setMuted(true);
      } else {
        p.unMute();
        p.setVolume(val);
        setMuted(false);
      }
    } catch {
      /* ignore */
    }
    scheduleHideControls();
  };

  const toggleFullscreen = () => {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen().catch(() => {});
    }
    scheduleHideControls();
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={wrapperRef}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      className="group relative h-full w-full select-none overflow-hidden bg-[#0B0A0E]"
      aria-label={`${title} Direct Cinema Player`}
    >
      {/* Underlying Direct Media Surface */}
      <div
        ref={mountRef}
        className="pointer-events-none absolute -top-[14%] -bottom-[14%] left-0 right-0 h-[128%] w-full"
      />

      {/* Poster cover before first frame plays */}
      {!hasStarted && poster && (
        <img
          src={poster}
          alt={title}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
      )}

      {/* Subtle cinema masks while paused so frame stays clean */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0B0A0E] via-[#0B0A0E]/85 to-transparent transition-opacity duration-200 ${
          !isPlaying || showControls ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B0A0E] via-[#0B0A0E]/85 to-transparent transition-opacity duration-200 ${
          !isPlaying || showControls ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Clickable Playback Shield (keeps playback inside Dexterx Cenima) */}
      <button
        type="button"
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
        className="absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-transparent focus:outline-none"
      >
        {isBuffering && (
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#F5A623] border-t-transparent" />
        )}
        {!isPlaying && !isBuffering && (
          <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F5A623] text-[#0B0A0E] shadow-[0_14px_45px_rgba(245,166,35,0.45)] transition-transform hover:scale-105">
            <Play className="ml-1 h-9 w-9 fill-current" />
          </span>
        )}
      </button>

      {/* Top Title Bar */}
      <div
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 transition-opacity duration-200 ${
          !isPlaying || showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="min-w-0">
          <p className="font-mono-num text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F5A623]">
            Dexterx Direct Cinema · HD
          </p>
          <p className="truncate font-display text-sm font-semibold text-[#F8F5EF] sm:text-base">
            {title}
          </p>
        </div>
      </div>

      {/* Custom Bottom Cinema Controls */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`absolute inset-x-0 bottom-0 z-20 px-4 pb-3 pt-6 transition-opacity duration-200 sm:px-5 sm:pb-4 ${
          !isPlaying || showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        {/* Amber Seek Bar */}
        <div className="relative mb-2.5 flex items-center">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F8F5EF]/20">
            <div
              className="h-full rounded-full bg-[#F5A623] transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(duration, 1)}
            step={1}
            value={Math.min(currentTime, Math.max(duration, 1))}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Seek timeline"
            className="absolute inset-0 h-4 w-full cursor-pointer opacity-0"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#F5A623] text-[#0B0A0E] transition-colors hover:bg-[#FFB84D]"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => skipBy(-10)}
              aria-label="Back 10 seconds"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F8F5EF]/85 hover:bg-white/10 hover:text-[#F8F5EF]"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => skipBy(10)}
              aria-label="Forward 10 seconds"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F8F5EF]/85 hover:bg-white/10 hover:text-[#F8F5EF]"
            >
              <RotateCw className="h-4 w-4" />
            </button>

            <span className="font-mono-num text-xs text-[#F8F5EF]/85">
              {formatClock(currentTime)}
              {duration > 0 ? ` / ${formatClock(duration)}` : ''}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F8F5EF]/85 hover:bg-white/10"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Volume"
                className="h-1 w-20 cursor-pointer accent-[#F5A623]"
              />
            </div>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F8F5EF]/85 hover:bg-white/10 sm:hidden"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#F8F5EF]/85 hover:bg-white/10 hover:text-[#F8F5EF]"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
