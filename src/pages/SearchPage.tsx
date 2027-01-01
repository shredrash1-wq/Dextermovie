import { Check, Info, Play, Plus, Search, Trash2, TrendingUp, Users, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import PosterArtwork from '../components/PosterArtwork';
import { fetchSearchTitles } from '../lib/api';
import { buildPlayUrl, navigateTo, useAppLocation } from '../lib/router';
import {
  addSearchHistory,
  clearSearchHistory,
  getSearchHistory,
  isFavorited,
  removeSearchHistory,
  subscribeVaultUpdates,
  toggleFavorite,
} from '../lib/vaultStorage';
import type { MediaSummary, PersonResult, StreamingPlatform, UserProfile } from '../shared/types';
import { getHeroVaultItems } from '../shared/vaultCatalog';

interface SearchPageProps {
  platform?: StreamingPlatform;
  activeProfile?: UserProfile;
  onInspect: (item: MediaSummary) => void;
}

const WORLD_TOPICS = [
  'Ramayana',
  'King',
  'Spider-Man',
  'Avengers: Doomsday',
  'Squid Game',
  'Money Heist',
  'Purna Bahadur Ko Sarangi',
  'Puaada',
  'Mirzapur',
  'Solo Leveling',
  'Train to Busan',
  'Dark',
  'Lupin',
  'Godzilla Minus One',
  'Pushpa 2',
];

function langLabelFor(lang?: string): string {
  const map: Record<string, string> = {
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
  return (lang && map[lang]) || (lang ? lang.toUpperCase() : 'World');
}

export default function SearchPage({ onInspect }: SearchPageProps) {
  const loc = useAppLocation();
  const initialQuery = loc.params.get('q') || '';

  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [results, setResults] = useState<MediaSummary[]>([]);
  const [people, setPeople] = useState<PersonResult[]>([]);
  const [topSearches] = useState<MediaSummary[]>(() => getHeroVaultItems(false, 'allmovies'));
  const [filterTab, setFilterTab] = useState<'all' | 'movie' | 'tv' | 'people'>('all');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>(() => getSearchHistory());
  const [, setTick] = useState(0);

  useEffect(() => {
    setHistory(getSearchHistory());
    return subscribeVaultUpdates(() => {
      setHistory(getSearchHistory());
      setTick((t) => t + 1);
    });
  }, []);

  useEffect(() => {
    const q = loc.params.get('q') || '';
    setQuery(q);
    setDebouncedQuery(q);
  }, [loc.search]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 180);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (!trimmed) {
      setResults(topSearches);
      setPeople([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchSearchTitles(trimmed, false, 'allmovies')
      .then((data) => {
        if (!cancelled) {
          setResults(data.results);
          setPeople(data.people);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, topSearches]);

  const executeSearch = (term: string) => {
    const trimmed = term.trim();
    setQuery(term);
    setDebouncedQuery(term);
    if (trimmed) {
      addSearchHistory(trimmed);
      navigateTo(`/search?q=${encodeURIComponent(trimmed)}`, true);
    } else {
      navigateTo('/search', true);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  const filteredMedia = results.filter((item) => {
    if (filterTab === 'movie') return item.mediaType === 'movie';
    if (filterTab === 'tv') return item.mediaType === 'tv';
    if (filterTab === 'people') return false;
    return true;
  });

  const showPeople = (filterTab === 'all' || filterTab === 'people') && people.length > 0;
  const heroMatch =
    debouncedQuery.trim() && filteredMedia.length > 0 && filterTab === 'all'
      ? filteredMedia[0]
      : null;
  const remainingGrid = heroMatch ? filteredMedia.slice(1) : filteredMedia;

  const playItem = (item: MediaSummary) => {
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
        lang: item.language === 'hi' || item.language === 'ne' ? item.language : 'en',
      }),
    );
  };

  return (
    <div className="min-h-screen w-full bg-[#0B0A0E] px-4 pb-16 pt-24 text-[#F8F5EF] sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1360px]">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono-num text-[11px] uppercase tracking-[0.16em] text-[#F5A623]">
              Global Cinema &amp; Series Vault
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[#F8F5EF] sm:text-4xl">
              Search Worldwide
            </h1>
          </div>
          <span className="text-xs text-[#A8A196]">
            Movies, TV series, anime &amp; actors in every language
          </span>
        </div>

        <form onSubmit={handleSubmit} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#F5A623]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Hindi, Nepali, English, Korean, Japanese, Spanish, French movies & series…"
            className="h-14 w-full rounded-full border border-[#F8F5EF]/15 bg-[#141218] pl-12 pr-32 text-sm text-[#F8F5EF] placeholder:text-[#A8A196] transition-colors focus:border-[#F5A623]/80 focus:outline-none sm:text-base"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => executeSearch('')}
              className="absolute right-24 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-[#A8A196] hover:text-[#F8F5EF] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-2 top-1/2 h-10 -translate-y-1/2 rounded-full bg-[#F5A623] px-5 text-xs font-bold uppercase tracking-wide text-[#0B0A0E] transition-colors hover:bg-[#FFB84D] cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <span className="shrink-0 whitespace-nowrap text-xs text-[#A8A196]">Trending:</span>
          {WORLD_TOPICS.map((topic) => {
            const active = debouncedQuery.trim().toLowerCase() === topic.toLowerCase();
            return (
              <button
                key={topic}
                type="button"
                onClick={() => executeSearch(topic)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#F5A623] bg-[#F5A623] text-[#0B0A0E]'
                    : 'border-[#F8F5EF]/12 bg-[#141218] text-[#F8F5EF]/80 hover:border-[#F5A623]/60 hover:text-[#F5A623]'
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>

        {history.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#A8A196]">Recent:</span>
            {history.map((term) => (
              <div
                key={term}
                className="flex items-center overflow-hidden rounded-full border border-[#F8F5EF]/12 bg-[#141218]"
              >
                <button
                  type="button"
                  onClick={() => executeSearch(term)}
                  className="px-3 py-1 text-xs text-[#F8F5EF] hover:bg-white/5 cursor-pointer"
                >
                  {term}
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${term}`}
                  onClick={() => removeSearchHistory(term)}
                  className="border-l border-[#F8F5EF]/10 px-2 py-1 text-[#A8A196] hover:text-[#F8F5EF] cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={clearSearchHistory}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#A8A196] hover:text-[#F5A623] cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear</span>
            </button>
          </div>
        )}

        {debouncedQuery.trim() && (
          <div className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-[#F8F5EF]/10 pb-3.5">
            {(
              [
                { id: 'all', label: `All (${results.length + people.length})` },
                { id: 'movie', label: `Movies (${results.filter((r) => r.mediaType === 'movie').length})` },
                { id: 'tv', label: `Series (${results.filter((r) => r.mediaType === 'tv').length})` },
                { id: 'people', label: `Cast & Crew (${people.length})` },
              ] as Array<{ id: 'all' | 'movie' | 'tv' | 'people'; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-[#F5A623] text-[#0B0A0E]'
                    : 'border border-[#F8F5EF]/12 bg-[#141218] text-[#A8A196] hover:text-[#F8F5EF]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {!debouncedQuery.trim() ? (
          <section className="mt-10">
            <div className="mb-5 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#F5A623]" />
              <h2 className="font-display text-2xl font-semibold text-[#F8F5EF]">
                Featured Banner Picks
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {topSearches.map((item) => (
                <article key={`top-${item.mediaType}-${item.id}`} className="group flex flex-col">
                  <div
                    onClick={() => playItem(item)}
                    className="relative aspect-video overflow-hidden rounded-xl bg-[#1D1A22] ring-1 ring-[#F8F5EF]/10 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[#F5A623]/60 cursor-pointer"
                  >
                    <PosterArtwork
                      src={item.backdrop || item.poster}
                      fallbackSrc={item.poster}
                      mediaId={item.id}
                      mediaType={item.mediaType}
                      alt={item.title}
                      title={item.title}
                      subtitle={item.year}
                      variant="backdrop"
                      className="transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onInspect(item)}
                      className="truncate text-left text-sm font-semibold text-[#F8F5EF] hover:text-[#F5A623] cursor-pointer"
                    >
                      {item.title}
                    </button>
                    <span className="shrink-0 font-mono-num text-[11px] text-[#A8A196]">
                      {item.mediaType === 'tv' ? 'Series' : 'Film'} · {langLabelFor(item.language)} · ★ {item.score}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : (
          <div className="mt-8 space-y-10">
            {heroMatch && !loading && (
              <section>
                <div
                  onClick={() => onInspect(heroMatch)}
                  className="group relative overflow-hidden rounded-2xl border border-[#F8F5EF]/12 bg-[#141218] cursor-pointer"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12">
                    <div className="relative aspect-video overflow-hidden bg-black md:col-span-6 md:aspect-auto md:h-72">
                      <PosterArtwork
                        src={heroMatch.backdrop || heroMatch.poster}
                        fallbackSrc={heroMatch.poster}
                        mediaId={heroMatch.id}
                        mediaType={heroMatch.mediaType}
                        alt={heroMatch.title}
                        title={heroMatch.title}
                        variant="backdrop"
                      />
                    </div>
                    <div className="flex flex-col justify-center p-6 sm:p-8 md:col-span-6">
                      <p className="font-mono-num text-xs uppercase tracking-[0.16em] text-[#F5A623]">
                        Top Match · {heroMatch.mediaType === 'tv' ? 'Series' : 'Film'} · {langLabelFor(heroMatch.language)} · {heroMatch.year} · ★ {heroMatch.score}
                      </p>
                      <h2 className="mt-2 font-display text-3xl font-semibold text-[#F8F5EF]">
                        {heroMatch.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#F8F5EF]/75">
                        {heroMatch.overview}
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playItem(heroMatch);
                          }}
                          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5A623] px-6 text-xs font-bold text-[#0B0A0E] hover:bg-[#FFB84D] cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Watch Now</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(heroMatch);
                            setTick((t) => t + 1);
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F8F5EF]/20 bg-[#1D1A22] px-4 text-xs font-semibold text-[#F8F5EF] hover:border-[#F5A623] cursor-pointer"
                        >
                          {isFavorited(heroMatch.mediaType, heroMatch.id) ? (
                            <Check className="h-3.5 w-3.5 text-[#F5A623]" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                          <span>My List</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onInspect(heroMatch);
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#F8F5EF]/20 px-4 text-xs font-semibold text-[#F8F5EF] hover:border-[#F8F5EF]/60 cursor-pointer"
                        >
                          <Info className="h-3.5 w-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {showPeople && (
              <section>
                <div className="mb-4 flex items-center gap-2 text-base font-semibold text-[#F8F5EF]">
                  <Users className="h-4 w-4 text-[#F5A623]" />
                  <span>Cast &amp; Filmmakers</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {people.map((person) => (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => navigateTo(`/person/${person.id}`)}
                      className="flex items-center gap-3 rounded-xl border border-[#F8F5EF]/10 bg-[#141218] p-3.5 text-left transition-colors hover:border-[#F5A623]/50 cursor-pointer"
                    >
                      {person.profile ? (
                        <img
                          src={person.profile}
                          alt={person.name}
                          referrerPolicy="no-referrer"
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#26222C] font-display text-base font-bold text-[#F5A623]">
                          {person.name.slice(0, 1)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#F8F5EF]">{person.name}</p>
                        <p className="text-xs text-[#A8A196]">{person.department}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section>
              {loading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-video animate-pulse rounded-xl bg-[#1D1A22]" />
                  ))}
                </div>
              ) : filteredMedia.length === 0 && !showPeople ? (
                <div className="rounded-2xl border border-[#F8F5EF]/10 bg-[#141218] p-12 text-center">
                  <p className="font-display text-xl font-semibold text-[#F8F5EF]">
                    No titles found for &ldquo;{debouncedQuery}&rdquo;
                  </p>
                  <p className="mt-2 text-sm text-[#A8A196]">
                    Try another movie, series, anime, actor, or language name.
                  </p>
                </div>
              ) : (
                remainingGrid.length > 0 && (
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {remainingGrid.map((item) => (
                      <article key={`${item.mediaType}-${item.id}`} className="group flex flex-col">
                        <div
                          onClick={() => playItem(item)}
                          className="relative aspect-video overflow-hidden rounded-xl bg-[#1D1A22] ring-1 ring-[#F8F5EF]/8 transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[#F5A623]/60 cursor-pointer"
                        >
                          <PosterArtwork
                            src={item.backdrop || item.poster}
                            fallbackSrc={item.poster}
                            mediaId={item.id}
                            mediaType={item.mediaType}
                            alt={item.title}
                            title={item.title}
                            subtitle={item.year}
                            variant="backdrop"
                            className="transition-transform duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onInspect(item)}
                          className="mt-2.5 line-clamp-1 text-left text-sm font-semibold text-[#F8F5EF] hover:text-[#F5A623] cursor-pointer"
                        >
                          {item.title}
                        </button>
                        <p className="mt-0.5 truncate font-mono-num text-[11px] text-[#A8A196]">
                          {item.mediaType === 'tv' ? 'Series' : 'Film'} · {langLabelFor(item.language)} · {item.year} · ★ {item.score}
                        </p>
                      </article>
                    ))}
                  </div>
                )
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
