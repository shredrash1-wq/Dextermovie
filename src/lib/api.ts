import { getPlatformCategories } from '../shared/curatedCategories';
import {
  buildProviderUrl,
  getPlayerProvider,
  normalizePlayerMediaType,
  PLAYER_PROVIDERS,
} from '../shared/playerSources';
import type {
  MediaDetail,
  MediaSummary,
  MediaType,
  PersonResult,
  PlayerProviderId,
  SeasonDetail,
  SportMatch,
  StreamingPlatform,
  WorldChannel,
} from '../shared/types';
import {
  CRICKET_ENGLISH_STREAMS,
  CRICKET_HINDI_STREAMS,
  FOOTBALL_ENGLISH_STREAMS,
  FOOTBALL_HINDI_STREAMS,
  VERIFIED_LIVE_SPORTS_CHANNELS,
} from '../shared/sportsCatalog';
import { parseEspnHeaderEvents } from '../shared/sportsFeedParser';
import {
  getAllVaultItems,
  getHeroVaultItems,
  getVaultDetail,
  getVaultPerson,
  isAllowedOnPlatform,
  queryVaultDiscover,
  searchVaultCatalog,
} from '../shared/vaultCatalog';
import { getActivePlatform, PLATFORM_THEMES } from './platform';

async function fetchApiJson<T>(url: string, timeoutMs = 12000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function enforcePlatformList(
  items: MediaSummary[],
  platform: StreamingPlatform,
  kidsOnly: boolean,
): MediaSummary[] {
  return items.filter((item) => isAllowedOnPlatform(item, platform, kidsOnly));
}

export async function fetchHeroTitles(
  kidsOnly = false,
  platform: StreamingPlatform = getActivePlatform(),
): Promise<MediaSummary[]> {
  const data = await fetchApiJson<{ results?: MediaSummary[] }>(
    `/api/tmdb/hero?platform=${platform}&kids=${kidsOnly ? '1' : '0'}`,
  );
  if (data && Array.isArray(data.results)) {
    const filtered = enforcePlatformList(data.results, platform, kidsOnly);
    if (filtered.length > 0) return filtered;
  }
  return getHeroVaultItems(kidsOnly, platform);
}

export async function fetchHomeFeed(
  kidsOnly = false,
  platform: StreamingPlatform = getActivePlatform(),
): Promise<{
  hero: MediaSummary[];
  rails: Record<string, MediaSummary[]>;
  allSeed: MediaSummary[];
}> {
  const data = await fetchApiJson<{
    hero?: MediaSummary[];
    rails?: Record<string, MediaSummary[]>;
    allSeed?: MediaSummary[];
  }>(`/api/tmdb/home-feed?platform=${platform}&kids=${kidsOnly ? '1' : '0'}`, 16000);

  if (data && data.rails && Object.keys(data.rails).length > 0) {
    const safeRails: Record<string, MediaSummary[]> = {};
    for (const [slug, list] of Object.entries(data.rails)) {
      safeRails[slug] = enforcePlatformList(Array.isArray(list) ? list : [], platform, kidsOnly);
    }
    const hero = enforcePlatformList(data.hero || [], platform, kidsOnly);
    const allSeed = enforcePlatformList(data.allSeed || [], platform, kidsOnly);
    return {
      hero: hero.length > 0 ? hero : getHeroVaultItems(kidsOnly, platform),
      rails: safeRails,
      allSeed:
        allSeed.length > 0
          ? allSeed
          : enforcePlatformList(getAllVaultItems(), platform, kidsOnly),
    };
  }

  const { top, curated } = getPlatformCategories(platform, kidsOnly);
  const cats = [...top, ...curated];
  const fallbackRails: Record<string, MediaSummary[]> = {};
  for (const cat of cats) {
    const qs = new URLSearchParams({
      media: cat.mediaType,
      curatedSlug: cat.slug,
      platform,
      ...(kidsOnly ? { kids: '1' } : {}),
      ...cat.query,
    });
    fallbackRails[cat.slug] = enforcePlatformList(queryVaultDiscover(qs).list, platform, kidsOnly);
  }

  return {
    hero: getHeroVaultItems(kidsOnly, platform),
    rails: fallbackRails,
    allSeed: enforcePlatformList(getAllVaultItems(), platform, kidsOnly),
  };
}

export async function fetchDiscoverTitles(
  params: URLSearchParams,
  kidsOnly = false,
  platform: StreamingPlatform = getActivePlatform(),
): Promise<{
  list: MediaSummary[];
  page: number;
  total_pages: number;
  total_results: number;
}> {
  const effectiveParams = new URLSearchParams(params);
  effectiveParams.set('platform', platform);
  if (kidsOnly && platform === 'netflix') {
    effectiveParams.set('kids', '1');
  }

  const data = await fetchApiJson<{
    list?: MediaSummary[];
    page?: number;
    total_pages?: number;
    total_results?: number;
  }>(`/api/tmdb/discover?${effectiveParams.toString()}`);

  if (data && Array.isArray(data.list)) {
    const filteredList = enforcePlatformList(data.list, platform, kidsOnly);
    const hasStrictUserFilters = Boolean(
      effectiveParams.get('genres') ||
        (effectiveParams.get('ratingMin') && Number(effectiveParams.get('ratingMin')) > 0) ||
        (effectiveParams.get('yearMin') && Number(effectiveParams.get('yearMin')) > 1995),
    );
    if (filteredList.length > 0 || hasStrictUserFilters) {
      return {
        list: filteredList,
        page: Number(data.page || 1),
        total_pages: Number(data.total_pages || 1),
        total_results: Number(data.total_results || filteredList.length),
      };
    }
  }

  return queryVaultDiscover(effectiveParams);
}

export async function fetchSearchTitles(
  query: string,
  kidsOnly = false,
  platform: StreamingPlatform = getActivePlatform(),
): Promise<{
  results: MediaSummary[];
  people: PersonResult[];
}> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: [], people: [] };
  }

  const data = await fetchApiJson<{
    results?: MediaSummary[];
    people?: PersonResult[];
  }>(
    `/api/tmdb/search?q=${encodeURIComponent(trimmed)}&platform=${platform}&kids=${kidsOnly ? '1' : '0'}`,
  );

  const vault = searchVaultCatalog(trimmed, kidsOnly, platform);
  if (data && (Array.isArray(data.results) || Array.isArray(data.people))) {
    const apiResults = enforcePlatformList(
      Array.isArray(data.results) ? data.results : [],
      platform,
      kidsOnly,
    );
    const results = apiResults.length > 0 ? apiResults : vault.results;
    const people =
      kidsOnly || platform === 'crunchyroll'
        ? []
        : Array.isArray(data.people) && data.people.length > 0
          ? data.people
          : vault.people;
    return { results, people };
  }

  return vault;
}

