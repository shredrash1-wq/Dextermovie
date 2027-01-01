import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Languages,
  Layers,
  RefreshCw,
  Server,
  Tv,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import CinemaDirectEmbed from '../components/CinemaDirectEmbed';
import MediaCard from '../components/MediaCard';
import { fetchTitleDetail, resolvePlayerSession } from '../lib/api';
import { buildPlayUrl, navigateTo, useAppLocation } from '../lib/router';
import {
  isFavorited,
  savePlayRecord,
  setPreferredProvider,
  subscribeVaultUpdates,
  toggleFavorite,
} from '../lib/vaultStorage';
import {
  buildProviderUrl,
  getDirectCinemaStreamId,
  normalizePlayerMediaType,
  normalizePlayerProvider,
  PLAYER_PROVIDERS,
} from '../shared/playerSources';
import type {
  MediaDetail,
  MediaSummary,
  PlayerProviderId,
  SeasonDetail,
  StreamingPlatform,
  UserProfile,
} from '../shared/types';
import { isAllowedOnPlatform } from '../shared/vaultCatalog';
import DirectPlayerPage from './DirectPlayerPage';

interface PlayPageProps {
  platform: StreamingPlatform;
  activeProfile: UserProfile;
  onInspect: (item: MediaSummary) => void;
}

