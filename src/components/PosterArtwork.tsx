import { Film } from 'lucide-react';
import { useEffect, useState } from 'react';

interface PosterArtworkProps {
  src?: string;
  fallbackSrc?: string;
  mediaId?: number;
  mediaType?: 'movie' | 'tv';
  alt: string;
  title?: string;
  subtitle?: string;
  className?: string;
  variant?: 'poster' | 'backdrop';
}

const ARTWORK_CACHE = new Map<string, { poster?: string; backdrop?: string }>();
const ARTWORK_INFLIGHT = new Map<string, Promise<{ poster?: string; backdrop?: string } | null>>();

function fetchRemoteArtwork(mediaType: 'movie' | 'tv', mediaId: number) {
  const key = `${mediaType}:${mediaId}`;
  if (ARTWORK_CACHE.has(key)) return Promise.resolve(ARTWORK_CACHE.get(key) || null);
  const existing = ARTWORK_INFLIGHT.get(key);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(`https://api.bingr.one/api/${mediaType}/${mediaId}`);
      if (!res.ok) return null;
      const raw = await res.json();
      const poster =
        raw?.poster ||
        (raw?.poster_path ? `https://image.tmdb.org/t/p/w500${raw.poster_path}` : undefined);
      const backdrop =
        raw?.backdrop_original ||
        raw?.backdrop ||
        (raw?.backdrop_path
          ? `https://image.tmdb.org/t/p/w1280${raw.backdrop_path}`
          : undefined);
      const entry = { poster, backdrop };
      ARTWORK_CACHE.set(key, entry);
      return entry;
    } catch {
      return null;
    } finally {
      ARTWORK_INFLIGHT.delete(key);
    }
  })();

  ARTWORK_INFLIGHT.set(key, promise);
  return promise;
}

export default function PosterArtwork({
  src,
  fallbackSrc,
  mediaId,
  mediaType,
  alt,
  title,
  subtitle,
  className = '',
  variant = 'poster',
}: PosterArtworkProps) {
  const [hydrated, setHydrated] = useState<{ poster?: string; backdrop?: string } | null>(() => {
    if (mediaId && mediaType) {
      return ARTWORK_CACHE.get(`${mediaType}:${mediaId}`) || null;
    }
    return null;
  });

  const baseCandidates = [src, fallbackSrc].filter((u): u is string => Boolean(u && u.trim()));

  useEffect(() => {
    if (!mediaId || !mediaType || mediaId >= 9000000) return;
    if (baseCandidates.length > 0) return;
    const cached = ARTWORK_CACHE.get(`${mediaType}:${mediaId}`);
    if (cached) {
      setHydrated(cached);
      return;
    }
    let cancelled = false;
    void fetchRemoteArtwork(mediaType, mediaId).then((entry) => {
      if (!cancelled && entry) setHydrated(entry);
    });
    return () => {
      cancelled = true;
    };
  }, [mediaId, mediaType, baseCandidates.length]);

  const hydratedPreferred =
    variant === 'backdrop'
      ? [hydrated?.backdrop, hydrated?.poster]
      : [hydrated?.poster, hydrated?.backdrop];
  const candidates = [...baseCandidates, ...hydratedPreferred].filter(
    (u, idx, arr): u is string => Boolean(u && u.trim()) && arr.indexOf(u) === idx,
  );
  const key = candidates.join('|');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [key]);

  const activeSrc = candidates[attempt];

  if (!activeSrc) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#231F2B] via-[#15121B] to-[#0B0A0E] p-4 text-center ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 28% 20%, rgba(245,166,35,0.45), transparent 65%)',
          }}
        />
        <Film className="relative mb-2 h-7 w-7 text-[#F5A623] opacity-90" />
        {title && (
          <span className="relative line-clamp-2 font-display text-sm font-semibold tracking-tight text-[#F8F5EF]">
            {title}
          </span>
        )}
        {subtitle && (
          <span className="relative mt-1 font-mono-num text-[11px] text-[#A8A196]">{subtitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={variant === 'backdrop' ? 'eager' : 'lazy'}
      onError={() => setAttempt((prev) => prev + 1)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