const CLIENT_SUMMARY_CACHE = new Map<string, MediaSummary>();

function rememberClientSummaries(items: MediaSummary[]) {
  for (const item of items) {
    if (CLIENT_SUMMARY_CACHE.size >= 3000) {
      const firstKey = CLIENT_SUMMARY_CACHE.keys().next().value;
      if (firstKey) CLIENT_SUMMARY_CACHE.delete(firstKey);
    }
    CLIENT_SUMMARY_CACHE.set(`${item.mediaType}:${item.id}`, item);
  }
}

export async function fetchTitleDetail(
  tmdbId: number,
  mediaType: MediaType,
  kidsOnly = false,
  platform: StreamingPlatform = getActivePlatform(),
): Promise<MediaDetail | null> {
  const data = await fetchApiJson<{ detail?: MediaDetail }>(
    `/api/tmdb/detail?tmdbId=${tmdbId}&mediaType=${mediaType}&platform=${platform}&kids=${kidsOnly ? '1' : '0'}`,
  );
  if (data?.detail) {
    return {
      ...data.detail,
      recommendations: enforcePlatformList(data.detail.recommendations || [], platform, kidsOnly),
    };
  }
  const vaultDetail = getVaultDetail(tmdbId, mediaType);
  if (vaultDetail) {
    return {
      ...vaultDetail,
      recommendations: enforcePlatformList(vaultDetail.recommendations || [], platform, kidsOnly),
    };
  }
  const cachedSummary = CLIENT_SUMMARY_CACHE.get(`${mediaType}:${tmdbId}`);
  if (cachedSummary) {
    const recs = getAllVaultItems()
      .filter(
        (v) =>
          v.id !== tmdbId &&
          v.mediaType === mediaType &&
          v.genreIds.some((gid) => cachedSummary.genreIds.includes(gid)),
      )
      .slice(0, 8);
    return {
      ...cachedSummary,
      imdbId: '',
      contentRating: mediaType === 'tv' ? 'TV-14' : 'PG-13',
      directors: [],
      cast: [],
      recommendations: enforcePlatformList(recs, platform, kidsOnly),
    };
  }
  return null;
}