export default function PlayPage({ platform, activeProfile, onInspect }: PlayPageProps) {
  const isKids = platform === 'netflix' && activeProfile.isKids;
  const loc = useAppLocation();
  const tmdbId = Number(loc.params.get('tmdbId') || (isKids ? 1022789 : 693134));
  const mediaType = normalizePlayerMediaType(loc.params.get('type'));
  const provider = normalizePlayerProvider(loc.params.get('provider'));
  const season = Math.max(1, Number(loc.params.get('season') || 1));
  const episode = Math.max(1, Number(loc.params.get('episode') || 1));

  const [subLang, setSubLang] = useState<string>(() => loc.params.get('lang') || 'en');
  const [detail, setDetail] = useState<MediaDetail | null>(null);
  const [resolvedTmdbId, setResolvedTmdbId] = useState<number>(tmdbId);
  const [embedUrl, setEmbedUrl] = useState<string>(() =>
    buildProviderUrl({
      provider,
      mediaType,
      tmdbId,
      season,
      episode,
      accentColor: 'f5a623',
      subtitleLang: subLang,
    }),
  );
  const [seasonDetail, setSeasonDetail] = useState<SeasonDetail | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [, setTick] = useState(0);

  const fallbackTitle = loc.params.get('title') || 'Dexterx Feature';
  const fallbackYear = loc.params.get('year') || '';
  const fallbackPoster = loc.params.get('poster') || '';
  const fallbackScore = loc.params.get('score') || '8.0';
  const directStreamId = mediaType === 'movie' ? getDirectCinemaStreamId(tmdbId) : null;

  useEffect(() => {
    setResolvedTmdbId(tmdbId);
  }, [tmdbId]);

  useEffect(() => {
    return subscribeVaultUpdates(() => setTick((t) => t + 1));
  }, []);

  useEffect(() => {
    if (tmdbId < 9000000 || directStreamId) return;
    const queryTitle = (detail?.title || loc.params.get('title') || '').trim();
    if (!queryTitle || queryTitle === 'Dexterx Feature') return;
    const targetYear = (detail?.year || loc.params.get('year') || '').trim();
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const qNorm = norm(queryTitle);
    let cancelled = false;

    fetch(`https://api.bingr.one/api/search?q=${encodeURIComponent(queryTitle)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (cancelled || !payload || !Array.isArray(payload.results)) return;
        const candidates = payload.results.filter((raw: any) => {
          const id = Number(raw?.id);
          if (!Number.isSafeInteger(id) || id <= 0 || id >= 9000000) return false;
          const kind = String(raw?.media_type || raw?.type || 'movie').toLowerCase();
          if (mediaType === 'tv' ? kind !== 'tv' : kind === 'tv' || kind === 'person') return false;
          return true;
        });
        const best =
          candidates.find((raw: any) => {
            const t = norm(String(raw.title || raw.name || ''));
            const y = String(raw.year || raw.release_date || raw.first_air_date || '').slice(0, 4);
            return t === qNorm && (!targetYear || y === targetYear);
          }) ||
          candidates.find((raw: any) => norm(String(raw.title || raw.name || '')) === qNorm) ||
          candidates[0];
        if (best) {
          setResolvedTmdbId(Number(best.id));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [tmdbId, mediaType, detail?.title, detail?.year, loc.params]);

  useEffect(() => {
    // Keep embedUrl instantly synchronized when provider/resolvedTmdbId/season/episode/subLang changes
    setEmbedUrl(
      buildProviderUrl({
        provider,
        mediaType,
        tmdbId: resolvedTmdbId,
        season,
        episode,
        accentColor: 'f5a623',
        subtitleLang: subLang,
      }),
    );
  }, [resolvedTmdbId, mediaType, provider, season, episode, subLang]);

  useEffect(() => {
    let cancelled = false;
    fetchTitleDetail(tmdbId, mediaType, isKids, platform)
      .then((data) => {
        if (!cancelled && data) {
          setDetail(data);
          if (!loc.params.get('lang')) {
            if (data.language === 'hi') {
              setSubLang('hi');
            } else if (data.language === 'ne') {
              setSubLang('ne');
            } else {
              setSubLang('en');
            }
          }
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tmdbId, mediaType, isKids, platform, loc]);

  useEffect(() => {
    if (directStreamId) return;
    let cancelled = false;
    resolvePlayerSession({
      tmdbId: resolvedTmdbId,
      mediaType,
      provider,
      season,
      episode,
    })
      .then((data) => {
        if (!cancelled && data?.seasonDetail) {
          setSeasonDetail(data.seasonDetail);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [resolvedTmdbId, mediaType, provider, season, episode, platform, directStreamId]);

  const title = detail?.title || fallbackTitle;
  const poster = detail?.poster || fallbackPoster;
  const backdrop = detail?.backdrop || poster;
  const year = detail?.year || fallbackYear;
  const score = detail?.score || fallbackScore;

  useEffect(() => {
    if (!tmdbId) return;
    savePlayRecord({
      tmdbId,
      mediaType,
      title,
      poster,
      backdrop,
      year,
      score,
      season,
      episode,
      totalEpisodes: seasonDetail?.episodeCount || detail?.episodes || 1,
      provider,
      progressSeconds: 0,
      durationSeconds: 0,
    });
  }, [
    tmdbId,
    mediaType,
    title,
    poster,
    backdrop,
    year,
    score,
    season,
    episode,
    provider,
    seasonDetail,
    detail,
  ]);

  const switchParams = (next: {
    provider?: PlayerProviderId;
    season?: number;
    episode?: number;
  }) => {
    const nextProvider = next.provider || provider;
    if (next.provider) setPreferredProvider(next.provider);
    navigateTo(
      buildPlayUrl({
        tmdbId,
        mediaType,
        title,
        year,
        poster,
        score,
        season: next.season ?? season,
        episode: next.episode ?? episode,
        provider: nextProvider,
        lang: subLang,
      }),
      true,
    );
  };

  const switchNextWorkingServer = () => {
    const idx = PLAYER_PROVIDERS.findIndex((p) => p.id === provider);
    const nextProvider = PLAYER_PROVIDERS[(idx + 1) % PLAYER_PROVIDERS.length];
    switchParams({ provider: nextProvider.id });
  };

  const saved = isFavorited(mediaType, tmdbId);
  const totalSeasons = detail?.seasons || 1;
  const totalEpisodes = seasonDetail?.episodeCount || 10;
  const safeRecs = (detail?.recommendations || []).filter((r) =>
    isAllowedOnPlatform(r, platform, isKids),
  );
  const isOuterFramed = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return true;
    }
  })();
  const isSandboxSensitiveProvider =
    provider === 'vidfast' || provider === 'vidsrc-buzz' || provider === 'vidsrc-wtf';

  return (
    <div className="w-full px-4 pt-22 pb-10 sm:px-6 lg:px-12 bg-[var(--dx-bg)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-white/20 bg-[var(--dx-surface)] text-white hover:border-white cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-extrabold text-white sm:text-2xl">
              {title}
            </h1>
            <p className="text-xs text-[#b3b3b3] font-mono-num">
              {mediaType === 'tv' ? `Season ${season} · Episode ${episode}` : 'Feature Presentation'}
              {year ? ` · ${year}` : ''}
              {score ? ` · ★ ${score}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 rounded-md border border-[#F8F5EF]/15 bg-[#141218] px-3 h-10 text-xs font-semibold text-[#F8F5EF]">
            <Languages className="h-3.5 w-3.5 text-[#F5A623]" />
            <select
              value={subLang}
              onChange={(e) => setSubLang(e.target.value)}
              aria-label="Audio & Subtitle Language"
              className="bg-transparent text-xs font-semibold text-[#F8F5EF] outline-none cursor-pointer"
            >
              <option value="en" className="bg-[#141218] text-[#F8F5EF]">English (EN)</option>
              <option value="hi" className="bg-[#141218] text-[#F8F5EF]">Hindi (HI)</option>
              <option value="ne" className="bg-[#141218] text-[#F8F5EF]">Nepali (NE)</option>
              <option value="es" className="bg-[#141218] text-[#F8F5EF]">Spanish (ES)</option>
              <option value="fr" className="bg-[#141218] text-[#F8F5EF]">French (FR)</option>
              <option value="ar" className="bg-[#141218] text-[#F8F5EF]">Arabic (AR)</option>
              <option value="ta" className="bg-[#141218] text-[#F8F5EF]">Tamil (TA)</option>
              <option value="te" className="bg-[#141218] text-[#F8F5EF]">Telugu (TE)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-white/20 bg-[var(--dx-surface)] px-3.5 text-xs font-semibold text-white hover:border-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload Stream</span>
          </button>

          <button
            type="button"
            onClick={() => {
              toggleFavorite({
                id: tmdbId,
                mediaType,
                title,
                overview: detail?.overview || '',
                poster,
                backdrop,
                score,
                voteCount: detail?.voteCount || 0,
                year,
                releaseDate: detail?.releaseDate || '',
                runtime: detail?.runtime || null,
                seasons: detail?.seasons || null,
                episodes: detail?.episodes || null,
                genreIds: detail?.genreIds || [],
                genres: detail?.genres || [],
                language: detail?.language || 'en',
                popularity: detail?.popularity || 0,
              });
              setTick((t) => t + 1);
            }}
            className={`inline-flex h-10 items-center gap-2 rounded-[4px] border px-4 text-xs font-semibold transition-colors cursor-pointer ${
              saved
                ? 'border-white bg-white text-black'
                : 'border-white/20 bg-[var(--dx-surface)] text-white hover:border-white'
            }`}
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
            <span>
              {saved
                ? 'Saved'
                : platform === 'crunchyroll'
                  ? 'Watchlist'
                  : platform === 'prime'
                    ? 'My Stuff'
                    : 'My List'}
            </span>
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-[4px] border border-white/15 bg-black shadow-2xl">
        <div className="aspect-video w-full bg-black">
          {directStreamId ? (
            <CinemaDirectEmbed
              videoId={directStreamId}
              title={title}
              poster={backdrop || poster}
              reloadNonce={reloadNonce}
            />
          ) : provider === 'bingr' ? (
            <DirectPlayerPage
              key={`bingr-${resolvedTmdbId}-${mediaType}-${season}-${episode}-${reloadNonce}`}
              tmdbId={resolvedTmdbId}
              mediaType={mediaType}
              season={season}
              episode={episode}
            />
          ) : embedUrl ? (
            <iframe
              key={`${provider}-${embedUrl}-${reloadNonce}`}
              src={embedUrl}
              title={`${title} Stream Player`}
              allowFullScreen
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write"
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--dx-accent)] border-t-transparent" />
            </div>
          )}
        </div>
      </div>

      {directStreamId ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-white/10 bg-[var(--dx-surface)] p-4 sm:p-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
            <Server className="h-4 w-4 text-[#F5A623]" />
            <span>Direct HD Server Active</span>
          </div>
          <span className="font-mono-num text-xs text-[#A8A196]">
            Dexterx Cenima Internal Stream · Full Movie
          </span>
        </div>
      ) : (
      <div className="mt-5 rounded-[4px] border border-white/10 bg-[var(--dx-surface)] p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Server className="h-4 w-4 text-[var(--dx-accent)]" />
              <span>Streaming Servers</span>
            </div>
            <button
              type="button"
              onClick={switchNextWorkingServer}
              className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-white/20 bg-[var(--dx-surface-card)] px-3 text-xs font-semibold text-white transition-colors hover:border-[var(--dx-accent)] hover:text-[var(--dx-accent)] cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Try Next Server</span>
            </button>
            {provider !== 'bingr' && embedUrl && (
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-[#F5A623]/40 bg-[#F5A623]/12 px-3 text-xs font-semibold text-[#F5A623] transition-colors hover:bg-[#F5A623] hover:text-[#0B0A0E]"
              >
                <ExternalLink className="h-3 w-3" />
                <span>Open Without Sandbox</span>
              </a>
            )}
          </div>

          {mediaType === 'tv' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={episode <= 1}
                onClick={() => switchParams({ episode: Math.max(1, episode - 1) })}
                className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-white/20 bg-[var(--dx-surface-card)] px-3 text-xs font-semibold text-white hover:border-white disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev Ep</span>
              </button>
              <button
                type="button"
                disabled={episode >= totalEpisodes}
                onClick={() => switchParams({ episode: episode + 1 })}
                className="inline-flex h-9 items-center gap-1 rounded-[4px] border border-white/20 bg-[var(--dx-surface-card)] px-3 text-xs font-semibold text-white hover:border-white disabled:opacity-40 cursor-pointer"
              >
                <span>Next Ep</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {PLAYER_PROVIDERS.map((p) => {
            const active = p.id === provider;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => switchParams({ provider: p.id })}
                className={`flex flex-col items-start rounded-[4px] border px-4 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--dx-accent)] bg-[var(--dx-accent)] text-white'
                    : 'border-white/15 bg-[var(--dx-surface-card)] text-[#e5e5e5] hover:border-white'
                }`}
              >
                <span className="text-xs font-bold">{p.label}</span>
                <span className={`text-[11px] ${active ? 'text-white/90' : 'text-[#808080]'}`}>
                  {p.tagline}
                </span>
              </button>
            );
          })}
        </div>

        {isOuterFramed && isSandboxSensitiveProvider && embedUrl && (
          <p className="mt-3 rounded-[4px] border border-[#F5A623]/25 bg-[#F5A623]/10 px-3 py-2 text-xs text-[#F8F5EF]/85">
            Running inside a sandboxed preview frame. If this mirror displays &ldquo;Sandbox not
            allowed&rdquo;, click{' '}
            <a
              href={embedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#F5A623] underline underline-offset-2 hover:text-[#FFB84D]"
            >
              Open Without Sandbox
            </a>{' '}
            to launch the movie directly, or switch to CineSrc.
          </p>
        )}
      </div>
      )}

      {mediaType === 'tv' && (
        <div className="mt-6 rounded-[4px] border border-white/10 bg-[var(--dx-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-base font-bold text-white">
              <Tv className="h-4 w-4 text-[var(--dx-accent)]" />
              <span>Episodes</span>
            </div>

            {totalSeasons > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <Layers className="mr-1 h-4 w-4 text-[#808080]" />
                {Array.from({ length: totalSeasons }, (_, i) => i + 1).map((sNum) => (
                  <button
                    key={sNum}
                    type="button"
                    onClick={() => switchParams({ season: sNum, episode: 1 })}
                    className={`rounded-[3px] px-3 py-1.5 text-xs font-semibold font-mono-num transition-colors cursor-pointer ${
                      season === sNum
                        ? 'bg-[var(--dx-accent)] text-white'
                        : 'bg-[var(--dx-surface-elevated)] text-[#b3b3b3] hover:text-white'
                    }`}
                  >
                    S{sNum}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {(seasonDetail?.episodes || []).map((ep) => {
              const isCurrent = ep.episodeNumber === episode;
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => switchParams({ episode: ep.episodeNumber })}
                  className={`flex items-center gap-3 rounded-[4px] border p-2.5 text-left transition-colors cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--dx-accent)] bg-[var(--dx-accent)]/20 text-white'
                      : 'border-white/10 bg-[var(--dx-surface-card)] text-[#e5e5e5] hover:border-white/40'
                  }`}
                >
                  {ep.still && (
                    <img
                      src={ep.still}
                      alt={ep.title}
                      referrerPolicy="no-referrer"
                      className="h-14 w-24 shrink-0 rounded-[2px] object-cover"
                    />
                  )}
                  <div className="min-w-0">
                    <span className="font-mono-num text-xs font-bold text-[var(--dx-accent)]">
                      Episode {ep.episodeNumber}
                    </span>
                    <p className="mt-0.5 line-clamp-1 text-xs font-semibold text-white">
                      {ep.title}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {detail && (
        <div className="mt-8 space-y-8">
          <div className="rounded-[4px] border border-white/10 bg-[var(--dx-surface)] p-6">
            <h2 className="font-display text-lg font-bold text-white">About {detail.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#d2d2d2]">{detail.overview}</p>
            {detail.cast.length > 0 && !isKids && platform !== 'crunchyroll' && (
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {detail.cast.slice(0, 8).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigateTo(`/person/${c.id}`)}
                    className="flex items-center gap-2.5 rounded-[4px] border border-white/10 bg-[var(--dx-surface-card)] p-2 text-left hover:border-white/40 cursor-pointer"
                  >
                    {c.profile ? (
                      <img
                        src={c.profile}
                        alt={c.name}
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-[#333] font-display text-xs font-bold text-white">
                        {c.name.slice(0, 1)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-white">{c.name}</p>
                      {c.character && (
                        <p className="truncate text-[11px] text-[#808080]">{c.character}</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {safeRecs.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-xl font-bold text-white">More Like This</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
                {safeRecs.slice(0, 6).map((rec) => (
                  <MediaCard
                    key={`${rec.mediaType}-${rec.id}`}
                    item={rec}
                    variant="poster"
                    platform={platform}
                    onSelect={onInspect}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
