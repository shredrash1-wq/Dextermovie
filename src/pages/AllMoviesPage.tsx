import {
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Film,
  History,
  Info,
  LayoutGrid,
  Play,
  Plus,
  RectangleHorizontal,
  Search,
  Sparkles,
  Tv,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PosterArtwork from '../components/PosterArtwork';
import {
  fetchAllMoviesAZ,
  type AllMediaTypeFilter,
  type AllMoviesEraFilter,
  type AllMoviesSortMode,
} from '../lib/api';
import { buildPlayUrl, navigateTo, useAppLocation } from '../lib/router';
import {
  getAllFavorites,
  getAllPlayRecords,
  isFavorited,
  subscribeVaultUpdates,
  toggleFavorite,
} from '../lib/vaultStorage';
import type { MediaSummary } from '../shared/types';
import { getAllVaultItems } from '../shared/vaultCatalog';

interface AllMoviesPageProps {
  onInspect: (item: MediaSummary) => void;
}

const ALPHABET_KEYS: string[] = [
  'ALL',
  '0-9',
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  'N',
  'O',
  'P',
  'Q',
  'R',
  'S',
  'T',
  'U',
  'V',
  'W',
  'X',
  'Y',
  'Z',
];

const LANGUAGE_TABS: Array<{ id: string; label: string }> = [
  { id: '', label: 'All Languages' },
  { id: 'hindi', label: 'Hindi' },
  { id: 'punjabi', label: 'Punjabi' },
  { id: 'nepali', label: 'Nepali' },
  { id: 'english', label: 'English' },
  { id: 'world', label: 'World' },
  { id: 'south', label: 'South Indian' },
  { id: 'korean', label: 'Korean' },
  { id: 'japanese', label: 'Japanese' },
  { id: 'anime', label: 'Anime' },
  { id: 'spanish', label: 'Spanish' },
  { id: 'french', label: 'French' },
  { id: 'german', label: 'German' },
  { id: 'chinese', label: 'Chinese' },
  { id: 'turkish', label: 'Turkish' },
  { id: 'italian', label: 'Italian' },
  { id: 'portuguese', label: 'Portuguese' },
  { id: 'arabic', label: 'Arabic' },
  { id: 'russian', label: 'Russian' },
  { id: 'thai', label: 'Thai' },
  { id: 'indonesian', label: 'Indonesian' },
  { id: 'marvel', label: 'Marvel' },
];

const ERA_OPTIONS: Array<{ id: AllMoviesEraFilter; label: string }> = [
  { id: 'all', label: 'All Eras' },
  { id: '2024-2026', label: 'Latest · 2024–2026' },
  { id: '2010-2023', label: '2010–2023' },
  { id: '2000-2009', label: '2000–2009' },
  { id: 'classic', label: 'Classics (<2000)' },
];

const FLAGSHIP_HERO_IDS = [656908, 1145110, 969681, 1003596, 93405, 71446];
const TRENDING_IDS = [656908, 1145110, 969681, 1003596, 93405, 71446, 857598, 9000101, 693134, 872585];

const LANG_LABELS: Record<string, string> = {
  hi: 'Hindi',
  ne: 'Nepali',
  en: 'English',
  ko: 'Korean',
  ja: 'Japanese',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  zh: 'Chinese',
  tr: 'Turkish',
  it: 'Italian',
  pt: 'Portuguese',
  ar: 'Arabic',
  ru: 'Russian',
  th: 'Thai',
  id: 'Indonesian',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  kn: 'Kannada',
  pa: 'Punjabi',
};

function formatLanguageLabel(lang?: string): string {
  return (lang && LANG_LABELS[lang]) || (lang ? lang.toUpperCase() : 'World');
}

function formatRuntime(runtime?: number | null): string {
  if (!runtime || runtime <= 0) return '';
  const h = Math.floor(runtime / 60);
  const m = runtime % 60;
  return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}

function getPlayLang(item: MediaSummary): string {
  if (item.language === 'hi') return 'hi';
  if (item.language === 'ne') return 'ne';
  return 'en';
}

function CardSkeleton({ cardStyle }: { cardStyle: 'banner' | 'poster' }) {
  return (
    <div className="flex flex-col">
      <div
        className={`w-full animate-pulse rounded-xl bg-[#1D1A22] ${
          cardStyle === 'banner' ? 'aspect-video' : 'aspect-[2/3]'
        }`}
      />
      <div className="mt-2.5 h-3.5 w-[80%] animate-pulse rounded bg-[#1D1A22]" />
      <div className="mt-1.5 h-3 w-[56%] animate-pulse rounded bg-[#141218]" />
    </div>
  );
}

type VaultViewMode = 'vault' | 'watchlater' | 'history';

function ShelfCard({
  item,
  onPlay,
  onInspect,
  onToggleSave,
  saved,
  variant = 'landscape',
}: {
  item: MediaSummary;
  onPlay: (m: MediaSummary) => void;
  onInspect: (m: MediaSummary) => void;
  onToggleSave: (m: MediaSummary) => void;
  saved: boolean;
  variant?: 'poster' | 'landscape';
}) {
  const isLandscape = variant === 'landscape';
  const langLabel = formatLanguageLabel(item.language);
  const kindLabel = item.mediaType === 'tv' ? 'Series' : 'Film';

  return (
    <article
      className={`group flex shrink-0 flex-col ${
        isLandscape ? 'w-[268px] sm:w-[320px] lg:w-[348px]' : 'w-[148px] sm:w-[172px] lg:w-[186px]'
      }`}
    >
      <div
        className={`relative overflow-hidden rounded-xl bg-[#1D1A22] ring-1 ring-[#F8F5EF]/8 transition-all duration-300 group-hover:ring-[#F5A623]/65 group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_rgba(0,0,0,0.68)] ${
          isLandscape ? 'aspect-video' : 'aspect-[2/3]'
        }`}
      >
        <button
          type="button"
          onClick={() => onPlay(item)}
          aria-label={`Watch ${item.title}`}
          className="block h-full w-full cursor-pointer text-left"
        >
          <PosterArtwork
            src={isLandscape ? item.backdrop || item.poster : item.poster || item.backdrop}
            fallbackSrc={isLandscape ? item.poster : item.backdrop}
            mediaId={item.id}
            mediaType={item.mediaType}
            alt={item.title}
            title={item.title}
            subtitle={`${kindLabel} · ${langLabel} · ${item.year}`}
            variant={isLandscape ? 'backdrop' : 'poster'}
            className="transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </button>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A0E]/88 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

        <div className="absolute right-2 top-2 flex items-center gap-1.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(item);
            }}
            aria-label={saved ? 'Remove from Watchlist' : 'Save to Watchlist'}
            className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
              saved
                ? 'border-[#F5A623] bg-[#F5A623] text-[#0B0A0E]'
                : 'border-[#F8F5EF]/20 bg-[#0B0A0E]/75 text-[#F8F5EF] hover:border-[#F5A623]'
            }`}
          >
            {saved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(item);
            }}
            aria-label={`Details for ${item.title}`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F8F5EF]/20 bg-[#0B0A0E]/75 text-[#F8F5EF] backdrop-blur-md transition-colors hover:border-[#F5A623] cursor-pointer"
          >
            <Info className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onPlay(item)}
          aria-label={`Play ${item.title}`}
          className="absolute bottom-2.5 left-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F5A623] px-3.5 text-[11px] font-bold text-[#0B0A0E] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 cursor-pointer"
        >
          <Play className="h-3 w-3 fill-current" />
          <span>{item.mediaType === 'tv' ? 'Watch Ep 1' : 'Watch'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => onInspect(item)}
        className="mt-2.5 line-clamp-1 text-left text-[13px] font-semibold text-[#F8F5EF] transition-colors group-hover:text-[#F5A623] cursor-pointer"
      >
        {item.title}
      </button>
      <p className="mt-0.5 truncate font-mono-num text-[11px] text-[#A8A196]">
        {kindLabel} · {langLabel} · {item.year} · ★ {item.score}
      </p>
    </article>
  );
}

export default function AllMoviesPage({ onInspect }: AllMoviesPageProps) {
  const loc = useAppLocation();
  const urlLang = (loc.params.get('lang') || '').toLowerCase();
  const urlType = (loc.params.get('type') || 'all').toLowerCase() as AllMediaTypeFilter;
  const urlEra = (loc.params.get('era') || 'all').toLowerCase() as AllMoviesEraFilter;
  const urlQ = (loc.params.get('q') || '').trim();

  const [viewMode, setViewMode] = useState<VaultViewMode>('vault');
  const [cardStyle, setCardStyle] = useState<'banner' | 'poster'>('banner');
  const [selectedType, setSelectedType] = useState<AllMediaTypeFilter>(
    urlType === 'movie' || urlType === 'tv' ? urlType : 'all',
  );
  const [selectedLang, setSelectedLang] = useState<string>(urlLang);
  const [selectedEra, setSelectedEra] = useState<AllMoviesEraFilter>(
    ['all', '2024-2026', '2010-2023', '2000-2009', 'classic'].includes(urlEra) ? urlEra : 'all',
  );
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [sortMode, setSortMode] = useState<AllMoviesSortMode>('popular');
  const [searchInput, setSearchInput] = useState<string>(urlQ);
  const [activeQuery, setActiveQuery] = useState<string>(urlQ);

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [items, setItems] = useState<MediaSummary[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [vaultTick, setVaultTick] = useState(0);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const vaultSectionRef = useRef<HTMLElement | null>(null);
  const requestSeqRef = useRef(0);

  // Sync top Navbar / Footer URL params into vault filters
  useEffect(() => {
    setSelectedLang(urlLang);
    setSelectedType(urlType === 'movie' || urlType === 'tv' ? urlType : 'all');
    if (['all', '2024-2026', '2010-2023', '2000-2009', 'classic'].includes(urlEra)) {
      setSelectedEra(urlEra);
    }
    if (urlQ) {
      setSearchInput(urlQ);
      setActiveQuery(urlQ);
    }
    if (urlLang || (urlType && urlType !== 'all') || (urlEra && urlEra !== 'all') || urlQ) {
      setViewMode('vault');
      window.setTimeout(() => {
        vaultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  }, [urlLang, urlType, urlEra, urlQ]);

  useEffect(() => {
    return subscribeVaultUpdates(() => setVaultTick((t) => t + 1));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveQuery(searchInput.trim());
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Complete local curated catalog (both Movies AND TV Series worldwide)
  const allVaultMedia = useMemo(() => getAllVaultItems(), []);

  const heroSlides = useMemo(() => {
    const byId = new Map(allVaultMedia.map((m) => [m.id, m]));
    return FLAGSHIP_HERO_IDS.map((id) => byId.get(id)).filter((m): m is MediaSummary => Boolean(m));
  }, [allVaultMedia]);

  const trendingItems = useMemo(() => {
    const byId = new Map(allVaultMedia.map((m) => [m.id, m]));
    return TRENDING_IDS.map((id) => byId.get(id)).filter((m): m is MediaSummary => Boolean(m));
  }, [allVaultMedia]);

  const topSeriesShelf = useMemo(
    () =>
      allVaultMedia
        .filter((m) => m.mediaType === 'tv' && (m.backdrop || m.poster))
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 18),
    [allVaultMedia],
  );

  const worldAnimeShelf = useMemo(
    () =>
      allVaultMedia
        .filter((m) => !['en', 'hi', 'ne'].includes(m.language))
        .sort((a, b) => {
          const aHasImg = a.backdrop || a.poster ? 1 : 0;
          const bHasImg = b.backdrop || b.poster ? 1 : 0;
          if (aHasImg !== bHasImg) return bHasImg - aHasImg;
          return (b.popularity || 0) - (a.popularity || 0);
        })
        .slice(0, 20),
    [allVaultMedia],
  );

  const hindiShelf = useMemo(
    () =>
      allVaultMedia
        .filter(
          (m) =>
            m.language === 'hi' ||
            (m.country === 'IN' && !['ta', 'te', 'ml', 'kn', 'pa'].includes(m.language)),
        )
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 18),
    [allVaultMedia],
  );

  const nepaliShelf = useMemo(
    () =>
      allVaultMedia
        .filter((m) => m.language === 'ne' || m.country === 'NP')
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0)),
    [allVaultMedia],
  );

  const englishShelf = useMemo(
    () =>
      allVaultMedia
        .filter((m) => m.language === 'en')
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0))
        .slice(0, 18),
    [allVaultMedia],
  );

  useEffect(() => {
    if (heroPaused || heroSlides.length <= 1) return;
    const id = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [heroPaused, heroSlides.length]);

  const activeHero = heroSlides[heroIndex] || heroSlides[0];

  const loadFirstPage = useCallback(async () => {
    if (viewMode !== 'vault') {
      setLoading(false);
      return;
    }
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setPage(1);
    try {
      const data = await fetchAllMoviesAZ({
        letter: selectedLetter,
        genre: selectedLang,
        type: selectedType,
        era: selectedEra,
        sort: sortMode,
        q: activeQuery,
        page: 1,
      });
      if (requestSeqRef.current !== seq) return;
      setItems(data.results);
      setPage(1);
      setHasMore(data.hasMore);
    } finally {
      if (requestSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [viewMode, selectedLetter, selectedLang, selectedType, selectedEra, sortMode, activeQuery]);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  const loadNextPage = useCallback(async () => {
    if (viewMode !== 'vault' || loading || loadingMore || !hasMore) return;
    const seq = requestSeqRef.current;
    const nextPg = page + 1;
    setLoadingMore(true);
    try {
      const data = await fetchAllMoviesAZ({
        letter: selectedLetter,
        genre: selectedLang,
        type: selectedType,
        era: selectedEra,
        sort: sortMode,
        q: activeQuery,
        page: nextPg,
      });
      if (requestSeqRef.current !== seq) return;
      setItems((prev) => {
        const seen = new Set(prev.map((m) => `${m.mediaType}:${m.id}`));
        return [...prev, ...data.results.filter((m) => !seen.has(`${m.mediaType}:${m.id}`))];
      });
      setPage(nextPg);
      setHasMore(data.hasMore && data.results.length > 0);
    } finally {
      if (requestSeqRef.current === seq) {
        setLoadingMore(false);
      }
    }
  }, [
    viewMode,
    loading,
    loadingMore,
    hasMore,
    page,
    selectedLetter,
    selectedLang,
    selectedType,
    selectedEra,
    sortMode,
    activeQuery,
  ]);

  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || viewMode !== 'vault' || !hasMore || loading) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadNextPage();
        }
      },
      { rootMargin: '360px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [viewMode, hasMore, loading, loadNextPage]);

  const watchLaterItems = useMemo<MediaSummary[]>(() => {
    return getAllFavorites().map((f) => ({
      id: f.tmdbId,
      mediaType: f.mediaType,
      category: f.mediaType,
      title: f.title,
      overview: '',
      poster: f.poster,
      backdrop: f.poster,
      score: f.score || '7.8',
      voteCount: 100,
      year: f.year || 'N/A',
      releaseDate: '',
      runtime: null,
      seasons: f.mediaType === 'tv' ? 1 : null,
      episodes: null,
      genreIds: [],
      genres: f.genres?.length ? f.genres : ['Saved'],
      language: 'en',
      popularity: 80,
    }));
  }, [vaultTick]);

  const historyItems = useMemo<MediaSummary[]>(() => {
    return getAllPlayRecords().map((r) => ({
      id: r.tmdbId,
      mediaType: r.mediaType,
      category: r.mediaType,
      title: r.title,
      overview: '',
      poster: r.poster,
      backdrop: r.backdrop || r.poster,
      score: r.score || '7.8',
      voteCount: 100,
      year: r.year || 'N/A',
      releaseDate: '',
      runtime: null,
      seasons: r.mediaType === 'tv' ? 1 : null,
      episodes: null,
      genreIds: [],
      genres: ['Watched'],
      language: 'en',
      popularity: 75,
    }));
  }, [vaultTick]);

  const displayedVault =
    viewMode === 'watchlater' ? watchLaterItems : viewMode === 'history' ? historyItems : items;

  const handlePlay = (item: MediaSummary) => {
    navigateTo(
      buildPlayUrl({
        tmdbId: item.id,
        mediaType: item.mediaType,
        title: item.title,
        year: item.year,
        poster: item.poster || item.backdrop,
        score: item.score,
        season: item.mediaType === 'tv' ? 1 : undefined,
        episode: item.mediaType === 'tv' ? 1 : undefined,
        lang: getPlayLang(item),
      }),
    );
  };

  const handleToggleSave = (item: MediaSummary) => {
    toggleFavorite(item);
    setVaultTick((t) => t + 1);
  };

  const jumpToFilter = (opts: { lang?: string; type?: AllMediaTypeFilter }) => {
    setViewMode('vault');
    if (opts.lang !== undefined) setSelectedLang(opts.lang);
    if (opts.type !== undefined) setSelectedType(opts.type);
    setSelectedLetter('ALL');
    vaultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const showEditorialShelves =
    viewMode === 'vault' &&
    !selectedLang &&
    selectedType === 'all' &&
    selectedEra === 'all' &&
    selectedLetter === 'ALL' &&
    !activeQuery;

  const activeLangLabel = LANGUAGE_TABS.find((t) => t.id === selectedLang)?.label;
  const vaultHeading =
    viewMode === 'watchlater'
      ? 'Watch Later'
      : viewMode === 'history'
        ? 'Watch History'
        : activeQuery
          ? `Results for "${activeQuery}"`
          : selectedLetter !== 'ALL'
            ? `Titles Starting with "${selectedLetter}"`
            : selectedLang
              ? `${activeLangLabel || 'World'} ${
                  selectedType === 'movie'
                    ? 'Movies'
                    : selectedType === 'tv'
                      ? 'Series'
                      : 'Movies & Series'
                }`
              : selectedType === 'movie'
                ? 'All World Movies'
                : selectedType === 'tv'
                  ? 'All World Series & Shows'
                  : selectedEra !== 'all'
                    ? `${ERA_OPTIONS.find((e) => e.id === selectedEra)?.label || 'Library'}`
                    : 'World Movies & Series Vault';

  const gridClassName =
    cardStyle === 'banner'
      ? 'mt-6 grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : 'mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6';

  return (
    <div className="min-h-screen bg-[#0B0A0E] text-[#F8F5EF]">
      {/* ================= FULL-BLEED EDITORIAL HERO STAGE ================= */}
      {showEditorialShelves && activeHero && (
        <section
          className="relative flex min-h-[78vh] w-full items-end overflow-hidden bg-[#0B0A0E] pt-[70px] sm:min-h-[84vh]"
          onMouseEnter={() => setHeroPaused(true)}
          onMouseLeave={() => setHeroPaused(false)}
          aria-label="Featured Premieres"
        >
          <div className="absolute inset-0">
            <PosterArtwork
              src={activeHero.backdrop || activeHero.poster}
              fallbackSrc={activeHero.poster}
              mediaId={activeHero.id}
              mediaType={activeHero.mediaType}
              alt={activeHero.title}
              title={activeHero.title}
              variant="backdrop"
              className="h-full w-full object-cover object-center transition-all duration-700"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(11,10,14,0.96) 0%, rgba(11,10,14,0.72) 45%, rgba(11,10,14,0.16) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, #0B0A0E 0%, rgba(11,10,14,0.48) 28%, rgba(11,10,14,0.2) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1480px] px-4 pb-12 sm:px-6 sm:pb-16 lg:px-10">
            <div className="max-w-2xl">
              <p className="font-mono-num text-xs font-medium uppercase tracking-[0.18em] text-[#F5A623]">
                {activeHero.mediaType === 'tv' ? 'Featured Series' : 'Featured Premiere'} ·{' '}
                {formatLanguageLabel(activeHero.language)} · {activeHero.year}
                {activeHero.mediaType === 'movie' && formatRuntime(activeHero.runtime)
                  ? ` · ${formatRuntime(activeHero.runtime)}`
                  : ''}
                {activeHero.mediaType === 'tv' && activeHero.seasons
                  ? ` · ${activeHero.seasons} Seasons`
                  : ''}{' '}
                · ★ {activeHero.score}
              </p>

              <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#F8F5EF] sm:text-6xl lg:text-[68px]">
                {activeHero.title}
              </h1>

              <p className="mt-4 line-clamp-3 max-w-xl text-sm leading-relaxed text-[#F8F5EF]/82 sm:text-base">
                {activeHero.overview}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handlePlay(activeHero)}
                  className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F5A623] px-7 text-sm font-bold text-[#0B0A0E] shadow-[0_12px_36px_rgba(245,166,35,0.35)] transition-all hover:scale-[1.02] hover:bg-[#FFB84D] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{activeHero.mediaType === 'tv' ? 'Watch Episode 1' : 'Watch Now'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onInspect(activeHero)}
                  className="inline-flex h-12 items-center gap-2 rounded-full border border-[#F8F5EF]/25 bg-[#141218]/65 px-6 text-sm font-semibold text-[#F8F5EF] backdrop-blur-md transition-colors hover:border-[#F8F5EF]/60 cursor-pointer"
                >
                  <Info className="h-4 w-4" />
                  <span>Details &amp; Trailer</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSave(activeHero)}
                  aria-label={
                    isFavorited(activeHero.mediaType, activeHero.id)
                      ? 'Remove from Watchlist'
                      : 'Add to Watchlist'
                  }
                  className={`flex h-12 w-12 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                    isFavorited(activeHero.mediaType, activeHero.id)
                      ? 'border-[#F5A623] bg-[#F5A623] text-[#0B0A0E]'
                      : 'border-[#F8F5EF]/25 bg-[#141218]/65 text-[#F8F5EF] hover:border-[#F5A623]'
                  }`}
                >
                  {isFavorited(activeHero.mediaType, activeHero.id) ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-10 flex items-center gap-5 overflow-x-auto no-scrollbar border-t border-[#F8F5EF]/12 pt-4">
              {heroSlides.map((slide, idx) => {
                const active = idx === heroIndex;
                return (
                  <button
                    key={`${slide.mediaType}-${slide.id}`}
                    type="button"
                    onClick={() => setHeroIndex(idx)}
                    className={`group flex shrink-0 items-center gap-2.5 text-left transition-colors cursor-pointer ${
                      active ? 'text-[#F8F5EF]' : 'text-[#A8A196] hover:text-[#F8F5EF]/85'
                    }`}
                  >
                    <span
                      className={`font-mono-num text-xs font-semibold ${
                        active ? 'text-[#F5A623]' : 'text-[#A8A196]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="max-w-[160px] truncate text-xs font-medium">
                      {slide.title}
                    </span>
                    {active && <span className="h-[2px] w-6 bg-[#F5A623]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ================= EDITORIAL WIDESCREEN BANNER SHELVES ================= */}
      {showEditorialShelves && (
        <div className="mx-auto w-full max-w-[1480px] space-y-14 px-4 pt-10 sm:px-6 lg:px-10">
          {/* Trending Movies & Series */}
          <section aria-label="Trending Worldwide">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                  Curated Worldwide Spotlight
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-3xl">
                  Trending Movies &amp; Series
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToFilter({ lang: '', type: 'all' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A196] transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                <span>Browse Vault</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {trendingItems.map((item) => (
                <ShelfCard
                  key={`tr-${item.mediaType}-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>

          {/* Top Web Series & TV Shows */}
          <section aria-label="Top Series and Web Shows">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                  Binge-Worthy Seasons
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-3xl">
                  Top Series &amp; Web Shows
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToFilter({ lang: '', type: 'tv' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A196] transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                <span>All Series</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {topSeriesShelf.map((item) => (
                <ShelfCard
                  key={`tv-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>

          {/* World Cinema & Anime */}
          <section aria-label="World Cinema and Anime">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                  Korean · Japanese · Spanish · French · German · More
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-3xl">
                  World Cinema &amp; Anime
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToFilter({ lang: 'world', type: 'all' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A196] transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                <span>Explore World</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {worldAnimeShelf.map((item) => (
                <ShelfCard
                  key={`wd-${item.mediaType}-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>

          {/* Hindi Cinema & Series */}
          <section aria-label="Hindi Cinema">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                  Bollywood &amp; Indian Originals
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-3xl">
                  Hindi Cinema &amp; Series
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToFilter({ lang: 'hindi', type: 'all' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A196] transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                <span>All Hindi</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {hindiShelf.map((item) => (
                <ShelfCard
                  key={`hi-${item.mediaType}-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>

          {/* Nepali Cinema Atmospheric Spotlight Banner + Rail */}
          <section aria-label="Nepali Cinema Spotlight">
            <div className="relative mb-6 overflow-hidden rounded-2xl border border-[#F8F5EF]/10 bg-[#141218]">
              <img
                src="/assets/cinema/hero_nepali_cinema.jpg"
                alt="Nepali Himalayan Cinema Spotlight"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(11,10,14,0.95) 0%, rgba(11,10,14,0.7) 52%, rgba(11,10,14,0.28) 100%)',
                }}
              />
              <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-end sm:p-9">
                <div className="max-w-xl">
                  <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                    Himalayan Storytelling
                  </p>
                  <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-4xl">
                    Nepali Cinema Collection
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#F8F5EF]/80">
                    From record-breaking dramas like Purna Bahadur Ko Sarangi and Jaari to
                    cult icons Pashupati Prasad, Kabaddi, Loot, and Chhakka Panja.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => jumpToFilter({ lang: 'nepali', type: 'all' })}
                  className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#F5A623] px-6 text-xs font-bold uppercase tracking-wider text-[#0B0A0E] transition-colors hover:bg-[#FFB84D] cursor-pointer"
                >
                  <span>Explore Nepali Vault</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {nepaliShelf.map((item) => (
                <ShelfCard
                  key={`ne-${item.mediaType}-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>

          {/* English & Hollywood */}
          <section aria-label="English and Hollywood">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
                  Global Blockbusters &amp; Hits
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#F8F5EF] sm:text-3xl">
                  English &amp; Hollywood
                </h2>
              </div>
              <button
                type="button"
                onClick={() => jumpToFilter({ lang: 'english', type: 'all' })}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8A196] transition-colors hover:text-[#F5A623] cursor-pointer"
              >
                <span>All English</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {englishShelf.map((item) => (
                <ShelfCard
                  key={`en-${item.mediaType}-${item.id}`}
                  item={item}
                  variant="landscape"
                  saved={isFavorited(item.mediaType, item.id)}
                  onPlay={handlePlay}
                  onInspect={onInspect}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
          </section>
        </div>
      )}

      {/* ================= COMPLETE WORLD MOVIES & SERIES VAULT ================= */}
      <section
        ref={vaultSectionRef}
        className={`mx-auto w-full max-w-[1480px] px-4 pb-16 sm:px-6 lg:px-10 ${
          showEditorialShelves ? 'mt-20 border-t border-[#F8F5EF]/10 pt-8' : 'pt-[96px]'
        }`}
        aria-label="Complete World Movies and Series Vault"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
              Every Movie · Every Series · All Languages
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#F8F5EF] sm:text-4xl">
              {vaultHeading}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'vault' as VaultViewMode, label: 'Vault', icon: Sparkles },
              {
                id: 'watchlater' as VaultViewMode,
                label: `Saved (${watchLaterItems.length})`,
                icon: Clock,
              },
              { id: 'history' as VaultViewMode, label: 'History', icon: History },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F5A623] text-[#0B0A0E]'
                      : 'border border-[#F8F5EF]/15 bg-[#141218] text-[#A8A196] hover:border-[#F5A623]/50 hover:text-[#F8F5EF]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Hairline Vault Toolbar */}
        <div className="sticky top-[70px] z-30 -mx-4 mt-6 border-y border-[#F8F5EF]/10 bg-[#0B0A0E]/94 px-4 py-3.5 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Media Type Toggle: All / Movies / Series */}
            <div className="flex items-center gap-1 rounded-full border border-[#F8F5EF]/12 bg-[#141218] p-1">
              {(
                [
                  { id: 'all', label: 'All', icon: Sparkles },
                  { id: 'movie', label: 'Movies', icon: Film },
                  { id: 'tv', label: 'Series', icon: Tv },
                ] as Array<{ id: AllMediaTypeFilter; label: string; icon: typeof Film }>
              ).map((opt) => {
                const Icon = opt.icon;
                const active = viewMode === 'vault' && selectedType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setViewMode('vault');
                      setSelectedType(opt.id);
                    }}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#F5A623] text-[#0B0A0E]'
                        : 'text-[#A8A196] hover:text-[#F8F5EF]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Search, Era, Sort & Banner/Poster View Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#A8A196]" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setViewMode('vault');
                    setSearchInput(e.target.value);
                  }}
                  placeholder="Filter vault..."
                  aria-label="Filter movies and series in vault"
                  className="h-9 w-36 rounded-full border border-[#F8F5EF]/12 bg-[#141218] pl-8 pr-7 text-xs text-[#F8F5EF] placeholder:text-[#A8A196] focus:border-[#F5A623]/70 focus:outline-none sm:w-48"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setActiveQuery('');
                    }}
                    aria-label="Clear filter"
                    className="absolute right-2 text-[#A8A196] hover:text-[#F8F5EF] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <select
                value={selectedEra}
                onChange={(e) => {
                  setViewMode('vault');
                  setSelectedEra(e.target.value as AllMoviesEraFilter);
                }}
                aria-label="Filter by era"
                className="h-9 rounded-full border border-[#F8F5EF]/12 bg-[#141218] px-3 text-xs font-medium text-[#F8F5EF] outline-none hover:border-[#F5A623]/60 cursor-pointer"
              >
                {ERA_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-[#141218] text-[#F8F5EF]">
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                value={sortMode}
                onChange={(e) => {
                  setViewMode('vault');
                  setSortMode(e.target.value as AllMoviesSortMode);
                }}
                aria-label="Sort titles"
                className="h-9 rounded-full border border-[#F8F5EF]/12 bg-[#141218] px-3 text-xs font-medium text-[#F8F5EF] outline-none hover:border-[#F5A623]/60 cursor-pointer"
              >
                <option value="popular" className="bg-[#141218]">Popular</option>
                <option value="newest" className="bg-[#141218]">Newest First</option>
                <option value="rating" className="bg-[#141218]">Top Rated</option>
                <option value="az" className="bg-[#141218]">Title A → Z</option>
                <option value="za" className="bg-[#141218]">Title Z → A</option>
              </select>

              <div className="flex items-center gap-0.5 rounded-full border border-[#F8F5EF]/12 bg-[#141218] p-1">
                <button
                  type="button"
                  onClick={() => setCardStyle('banner')}
                  aria-label="Banner view"
                  title="Widescreen Banner View"
                  className={`flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    cardStyle === 'banner'
                      ? 'bg-[#F5A623] text-[#0B0A0E]'
                      : 'text-[#A8A196] hover:text-[#F8F5EF]'
                  }`}
                >
                  <RectangleHorizontal className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Banner</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardStyle('poster')}
                  aria-label="Poster view"
                  title="Poster View"
                  className={`flex h-7 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    cardStyle === 'poster'
                      ? 'bg-[#F5A623] text-[#0B0A0E]'
                      : 'text-[#A8A196] hover:text-[#F8F5EF]'
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Poster</span>
                </button>
              </div>
            </div>
          </div>

          {/* All World Languages Bar */}
          <div className="mt-3 flex items-center gap-4 overflow-x-auto no-scrollbar border-t border-[#F8F5EF]/8 pt-2.5">
            {LANGUAGE_TABS.map((tab) => {
              const active = viewMode === 'vault' && selectedLang === tab.id;
              return (
                <button
                  key={tab.id || 'all'}
                  type="button"
                  onClick={() => {
                    setViewMode('vault');
                    setSelectedLang(tab.id);
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                    active ? 'text-[#F5A623]' : 'text-[#A8A196] hover:text-[#F8F5EF]'
                  }`}
                >
                  {tab.label}
                  {active && <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[#F5A623]" />}
                </button>
              );
            })}
          </div>

          {/* A–Z Letter Index Strip */}
          <div className="mt-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar">
            {ALPHABET_KEYS.map((letter) => {
              const active = viewMode === 'vault' && selectedLetter === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => {
                    setViewMode('vault');
                    setSelectedLetter(letter);
                  }}
                  className={`h-7 min-w-[28px] shrink-0 rounded-md px-1.5 font-mono-num text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F5A623] text-[#0B0A0E]'
                      : 'text-[#A8A196] hover:bg-[#1D1A22] hover:text-[#F8F5EF]'
                  }`}
                >
                  {letter === '0-9' ? '#' : letter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Count & Reset */}
        {!loading && (
          <div className="mt-5 flex items-center justify-between text-xs text-[#A8A196]">
            <span className="font-mono-num">
              {displayedVault.length} {displayedVault.length === 1 ? 'title' : 'titles'} shown
            </span>
            {(selectedLang ||
              selectedType !== 'all' ||
              selectedEra !== 'all' ||
              selectedLetter !== 'ALL' ||
              activeQuery) && (
              <button
                type="button"
                onClick={() => {
                  setViewMode('vault');
                  setSelectedLang('');
                  setSelectedType('all');
                  setSelectedEra('all');
                  setSelectedLetter('ALL');
                  setSearchInput('');
                  setActiveQuery('');
                  navigateTo('/');
                }}
                className="font-semibold text-[#F5A623] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        )}

        {/* ================= BANNER / POSTER VAULT GRID ================= */}
        {loading ? (
          <div className={gridClassName} aria-label="Loading movies and series">
            {Array.from({ length: cardStyle === 'banner' ? 12 : 18 }).map((_, idx) => (
              <CardSkeleton key={idx} cardStyle={cardStyle} />
            ))}
          </div>
        ) : displayedVault.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#F8F5EF]/10 bg-[#141218] px-6 py-16 text-center">
            <Film className="mb-3 h-10 w-10 text-[#F5A623]" />
            <h3 className="font-display text-xl font-semibold text-[#F8F5EF]">
              {viewMode === 'watchlater'
                ? 'Your Watchlist is empty'
                : viewMode === 'history'
                  ? 'No watch history yet'
                  : 'No matching movies or series found'}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-[#A8A196]">
              {viewMode === 'vault'
                ? 'Try clearing your language, type, era, or letter filter to explore all worldwide movies and series.'
                : 'Save or watch any movie or series to see it here immediately.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setViewMode('vault');
                setSelectedLang('');
                setSelectedType('all');
                setSelectedEra('all');
                setSelectedLetter('ALL');
                setSearchInput('');
                setActiveQuery('');
              }}
              className="mt-5 rounded-full bg-[#F5A623] px-5 py-2 text-xs font-bold text-[#0B0A0E] hover:bg-[#FFB84D] cursor-pointer"
            >
              Browse All Worldwide
            </button>
          </div>
        ) : (
          <>
            <div className={gridClassName}>
              {displayedVault.map((item) => {
                const saved = isFavorited(item.mediaType, item.id);
                const langLabel = formatLanguageLabel(item.language);
                const kindLabel = item.mediaType === 'tv' ? 'Series' : 'Film';
                const isBanner = cardStyle === 'banner';
                return (
                  <article key={`${item.mediaType}-${item.id}`} className="group flex flex-col">
                    <div
                      className={`relative w-full overflow-hidden rounded-xl bg-[#1D1A22] ring-1 ring-[#F8F5EF]/8 transition-all duration-300 group-hover:ring-[#F5A623]/65 group-hover:-translate-y-1 group-hover:shadow-[0_18px_40px_rgba(0,0,0,0.68)] ${
                        isBanner ? 'aspect-video' : 'aspect-[2/3]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handlePlay(item)}
                        aria-label={`Watch ${item.title}`}
                        className="block h-full w-full text-left cursor-pointer"
                      >
                        <PosterArtwork
                          src={isBanner ? item.backdrop || item.poster : item.poster || item.backdrop}
                          fallbackSrc={isBanner ? item.poster : item.backdrop}
                          mediaId={item.id}
                          mediaType={item.mediaType}
                          alt={item.title}
                          title={item.title}
                          subtitle={`${kindLabel} · ${langLabel} · ${item.year}`}
                          variant={isBanner ? 'backdrop' : 'poster'}
                          className="transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      </button>

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A0E]/88 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

                      <div className="absolute right-2 top-2 flex items-center gap-1.5 opacity-95 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleSave(item);
                          }}
                          aria-label={saved ? 'Remove from Watchlist' : 'Save to Watchlist'}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-colors cursor-pointer ${
                            saved
                              ? 'border-[#F5A623] bg-[#F5A623] text-[#0B0A0E]'
                              : 'border-[#F8F5EF]/20 bg-[#0B0A0E]/75 text-[#F8F5EF] hover:border-[#F5A623]'
                          }`}
                        >
                          {saved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspect(item);
                          }}
                          aria-label={`Details for ${item.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F8F5EF]/20 bg-[#0B0A0E]/75 text-[#F8F5EF] backdrop-blur-md transition-colors hover:border-[#F5A623] cursor-pointer"
                        >
                          <Info className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePlay(item)}
                        aria-label={`Play ${item.title}`}
                        className="absolute bottom-2.5 left-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-[#F5A623] px-3.5 text-[11px] font-bold text-[#0B0A0E] opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 cursor-pointer"
                      >
                        <Play className="h-3 w-3 fill-current" />
                        <span>{item.mediaType === 'tv' ? 'Watch Ep 1' : 'Watch'}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onInspect(item)}
                      className="mt-2.5 line-clamp-1 text-left text-[13px] font-semibold text-[#F8F5EF] transition-colors group-hover:text-[#F5A623] cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <p className="mt-0.5 truncate font-mono-num text-[11px] text-[#A8A196]">
                      {kindLabel} · {langLabel} · {item.year} · ★ {item.score}
                    </p>
                  </article>
                );
              })}

              {loadingMore &&
                Array.from({ length: cardStyle === 'banner' ? 4 : 6 }).map((_, idx) => (
                  <CardSkeleton key={`more-${idx}`} cardStyle={cardStyle} />
                ))}
            </div>

            {viewMode === 'vault' && (
              <div ref={sentinelRef} className="mt-12 flex flex-col items-center justify-center gap-3">
                {hasMore ? (
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => void loadNextPage()}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F8F5EF]/15 bg-[#141218] px-7 text-xs font-semibold uppercase tracking-wider text-[#F8F5EF] transition-colors hover:border-[#F5A623] hover:text-[#F5A623] disabled:opacity-50 cursor-pointer"
                  >
                    {loadingMore ? (
                      <span>Loading more titles…</span>
                    ) : (
                      <>
                        <span>Load More Movies &amp; Series</span>
                        <ChevronRight className="h-4 w-4 text-[#F5A623]" />
                      </>
                    )}
                  </button>
                ) : (
                  <p className="flex items-center gap-1.5 text-xs text-[#A8A196]">
                    <Bookmark className="h-3.5 w-3.5 text-[#F5A623]" />
                    <span>All matching titles loaded</span>
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