export async function fetchPersonDetail(personId: number): Promise<PersonResult | null> {
  const data = await fetchApiJson<{ person?: PersonResult }>(`/api/tmdb/person/${personId}`);
  if (data?.person) return data.person;
  return getVaultPerson(personId);
}

export async function resolvePlayerSession(opts: {
  tmdbId: number;
  mediaType: MediaType;
  provider: PlayerProviderId;
  season: number;
  episode: number;
}): Promise<{
  embedUrl: string;
  seasonDetail: SeasonDetail | null;
  episodeCount: number;
}> {
  const normalizedType = normalizePlayerMediaType(opts.mediaType);
  const prov = getPlayerProvider(opts.provider);
  const accentColor = PLATFORM_THEMES[getActivePlatform()].accentHexNoHash;
  const qs = new URLSearchParams({
    tmdbId: String(opts.tmdbId),
    type: normalizedType,
    provider: prov.id,
    season: String(opts.season),
    episode: String(opts.episode),
    color: accentColor,
  });

  const data = await fetchApiJson<{
    embedUrl?: string;
    seasonDetail?: SeasonDetail | null;
    episodeCount?: number;
  }>(`/api/player/resolve?${qs.toString()}`);

  if (data?.embedUrl) {
    return {
      embedUrl: data.embedUrl,
      seasonDetail: data.seasonDetail || null,
      episodeCount: Number(data.episodeCount || 10),
    };
  }

  const fallbackDetail = normalizedType === 'tv' ? getVaultDetail(opts.tmdbId, 'tv') : null;
  const fallbackSeason =
    fallbackDetail?.seasonsDetail?.find((s) => s.seasonNumber === opts.season) ||
    fallbackDetail?.seasonsDetail?.[0] ||
    (normalizedType === 'tv'
      ? {
          seasonNumber: opts.season,
          title: `Season ${opts.season}`,
          overview: '',
          episodeCount: 10,
          episodes: Array.from({ length: 10 }, (_, idx) => ({
            id: opts.tmdbId * 100 + idx + 1,
            seasonNumber: opts.season,
            episodeNumber: idx + 1,
            title: `Episode ${idx + 1}`,
            overview: `Season ${opts.season}, Episode ${idx + 1}`,
            runtime: 45,
          })),
        }
      : null);

  return {
    embedUrl: buildProviderUrl({
      provider: prov.id,
      mediaType: normalizedType,
      tmdbId: opts.tmdbId,
      season: opts.season,
      episode: opts.episode,
      accentColor,
      subtitleLang: 'en',
    }),
    seasonDetail: fallbackSeason,
    episodeCount: normalizedType === 'movie' ? 1 : fallbackSeason?.episodeCount || 10,
  };
}

