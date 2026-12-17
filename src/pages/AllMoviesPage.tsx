import {
  Bookmark,
  Check,
  ChevronRight,
  Clock,
  Compass,
  Film,
  Flame,
  History,
  Home,
  Info,
  Languages,
  Menu,
  MoreVertical,
  Play,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import PosterArtwork from '../components/PosterArtwork';
import { fetchAllMoviesAZ, type AllMoviesSortMode } from '../lib/api';
import { openPlatformLauncher } from '../lib/platform';
import { buildPlayUrl, navigateTo, useAppLocation } from '../lib/router';
import {
  getAllFavorites,
  getAllPlayRecords,
  isFavorited,
  subscribeVaultUpdates,
  toggleFavorite,
} from '../lib/vaultStorage';
import type { MediaSummary } from '../shared/types';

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

const GENRE_CHIPS: Array<{ id: string; label: string }> = [
  { id: '', label: 'All' },
  { id: 'hindi', label: 'Bollywood / Hindi' },
  { id: 'south', label: 'South Indian' },
  { id: 'korean', label: 'Korean' },
  { id: 'anime', label: 'Anime Movies' },
  { id: 'marvel', label: 'Marvel & Heroes' },
  { id: 'kids', label: 'Kids & Family' },
  { id: 'latest', label: '2024–2026' },
  { id: 'top', label: 'Top Rated' },
  { id: '28', label: 'Action' },
  { id: '878', label: 'Sci-Fi' },
  { id: '53', label: 'Thriller' },
  { id: '18', label: 'Drama' },
  { id: '35', label: 'Comedy' },
  { id: '27', label: 'Horror' },
  { id: '80', label: 'Crime' },
  { id: '12', label: 'Adventure' },
  { id: '10749', label: 'Romance' },
];

const AVATAR_SWATCHES = [
  'bg-[#991B1B] text-white',
  'bg-[#1E40AF] text-white',
  'bg-[#065F46] text-white',
  'bg-[#6B21A8] text-white',
  'bg-[#9A3412] text-white',
  'bg-[#3F3F46] text-white',
  'bg-[#0F766E] text-white',
];

function formatDurationLabel(movie: MediaSummary): string {
  if (movie.runtime && movie.runtime > 0) {
    const hrs = Math.floor(movie.runtime / 60);
    const mins = movie.runtime % 60;
    return hrs > 0 ? `${hrs}h ${String(mins).padStart(2, '0')}m` : `${mins}m`;
  }
  return movie.year && movie.year !== 'N/A' ? `${movie.year} · HD` : 'HD';
}

function getChannelAvatarSwatch(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  return AVATAR_SWATCHES[Math.abs(hash) % AVATAR_SWATCHES.length];
}

function YouTubeSkeletonCard() {
  return (
    <div className="flex flex-col">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#222222] animate-pulse">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.04] to-transparent" />
      </div>
      <div className="mt-3 flex items-start gap-3">
        <div className="h-9 w-9 shrink-0 rounded-full bg-[#242424] animate-pulse" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-4 w-[88%] rounded bg-[#242424] animate-pulse" />
          <div className="h-3.5 w-[56%] rounded bg-[#202020] animate-pulse" />
        </div>
      </div>
    </div>
  );
}

type GuideViewMode = 'feed' | 'watchlater' | 'history';

export default function AllMoviesPage({ onInspect }: AllMoviesPageProps) {
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileGuideOpen, setMobileGuideOpen] = useState(false);

  const [viewMode, setViewMode] = useState<GuideViewMode>('feed');
  const [selectedLetter, setSelectedLetter] = useState<string>('ALL');
  const [selectedGenre, setSelectedGenre] = useState<string>('');
  const [sortMode, setSortMode] = useState<AllMoviesSortMode>('popular');
  const loc = useAppLocation();
  const initialQuery = loc.params.get('q') || '';
  const [searchInput, setSearchInput] = useState<string>(initialQuery);
  const [activeQuery, setActiveQuery] = useState<string>(initialQuery.trim());

  const [movies, setMovies] = useState<MediaSummary[]>([]);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [vaultTick, setVaultTick] = useState<number>(0);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const requestSeqRef = useRef<number>(0);

  useEffect(() => {
    const urlQ = (loc.params.get('q') || '').trim();
    if (urlQ) {
      setSearchInput(urlQ);
      setActiveQuery(urlQ);
      setViewMode('feed');
    }
  }, [loc.search, loc.params]);

  useEffect(() => {
    return subscribeVaultUpdates(() => setVaultTick((t) => t + 1));
  }, []);

  // Debounce search input cleanly without blocking Enter key
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveQuery(searchInput.trim());
    }, 340);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadFirstPage = useCallback(async () => {
    if (viewMode !== 'feed') {
      setLoading(false);
      return;
    }
    const seq = ++requestSeqRef.current;
    setLoading(true);
    setPage(1);

    try {
      const data = await fetchAllMoviesAZ({
        letter: selectedLetter,
        genre: selectedGenre,
        sort: sortMode,
        q: activeQuery,
        page: 1,
      });
      if (requestSeqRef.current !== seq) return;
      setMovies(data.results);
      setPage(1);
      setHasMore(data.hasMore);
    } finally {
      if (requestSeqRef.current === seq) {
        setLoading(false);
      }
    }
  }, [viewMode, selectedLetter, selectedGenre, sortMode, activeQuery]);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  const loadNextPage = useCallback(async () => {
    if (viewMode !== 'feed' || loading || loadingMore || !hasMore) return;
    const seq = requestSeqRef.current;
    const nextPg = page + 1;
    setLoadingMore(true);

    try {
      const data = await fetchAllMoviesAZ({
        letter: selectedLetter,
        genre: selectedGenre,
        sort: sortMode,
        q: activeQuery,
        page: nextPg,
      });
      if (requestSeqRef.current !== seq) return;
      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const fresh = data.results.filter((m) => !seen.has(m.id));
        return [...prev, ...fresh];
      });
      setPage(nextPg);
      setHasMore(data.hasMore && data.results.length > 0);
    } finally {
      if (requestSeqRef.current === seq) {
        setLoadingMore(false);
      }
    }
  }, [viewMode, loading, loadingMore, hasMore, page, selectedLetter, selectedGenre, sortMode, activeQuery]);

  // Smooth YouTube infinite scroll when nearing bottom
  useEffect(() => {
    const target = sentinelRef.current;
    if (!target || viewMode !== 'feed' || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadNextPage();
        }
      },
      { rootMargin: '320px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [viewMode, hasMore, loading, loadNextPage]);

  const watchLaterMovies = useMemo<MediaSummary[]>(() => {
    return getAllFavorites()
      .filter((f) => f.mediaType === 'movie')
      .map((f) => ({
        id: f.tmdbId,
        mediaType: 'movie',
        category: 'movie',
        title: f.title,
        overview: '',
        poster: f.poster,
        backdrop: f.poster,
        score: f.score || '7.8',
        voteCount: 100,
        year: f.year || 'N/A',
        releaseDate: '',
        runtime: null,
        seasons: null,
        episodes: null,
        genreIds: [],
        genres: f.genres?.length ? f.genres : ['Saved Movie'],
        language: 'en',
        popularity: 80,
      }));
  }, [vaultTick]);

  const historyMovies = useMemo<MediaSummary[]>(() => {
    return getAllPlayRecords()
      .filter((r) => r.mediaType === 'movie')
      .map((r) => ({
        id: r.tmdbId,
        mediaType: 'movie',
        category: 'movie',
        title: r.title,
        overview: '',
        poster: r.poster,
        backdrop: r.backdrop || r.poster,
        score: r.score || '7.8',
        voteCount: 100,
        year: r.year || 'N/A',
        releaseDate: '',
        runtime: null,
        seasons: null,
        episodes: null,
        genreIds: [],
        genres: ['Watched Recently'],
        language: 'en',
        popularity: 75,
      }));
  }, [vaultTick]);

  const displayedMovies =
    viewMode === 'watchlater' ? watchLaterMovies : viewMode === 'history' ? historyMovies : movies;

  const handlePlayMovie = (movie: MediaSummary) => {
    navigateTo(
      buildPlayUrl({
        tmdbId: movie.id,
        mediaType: 'movie',
        title: movie.title,
        year: movie.year,
        poster: movie.poster || movie.backdrop,
        score: movie.score,
      }),
    );
  };

  const handleSelectLetter = (letter: string) => {
    setViewMode('feed');
    setSelectedLetter(letter);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPreset = (opts: {
    mode?: GuideViewMode;
    letter?: string;
    genre?: string;
    sort?: AllMoviesSortMode;
  }) => {
    setViewMode(opts.mode ?? 'feed');
    if (opts.letter !== undefined) setSelectedLetter(opts.letter);
    if (opts.genre !== undefined) setSelectedGenre(opts.genre);
    if (opts.sort !== undefined) setSortMode(opts.sort);
    setMobileGuideOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isBusy = loading || loadingMore;

  const activeSectionHeading =
    viewMode === 'watchlater'
      ? 'Watch Later'
      : viewMode === 'history'
        ? 'Watch History'
        : activeQuery
          ? `Search results for "${activeQuery}"`
          : selectedLetter !== 'ALL'
            ? `Movies Starting With "${selectedLetter}"`
            : selectedGenre
              ? `${GENRE_CHIPS.find((g) => g.id === selectedGenre)?.label || 'Filtered'} Movies`
              : sortMode === 'az'
                ? 'All Movies · A–Z Complete Directory'
                : sortMode === 'rating'
                  ? 'Top Rated Movies'
                  : sortMode === 'newest'
                    ? 'Latest Movie Releases'
                    : 'All Movies · Recommended';

  return (
    <div className="min-h-screen bg-[#0F0F0F] pt-[68px] text-[#F1F1F1]">
      {/* YouTube Signature Top Red Progress Sweep Bar */}
      {isBusy && (
        <div
          aria-hidden="true"
          className="fixed left-0 right-0 top-[64px] z-[60] h-[2.5px] overflow-hidden bg-white/10"
        >
          <div className="h-full w-1/2 animate-[dxBarFill_1.1s_ease-in-out_infinite] bg-[#FF0000] shadow-[0_0_12px_#FF0000]" />
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1680px]">
        {/* ================= DESKTOP YOUTUBE LEFT GUIDE RAIL ================= */}
        <aside
          className={`hidden md:flex shrink-0 flex-col border-r border-white/[0.08] bg-[#0F0F0F] transition-all duration-200 sticky top-[68px] h-[calc(100vh-68px)] overflow-y-auto no-scrollbar ${
            sidebarExpanded ? 'w-[224px] px-3 py-3' : 'w-[76px] px-1.5 py-3 items-center'
          }`}
          aria-label="YouTube Movie Navigation"
        >
          {/* Toggle Guide Button */}
          <button
            type="button"
            onClick={() => setSidebarExpanded((v) => !v)}
            className={`mb-2 flex min-h-[40px] items-center gap-4 rounded-xl px-3 text-sm font-medium text-[#F1F1F1] hover:bg-[#272727] cursor-pointer ${
              sidebarExpanded ? 'w-full' : 'justify-center w-12 px-0'
            }`}
            title="Toggle Sidebar"
          >
            <Menu className="h-5 w-5 shrink-0" />
            {sidebarExpanded && <span className="truncate font-semibold">All Movies Guide</span>}
          </button>

          {/* Primary Feed Links */}
          <div className="space-y-1">
            {[
              {
                label: 'Home',
                icon: Home,
                active: viewMode === 'feed' && selectedLetter === 'ALL' && !selectedGenre && sortMode === 'popular',
                onClick: () => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: '', sort: 'popular' }),
              },
              {
                label: 'A–Z Index',
                icon: Compass,
                active: viewMode === 'feed' && (sortMode === 'az' || selectedLetter !== 'ALL'),
                onClick: () => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: '', sort: 'az' }),
              },
              {
                label: 'Top Rated',
                icon: Star,
                active: viewMode === 'feed' && sortMode === 'rating',
                onClick: () => handleSelectPreset({ mode: 'feed', letter: 'ALL', sort: 'rating' }),
              },
              {
                label: 'New Releases',
                icon: Flame,
                active: viewMode === 'feed' && sortMode === 'newest',
                onClick: () => handleSelectPreset({ mode: 'feed', letter: 'ALL', sort: 'newest' }),
              },
              {
                label: 'Hindi Cinema',
                icon: Languages,
                active: viewMode === 'feed' && selectedGenre === 'hindi',
                onClick: () => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: 'hindi', sort: 'popular' }),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.onClick}
                  className={`flex min-h-[42px] items-center rounded-xl transition-colors cursor-pointer ${
                    sidebarExpanded ? 'w-full gap-4 px-3' : 'w-14 flex-col justify-center gap-1 py-2 px-1'
                  } ${
                    item.active
                      ? 'bg-[#272727] font-semibold text-white'
                      : 'text-[#F1F1F1]/85 hover:bg-[#212121] hover:text-white'
                  }`}
                >
                  <Icon className={`h-5 w-5 shrink-0 ${item.active ? 'text-[#FF0000]' : ''}`} />
                  <span className={sidebarExpanded ? 'truncate text-[14px]' : 'text-[10px] truncate max-w-full'}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expanded Quick Collections & Genres */}
          {sidebarExpanded && (
            <>
              <div className="my-3 border-t border-white/10" />
              <p className="px-3 pb-1.5 text-[12px] font-bold uppercase tracking-wider text-white/50">
                Collections &amp; Genres
              </p>
              <div className="space-y-0.5">
                {[
                  { id: 'south', label: 'South Indian' },
                  { id: 'korean', label: 'Korean Cinema' },
                  { id: 'anime', label: 'Anime Movies' },
                  { id: 'marvel', label: 'Marvel & Heroes' },
                  { id: 'kids', label: 'Kids & Family' },
                  { id: '28', label: 'Action' },
                  { id: '878', label: 'Sci-Fi' },
                  { id: '53', label: 'Thriller' },
                  { id: '27', label: 'Horror' },
                  { id: '35', label: 'Comedy' },
                  { id: '18', label: 'Drama' },
                ].map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => handleSelectPreset({ mode: 'feed', genre: g.id })}
                    className={`flex min-h-[38px] w-full items-center gap-3.5 rounded-xl px-3 text-[13px] transition-colors cursor-pointer ${
                      viewMode === 'feed' && selectedGenre === g.id
                        ? 'bg-[#272727] font-semibold text-white'
                        : 'text-[#AAAAAA] hover:bg-[#212121] hover:text-white'
                    }`}
                  >
                    <Film className="h-4 w-4 shrink-0 text-[#FF0000]/80" />
                    <span className="truncate">{g.label}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* User Library Section */}
          <div className="my-3 w-full border-t border-white/10" />
          {sidebarExpanded && (
            <p className="px-3 pb-1.5 text-[12px] font-bold uppercase tracking-wider text-white/50">
              You
            </p>
          )}
          <div className="space-y-1 w-full">
            <button
              type="button"
              onClick={() => handleSelectPreset({ mode: 'watchlater' })}
              className={`flex min-h-[42px] items-center rounded-xl transition-colors cursor-pointer ${
                sidebarExpanded ? 'w-full gap-4 px-3' : 'w-14 flex-col justify-center gap-1 py-2 px-1 mx-auto'
              } ${
                viewMode === 'watchlater'
                  ? 'bg-[#272727] font-semibold text-white'
                  : 'text-[#F1F1F1]/85 hover:bg-[#212121]'
              }`}
            >
              <Clock className={`h-5 w-5 shrink-0 ${viewMode === 'watchlater' ? 'text-[#FF0000]' : ''}`} />
              <span className={sidebarExpanded ? 'truncate text-[14px]' : 'text-[10px]'}>Watch Later</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectPreset({ mode: 'history' })}
              className={`flex min-h-[42px] items-center rounded-xl transition-colors cursor-pointer ${
                sidebarExpanded ? 'w-full gap-4 px-3' : 'w-14 flex-col justify-center gap-1 py-2 px-1 mx-auto'
              } ${
                viewMode === 'history'
                  ? 'bg-[#272727] font-semibold text-white'
                  : 'text-[#F1F1F1]/85 hover:bg-[#212121]'
              }`}
            >
              <History className={`h-5 w-5 shrink-0 ${viewMode === 'history' ? 'text-[#FF0000]' : ''}`} />
              <span className={sidebarExpanded ? 'truncate text-[14px]' : 'text-[10px]'}>History</span>
            </button>

            <button
              type="button"
              onClick={() => openPlatformLauncher()}
              className={`flex min-h-[42px] items-center rounded-xl text-[#AAAAAA] transition-colors hover:bg-[#212121] hover:text-white cursor-pointer ${
                sidebarExpanded ? 'w-full gap-4 px-3' : 'w-14 flex-col justify-center gap-1 py-2 px-1 mx-auto'
              }`}
            >
              <Sparkles className="h-5 w-5 shrink-0 text-[#FF0000]" />
              <span className={sidebarExpanded ? 'truncate text-[14px]' : 'text-[10px]'}>Apps</span>
            </button>
          </div>
        </aside>

        {/* ================= MAIN YOUTUBE WORKSPACE ================= */}
        <div className="min-w-0 flex-1 px-3 sm:px-6 lg:px-8 pb-20">
          {/* Sticky YouTube Search + Filter Chips + Full A-Z Bar */}
          <div className="sticky top-[64px] z-30 -mx-3 sm:-mx-6 lg:-mx-8 border-b border-white/[0.08] bg-[#0F0F0F]/95 px-3 sm:px-6 lg:px-8 pt-3 pb-3 backdrop-blur-md">
            {/* Top Search + Sort + Mobile Menu Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 flex-1 min-w-[240px] max-w-2xl">
                <button
                  type="button"
                  onClick={() => setMobileGuideOpen((v) => !v)}
                  aria-label="Open A-Z Guide Menu"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#212121] text-white hover:bg-[#303030] md:hidden cursor-pointer"
                >
                  <Menu className="h-5 w-5" />
                </button>

                {/* Authentic YouTube Search Box */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setViewMode('feed');
                    setActiveQuery(searchInput.trim());
                  }}
                  className="flex flex-1 items-center"
                >
                  <div className="relative flex flex-1 items-center">
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => {
                        setViewMode('feed');
                        setSearchInput(e.target.value);
                      }}
                      placeholder="Search any movie A–Z..."
                      className="h-10 w-full rounded-l-full border border-[#303030] bg-[#121212] pl-4 pr-9 text-sm text-[#F1F1F1] placeholder-[#717171] outline-none transition-colors focus:border-[#3EA6FF]"
                    />
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchInput('');
                          setActiveQuery('');
                        }}
                        aria-label="Clear movie search"
                        className="absolute right-2 flex h-7 w-7 items-center justify-center rounded-full text-[#AAAAAA] hover:bg-white/10 hover:text-white cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    aria-label="Search movies"
                    className="flex h-10 w-14 shrink-0 items-center justify-center rounded-r-full border border-l-0 border-[#303030] bg-[#222222] text-[#F1F1F1] transition-colors hover:bg-[#303030] cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>
              </div>

              {/* Sort Controls + View Mode Shortcut */}
              <div className="flex items-center gap-2">
                <select
                  value={sortMode}
                  onChange={(e) => {
                    setViewMode('feed');
                    setSortMode(e.target.value as AllMoviesSortMode);
                  }}
                  aria-label="Sort movies"
                  className="h-10 rounded-full border border-[#303030] bg-[#212121] px-3.5 text-xs font-semibold text-[#F1F1F1] outline-none hover:bg-[#2E2E2E] cursor-pointer"
                >
                  <option value="popular">Popular</option>
                  <option value="az">Sort A → Z</option>
                  <option value="za">Sort Z → A</option>
                  <option value="rating">Top Rated</option>
                  <option value="newest">Newest Year</option>
                </select>

                <button
                  type="button"
                  onClick={() => setViewMode(viewMode === 'watchlater' ? 'feed' : 'watchlater')}
                  className={`hidden sm:inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    viewMode === 'watchlater'
                      ? 'bg-[#F1F1F1] text-[#0F0F0F]'
                      : 'bg-[#212121] text-[#F1F1F1] hover:bg-[#303030]'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>Watch Later ({watchLaterMovies.length})</span>
                </button>
              </div>
            </div>

            {/* Row 2: Authentic YouTube Category Chips */}
            <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {GENRE_CHIPS.map((chip) => {
                const isActive = viewMode === 'feed' && selectedGenre === chip.id;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => {
                      setViewMode('feed');
                      setSelectedGenre(chip.id);
                    }}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#F1F1F1] text-[#0F0F0F] font-semibold'
                        : 'bg-[#272727] text-[#F1F1F1] hover:bg-[#3F3F3F]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            {/* Row 3: Complete A–Z Letter Index Strip */}
            <div className="mt-2.5 flex items-center gap-1 overflow-x-auto no-scrollbar sm:flex-wrap">
              {ALPHABET_KEYS.map((letter) => {
                const active = viewMode === 'feed' && selectedLetter === letter;
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleSelectLetter(letter)}
                    className={`relative shrink-0 min-w-[30px] h-8 px-2 rounded-md font-mono-num text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FF0000] text-white shadow-[0_2px_10px_rgba(255,0,0,0.4)]'
                        : 'bg-[#181818] text-[#AAAAAA] hover:bg-[#272727] hover:text-white'
                    }`}
                  >
                    {letter === '0-9' ? '#' : letter}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Slide-down Guide Menu */}
          {mobileGuideOpen && (
            <div className="mt-3 rounded-2xl border border-white/10 bg-[#181818] p-3 md:hidden">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: '', sort: 'popular' })}
                  className="flex items-center gap-2 rounded-xl bg-[#272727] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <Home className="h-4 w-4 text-[#FF0000]" />
                  <span>Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: '', sort: 'az' })}
                  className="flex items-center gap-2 rounded-xl bg-[#272727] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <Compass className="h-4 w-4 text-[#FF0000]" />
                  <span>A–Z Movies</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset({ mode: 'watchlater' })}
                  className="flex items-center gap-2 rounded-xl bg-[#272727] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <Clock className="h-4 w-4 text-[#FF0000]" />
                  <span>Watch Later</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset({ mode: 'history' })}
                  className="flex items-center gap-2 rounded-xl bg-[#272727] px-3 py-2.5 text-xs font-semibold text-white"
                >
                  <History className="h-4 w-4 text-[#FF0000]" />
                  <span>History</span>
                </button>
              </div>
            </div>
          )}

          {/* Active Feed Header Line */}
          <div className="mt-5 mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-9 items-center justify-center rounded-md bg-[#FF0000]">
                <Play className="h-3.5 w-3.5 fill-white text-white" />
              </span>
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#F1F1F1]">
                {activeSectionHeading}
              </h1>
            </div>

            {!loading && (
              <p className="font-mono-num text-xs text-[#AAAAAA]">
                {displayedMovies.length} {displayedMovies.length === 1 ? 'movie' : 'movies'} loaded
              </p>
            )}
          </div>

          {/* ================= SKELETON SHIMMER LOADING GRID ================= */}
          {loading ? (
            <div
              className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
              aria-label="Loading movies"
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <YouTubeSkeletonCard key={i} />
              ))}
            </div>
          ) : displayedMovies.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#181818] px-6 py-16 text-center">
              <Film className="mb-3 h-10 w-10 text-[#FF0000]" />
              <h2 className="font-display text-lg font-bold text-white">
                {viewMode === 'watchlater'
                  ? 'No movies saved to Watch Later yet'
                  : viewMode === 'history'
                    ? 'No watch history yet'
                    : 'No matching movies found'}
              </h2>
              <p className="mt-1 max-w-md text-sm text-[#AAAAAA]">
                {viewMode === 'feed'
                  ? 'Try switching letters or clearing your genre filter to browse all A–Z movies.'
                  : 'Save or watch any movie from the A–Z feed and it will appear right here.'}
              </p>
              <button
                type="button"
                onClick={() => handleSelectPreset({ mode: 'feed', letter: 'ALL', genre: '', sort: 'popular' })}
                className="mt-5 rounded-full bg-[#F1F1F1] px-5 py-2 text-xs font-bold text-[#0F0F0F] hover:bg-white cursor-pointer"
              >
                Browse All Movies
              </button>
            </div>
          ) : (
            <>
              {/* ================= YOUTUBE WIDESCREEN VIDEO GRID ================= */}
              <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
                {displayedMovies.map((movie) => {
                  const saved = isFavorited('movie', movie.id);
                  const swatch = getChannelAvatarSwatch(movie.title);
                  const initial = movie.title.trim().slice(0, 1).toUpperCase() || 'M';
                  const durationText = formatDurationLabel(movie);
                  const genreSummary =
                    movie.language === 'hi'
                      ? `Hindi Cinema · ${movie.genres[0] || 'Movie'}`
                      : ['ta', 'te', 'ml', 'kn'].includes(movie.language)
                        ? `South Indian · ${movie.genres[0] || 'Movie'}`
                        : movie.language === 'ko'
                          ? `Korean Cinema · ${movie.genres[0] || 'Movie'}`
                          : movie.language === 'ja' && movie.genreIds.includes(16)
                            ? `Anime Feature · ${movie.genres[0] || 'Movie'}`
                            : movie.genres.slice(0, 2).join(' · ') || 'Feature Film';

                  return (
                    <article key={movie.id} className="group flex flex-col">
                      {/* 16:9 YouTube Widescreen Thumbnail */}
                      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#1F1F1F]">
                        <button
                          type="button"
                          onClick={() => handlePlayMovie(movie)}
                          aria-label={`Play ${movie.title}`}
                          className="block h-full w-full text-left cursor-pointer"
                        >
                          <PosterArtwork
                            src={movie.backdrop || movie.poster}
                            alt={movie.title}
                            title={movie.title}
                            subtitle={movie.year}
                            variant="backdrop"
                            className="transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        </button>

                        {/* Hover subtle cinema scrim + quick play & bookmark buttons */}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />

                        <div className="absolute right-2 top-2 flex items-center gap-1.5 opacity-95 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(movie);
                            }}
                            title={saved ? 'Remove from Watch Later' : 'Save to Watch Later'}
                            aria-label={saved ? 'Remove from Watch Later' : 'Save to Watch Later'}
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-black/85 text-white hover:bg-[#FF0000] cursor-pointer"
                          >
                            {saved ? <Check className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onInspect(movie);
                            }}
                            title="Movie Info & Trailer"
                            aria-label="Movie Info"
                            className="flex h-8 w-8 items-center justify-center rounded-md bg-black/85 text-white hover:bg-[#3EA6FF] hover:text-black cursor-pointer"
                          >
                            <Info className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Bottom-Left Quick Watch Indicator */}
                        <button
                          type="button"
                          onClick={() => handlePlayMovie(movie)}
                          className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-[#FF0000] px-2 py-0.5 text-[11px] font-bold text-white opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 cursor-pointer"
                        >
                          <Play className="h-3 w-3 fill-white" />
                          <span>PLAY</span>
                        </button>

                        {/* Signature YouTube Bottom-Right Timestamp Badge */}
                        <span className="pointer-events-none absolute bottom-2 right-2 rounded bg-black/85 px-1.5 py-0.5 font-mono-num text-[11px] font-semibold text-white">
                          {durationText}
                        </span>
                      </div>

                      {/* YouTube Video Footer Metadata */}
                      <div className="mt-3 flex items-start gap-3">
                        {/* Channel Initial Avatar */}
                        <button
                          type="button"
                          onClick={() => onInspect(movie)}
                          title={`${movie.title} details`}
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-sm font-extrabold border border-white/10 transition-transform hover:scale-105 cursor-pointer ${swatch}`}
                        >
                          {initial}
                        </button>

                        {/* Clean Typographic Video Text */}
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => handlePlayMovie(movie)}
                            className="block w-full text-left font-sans text-[15px] font-semibold leading-snug text-[#F1F1F1] line-clamp-2 hover:text-white cursor-pointer"
                          >
                            {movie.title}
                          </button>
                          <p className="mt-1 truncate text-[13px] text-[#AAAAAA]">{genreSummary}</p>
                          <p className="mt-0.5 truncate font-mono-num text-[12px] text-[#AAAAAA]">
                            ★ {movie.score} · {movie.year} · HD
                          </p>
                        </div>

                        {/* Details Overflow Action */}
                        <button
                          type="button"
                          onClick={() => onInspect(movie)}
                          aria-label={`More details about ${movie.title}`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#AAAAAA] transition-colors hover:bg-[#272727] hover:text-white cursor-pointer"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Progressive Loading Row Skeletons When Fetching Next Page */}
                {loadingMore &&
                  Array.from({ length: 4 }).map((_, idx) => <YouTubeSkeletonCard key={`more-${idx}`} />)}
              </div>

              {/* Infinite Scroll Sentinel + Manual Load More Trigger */}
              {viewMode === 'feed' && (
                <div ref={sentinelRef} className="mt-10 flex flex-col items-center justify-center gap-3">
                  {hasMore ? (
                    <button
                      type="button"
                      disabled={loadingMore}
                      onClick={() => void loadNextPage()}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#303030] bg-[#181818] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F1F1F1] transition-colors hover:bg-[#272727] disabled:opacity-50 cursor-pointer"
                    >
                      {loadingMore ? (
                        <span>Loading Next Batch...</span>
                      ) : (
                        <>
                          <span>Load More Movies</span>
                          <ChevronRight className="h-4 w-4 text-[#FF0000]" />
                        </>
                      )}
                    </button>
                  ) : (
                    <p className="flex items-center gap-1.5 text-xs text-[#717171]">
                      <Bookmark className="h-3.5 w-3.5" />
                      <span>All available matching movies loaded</span>
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