export async function fetchSportsFeed(): Promise<{
  football: SportMatch[];
  cricket: SportMatch[];
  channels: SportMatch[];
  languages: string[];
  updatedAt: string;
  counts: {
    live: number;
    upcoming: number;
    football: number;
    cricket: number;
  };
}> {
  const data = await fetchApiJson<{
    football?: SportMatch[];
    cricket?: SportMatch[];
    channels?: SportMatch[];
    languages?: string[];
    updatedAt?: string;
    counts?: {
      live: number;
      upcoming: number;
      football: number;
      cricket: number;
    };
  }>('/api/sports/feed', 14000);

  if (data && Array.isArray(data.football) && Array.isArray(data.cricket)) {
    const channels = Array.isArray(data.channels) ? data.channels : VERIFIED_LIVE_SPORTS_CHANNELS;
    const languages = Array.isArray(data.languages)
      ? data.languages
      : ['English', 'Hindi'];
    return {
      football: data.football,
      cricket: data.cricket,
      channels,
      languages,
      updatedAt: data.updatedAt || new Date().toISOString(),
      counts: data.counts || {
        live: [...data.football, ...data.cricket].filter((m) => m.matchStatus === 'live').length,
        upcoming: [...data.football, ...data.cricket].filter((m) => m.matchStatus === 'upcoming').length,
        football: data.football.length,
        cricket: data.cricket.length,
      },
    };
  }

  try {
    const [soccerRes, cricketRes] = await Promise.all([
      fetch('https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=soccer'),
      fetch('https://site.web.api.espn.com/apis/v2/scoreboard/header?sport=cricket'),
    ]);
    const soccerJson = soccerRes.ok ? await soccerRes.json() : null;
    const cricketJson = cricketRes.ok ? await cricketRes.json() : null;
    const livePools = {
      cricketEn: CRICKET_ENGLISH_STREAMS,
      cricketHi: CRICKET_HINDI_STREAMS,
      footballEn: FOOTBALL_ENGLISH_STREAMS,
      footballHi: FOOTBALL_HINDI_STREAMS,
    };
    const footballFixtures = soccerJson
      ? parseEspnHeaderEvents(soccerJson, 'football', [], livePools)
      : [];
    const cricketFixtures = cricketJson
      ? parseEspnHeaderEvents(cricketJson, 'cricket', [], livePools)
      : [];

    const football = [
      ...VERIFIED_LIVE_SPORTS_CHANNELS.filter((c) => c.sport === 'football'),
      ...footballFixtures,
    ];
    const cricket = [
      ...VERIFIED_LIVE_SPORTS_CHANNELS.filter((c) => c.sport === 'cricket'),
      ...cricketFixtures,
    ];

    return {
      football,
      cricket,
      channels: VERIFIED_LIVE_SPORTS_CHANNELS,
      languages: ['English', 'Hindi'],
      updatedAt: new Date().toISOString(),
      counts: {
        live: [...football, ...cricket].filter((m) => m.matchStatus === 'live').length,
        upcoming: [...football, ...cricket].filter((m) => m.matchStatus === 'upcoming').length,
        football: football.length,
        cricket: cricket.length,
      },
    };
  } catch {
    /* fallback below */
  }

  const football = VERIFIED_LIVE_SPORTS_CHANNELS.filter((c) => c.sport === 'football');
  const cricket = VERIFIED_LIVE_SPORTS_CHANNELS.filter((c) => c.sport === 'cricket');
  return {
    football,
    cricket,
    channels: VERIFIED_LIVE_SPORTS_CHANNELS,
    languages: ['English', 'Hindi'],
    updatedAt: new Date().toISOString(),
    counts: {
      live: VERIFIED_LIVE_SPORTS_CHANNELS.length,
      upcoming: 0,
      football: football.length,
      cricket: cricket.length,
    },
  };
}

export async function fetchWorldChannelsFeed(): Promise<{
  channels: WorldChannel[];
  total: number;
  updatedAt: string;
}> {
  const data = await fetchApiJson<{
    channels?: WorldChannel[];
    total?: number;
    updatedAt?: string;
  }>('/api/world-channels/feed', 15000);

  if (data && Array.isArray(data.channels) && data.channels.length > 0) {
    return {
      channels: data.channels,
      total: data.total ?? data.channels.length,
      updatedAt: data.updatedAt || new Date().toISOString(),
    };
  }

  try {
    const res = await fetch('https://iptv-org.github.io/iptv/categories/sports.m3u');
    if (res.ok) {
      const content = await res.text();
      const lines = content.split(/\r?\n/);
      const channels: WorldChannel[] = [];
      const seenUrls = new Set<string>();
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line.startsWith('#EXTINF:')) continue;
        let urlLine = '';
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j].trim();
          if (nextLine && !nextLine.startsWith('#')) {
            urlLine = nextLine;
            break;
          }
        }
        if (!urlLine || !/^https?:\/\//i.test(urlLine) || seenUrls.has(urlLine)) continue;
        seenUrls.add(urlLine);
        const attr = (key: string) => {
          const m = line.match(new RegExp(`${key}="([^"]*)"`, 'i'));
          return m ? m[1].trim() : '';
        };
        const tvgId = attr('tvg-id');
        const tvgName = attr('tvg-name');
        const logo = attr('tvg-logo');
        const group = attr('group-title') || 'World Sports';
        const commaIdx = line.lastIndexOf(',');
        const name = (commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : tvgName) || `Channel ${channels.length + 1}`;
        const qMatch = name.match(/\((4K|1080p|720p|576p|480p|360p|SD|HD)\)/i);
        const cMatch = tvgId.match(/\.([A-Za-z]{2})(?:@|$)/);
        const country = cMatch ? cMatch[1].toUpperCase() : 'INTL';
        channels.push({
          id: tvgId ? `${tvgId}-${channels.length}` : `wc-${channels.length}`,
          name,
          logo,
          country,
          region: 'Global',
          quality: qMatch ? qMatch[1].toUpperCase() : 'LIVE',
          group,
          url: urlLine,
        });
      }
      return {
        channels,
        total: channels.length,
        updatedAt: new Date().toISOString(),
      };
    }
  } catch {
    /* ignore */
  }

  return {
    channels: [],
    total: 0,
    updatedAt: new Date().toISOString(),
  };
}

export async function checkWorldChannelLive(url: string): Promise<boolean> {
  const data = await fetchApiJson<{ ok?: boolean }>(
    `/api/world-channels/check?url=${encodeURIComponent(url)}`,
    6000,
  );
  return Boolean(data?.ok);
}

export type AllMoviesSortMode = 'popular' | 'az' | 'za' | 'newest' | 'rating';
export type AllMoviesEraFilter = 'all' | '2024-2026' | '2010-2023' | '2000-2009' | 'classic';
export type AllMediaTypeFilter = 'all' | 'movie' | 'tv';

const CLIENT_LANG_CODES: Record<string, string> = {
  hindi: 'hi',
  hi: 'hi',
  nepali: 'ne',
  ne: 'ne',
  english: 'en',
  en: 'en',
  korean: 'ko',
  ko: 'ko',
  japanese: 'ja',
  ja: 'ja',
  spanish: 'es',
  es: 'es',
  french: 'fr',
  fr: 'fr',
  german: 'de',
  de: 'de',
  chinese: 'zh',
  zh: 'zh',
  turkish: 'tr',
  tr: 'tr',
  italian: 'it',
  it: 'it',
  portuguese: 'pt',
  pt: 'pt',
  arabic: 'ar',
  ar: 'ar',
  russian: 'ru',
  ru: 'ru',
  thai: 'th',
  th: 'th',
  indonesian: 'id',
  id: 'id',
  punjabi: 'pa',
  pa: 'pa',
};

export async function fetchAllMoviesAZ(opts: {
  letter?: string;
  genre?: string;
  type?: AllMediaTypeFilter;
  era?: AllMoviesEraFilter;
  sort?: AllMoviesSortMode;
  q?: string;
  page?: number;
}): Promise<{
  results: MediaSummary[];
  page: number;
  hasMore: boolean;
}> {
  const letter = (opts.letter || 'ALL').toUpperCase();
  const genre = (opts.genre || '').trim().toLowerCase();
  const mediaType = opts.type || 'all';
  const era = opts.era || 'all';
  const sort = opts.sort || 'popular';
  const q = (opts.q || '').trim();
  const page = Math.max(1, opts.page || 1);

  const qs = new URLSearchParams({
    letter,
    genre,
    type: mediaType,
    era,
    sort,
    page: String(page),
  });
  if (q) qs.set('q', q);

  const data = await fetchApiJson<{
    results?: MediaSummary[];
    page?: number;
    hasMore?: boolean;
  }>(`/api/movies/all-az?${qs.toString()}`, 12000);

  if (data && Array.isArray(data.results) && data.results.length > 0) {
    const cleaned = data.results.filter((m) =>
      mediaType === 'all' ? true : m.mediaType === mediaType,
    );
    rememberClientSummaries(cleaned);
    return {
      results: cleaned,
      page: Number(data.page || page),
      hasMore: Boolean(data.hasMore),
    };
  }

  // Browser fallback directly via Bingr + local Vault (movies & series)
  const seen = new Set<string>();
  const merged: MediaSummary[] = [];
  const pushUnique = (item: MediaSummary) => {
    if (mediaType !== 'all' && item.mediaType !== mediaType) return;
    const key = `${item.mediaType}:${item.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    merged.push(item);
  };

  const matchesEra = (item: MediaSummary): boolean => {
    if (!era || era === 'all') return true;
    const yr = Number(item.year || 0);
    if (!yr) return false;
    if (era === '2024-2026') return yr >= 2024;
    if (era === '2010-2023') return yr >= 2010 && yr <= 2023;
    if (era === '2000-2009') return yr >= 2000 && yr <= 2009;
    if (era === 'classic') return yr < 2000;
    return true;
  };

  const matchesFallbackGenre = (item: MediaSummary): boolean => {
    if (mediaType !== 'all' && item.mediaType !== mediaType) return false;
    if (!matchesEra(item)) return false;
    if (!genre || genre === 'all') return true;
    if (genre === 'world') return !['en', 'hi', 'ne'].includes(item.language);
    if (genre === 'hindi' || genre === 'hi') {
      return (
        item.language === 'hi' ||
        (item.country === 'IN' && !['ta', 'te', 'ml', 'kn', 'pa'].includes(item.language))
      );
    }
    if (genre === 'nepali' || genre === 'ne') return item.language === 'ne' || item.country === 'NP';
    if (genre === 'south') return ['ta', 'te', 'ml', 'kn'].includes(item.language);
    if (genre === 'anime') {
      return (
        item.category === 'anime' ||
        (item.genreIds.includes(16) && (item.language === 'ja' || item.country === 'JP'))
      );
    }
    if (CLIENT_LANG_CODES[genre]) return item.language === CLIENT_LANG_CODES[genre];
    if (genre === 'marvel') {
      return (
        Boolean(item.companyIds?.includes(420)) ||
        /\b(avengers|spider-man|iron man|thor|deadpool|captain|guardians|doctor strange|x-men|loki|daredevil)\b/i.test(
          item.title,
        )
      );
    }
    if (genre === 'kids') return item.genreIds.includes(10751) || item.genreIds.includes(16);
    if (genre === 'latest') return Number(item.year || 0) >= 2024;
    if (genre === 'top') return Number(item.score) >= 7.2;
    if (Number(genre) > 0) return item.genreIds.includes(Number(genre));
    return true;
  };

  try {
    const discoverKind = mediaType === 'tv' ? 'tv' : 'movie';
    const bingrSort =
      sort === 'newest'
        ? discoverKind === 'tv'
          ? 'first_air_date.desc'
          : 'primary_release_date.desc'
        : sort === 'rating'
          ? 'vote_average.desc'
          : sort === 'az'
            ? discoverKind === 'tv'
              ? 'name.asc'
              : 'original_title.asc'
            : 'popularity.desc';
    const langCode = CLIENT_LANG_CODES[genre];
    const genreQuery = langCode
      ? `&with_original_language=${langCode}`
      : genre === 'south'
        ? '&with_original_language=ta'
        : genre === 'anime'
          ? '&with_genres=16&with_original_language=ja'
          : genre === 'kids'
            ? '&with_genres=16,10751'
            : Number(genre) > 0
              ? `&with_genres=${genre}`
              : '';

    const urls: string[] = [];
    if (q) {
      urls.push(`https://api.bingr.one/api/search?q=${encodeURIComponent(q)}&page=${page}`);
    } else if (letter !== 'ALL') {
      urls.push(
        `https://api.bingr.one/api/search?q=${encodeURIComponent(letter === '0-9' ? '1' : letter.toLowerCase())}&page=${page}`,
      );
    } else {
      if (mediaType !== 'tv') {
        urls.push(
          `https://api.bingr.one/api/discover/movie?page=${page}&sort_by=${bingrSort}${genreQuery}`,
        );
      }
      if (mediaType !== 'movie') {
        urls.push(
          `https://api.bingr.one/api/discover/tv?page=${page}&sort_by=${bingrSort.replace('primary_release_date', 'first_air_date').replace('original_title', 'name')}${genreQuery}`,
        );
      }
    }

    const settled = await Promise.allSettled(
      urls.map((u) => fetch(u).then((r) => (r.ok ? r.json() : null))),
    );
    for (const s of settled) {
      if (s.status !== 'fulfilled' || !s.value?.results) continue;
      for (const raw of s.value.results) {
        const rawKind = String(raw.media_type || raw.type || '').toLowerCase();
        if (rawKind === 'person') continue;
        const kind: MediaType =
          rawKind === 'tv' || rawKind === 'series' || rawKind === 'show' || (!raw.title && raw.name)
            ? 'tv'
            : 'movie';
        const id = Number(raw.id);
        const title = String(raw.title || raw.name || '').trim();
        if (!id || !title) continue;
        if (letter !== 'ALL') {
          const up = title.toUpperCase();
          if (letter === '0-9' && !/^[0-9]/.test(up)) continue;
          if (/^[A-Z]$/.test(letter) && !up.startsWith(letter)) continue;
        }
        const genreIds: number[] = Array.isArray(raw.genre_ids) ? raw.genre_ids : [];
        const mapped: MediaSummary = {
          id,
          mediaType: kind,
          category: kind,
          title,
          overview: String(raw.overview || ''),
          poster:
            raw.poster ||
            (raw.poster_path ? `https://image.tmdb.org/t/p/w500${raw.poster_path}` : ''),
          backdrop:
            raw.backdrop_original ||
            raw.backdrop ||
            (raw.backdrop_path
              ? `https://image.tmdb.org/t/p/original${raw.backdrop_path}`
              : raw.poster || ''),
          score: Number(raw.rating ?? raw.vote_average ?? 7.4).toFixed(1),
          voteCount: Number(raw.vote_count || 100),
          year: String(raw.year || raw.release_date || raw.first_air_date || '').slice(0, 4) || 'N/A',
          releaseDate: String(raw.release_date || raw.first_air_date || ''),
          runtime: typeof raw.runtime === 'number' ? raw.runtime : null,
          seasons: typeof raw.number_of_seasons === 'number' ? raw.number_of_seasons : null,
          episodes: typeof raw.number_of_episodes === 'number' ? raw.number_of_episodes : null,
          genreIds,
          genres: Array.isArray(raw.genres)
            ? raw.genres.map((g: any) => (typeof g === 'string' ? g : g?.name || '')).filter(Boolean)
            : [kind === 'tv' ? 'Series' : 'Movie'],
          language: String(raw.original_language || langCode || (genre === 'south' ? 'ta' : 'en')),
          popularity: Number(raw.popularity || 60),
        };
        if (matchesFallbackGenre(mapped)) {
          pushUnique(mapped);
        }
      }
    }
  } catch {
    /* ignore */
  }

  for (const m of getAllVaultItems()) {
    if (mediaType !== 'all' && m.mediaType !== mediaType) continue;
    if (q && !m.title.toLowerCase().includes(q.toLowerCase())) continue;
    if (letter === '0-9' && !/^[0-9]/.test(m.title.trim())) continue;
    if (/^[A-Z]$/.test(letter) && !m.title.trim().toUpperCase().startsWith(letter)) continue;
    if (!matchesFallbackGenre(m)) continue;
    pushUnique(m);
  }

  merged.sort((a, b) => {
    if (sort === 'az') return a.title.localeCompare(b.title);
    if (sort === 'za') return b.title.localeCompare(a.title);
    if (sort === 'newest') return Number(b.year || 0) - Number(a.year || 0);
    if (sort === 'rating') return Number(b.score || 0) - Number(a.score || 0);
    return (b.popularity || 0) - (a.popularity || 0);
  });

  rememberClientSummaries(merged);
  return {
    results: merged,
    page,
    hasMore: merged.length >= 15 && page < 50,
  };
}

export { PLAYER_PROVIDERS };
