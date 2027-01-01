import { Bookmark, Clapperboard, Film, Globe, Home, Play, Search, X } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { fetchSearchTitles } from '../lib/api';
import { buildPlayUrl, navigateTo, useAppLocation } from '../lib/router';
import type { MediaSummary, StreamingPlatform, UserProfile } from '../shared/types';
import PosterArtwork from './PosterArtwork';

export const DEXTERX_LOGO_URL =
  '/assets/aistudio/F9DEF81A-35CB-4A1C-AAEF-2C7B6B97FF6D_cfa93277.png';

interface NavbarProps {
  platform?: StreamingPlatform;
  activeProfile?: UserProfile;
  onInspect: (item: MediaSummary) => void;
}

const NAV_LINKS = [
  { label: 'Discover', href: '/', matchType: '', matchLang: '' },
  { label: 'Movies', href: '/?type=movie', matchType: 'movie', matchLang: '' },
  { label: 'Series', href: '/?type=tv', matchType: 'tv', matchLang: '' },
  { label: 'World', href: '/?lang=world', matchType: '', matchLang: 'world' },
  { label: 'My List', href: '/my', matchPath: '/my' },
];

export default function Navbar({ onInspect }: NavbarProps) {
  const loc = useAppLocation();
  const isHome = loc.pathname === '/';
  const activeLang = (loc.params.get('lang') || '').toLowerCase();
  const activeType = (loc.params.get('type') || '').toLowerCase();

  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [livePreview, setLivePreview] = useState<MediaSummary[]>([]);
  const [searchingLive, setSearchingLive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [searchOpen]);

  useEffect(() => {
    const trimmed = quickQuery.trim();
    if (!searchOpen || trimmed.length < 2) {
      setLivePreview([]);
      setSearchingLive(false);
      return;
    }

    let cancelled = false;
    setSearchingLive(true);
    const timer = window.setTimeout(() => {
      fetchSearchTitles(trimmed, false, 'allmovies')
        .then((res) => {
          if (!cancelled) {
            setLivePreview(res.results.slice(0, 8));
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setSearchingLive(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [quickQuery, searchOpen]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    navigateTo(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled || !isHome
            ? 'border-b border-[#F8F5EF]/10 bg-[#0B0A0E]/92 backdrop-blur-xl'
            : 'bg-gradient-to-b from-[#0B0A0E]/90 via-[#0B0A0E]/40 to-transparent'
        }`}
      >
        <div className="mx-auto flex h-[70px] w-full max-w-[1480px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus:outline-none"
          >
            <img
              src={DEXTERX_LOGO_URL}
              alt="Dexterx Cenima"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md border border-[#F5A623]/35 object-cover"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-[#F8F5EF] sm:text-xl">
              Dexterx <span className="text-[#F5A623]">Cenima</span>
            </span>
          </a>

          {/* Zone 2: Clean 5-Link Navigation */}
          <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
            {NAV_LINKS.map((link) => {
              const active = link.matchPath
                ? loc.pathname === link.matchPath
                : isHome &&
                  activeLang === (link.matchLang || '') &&
                  activeType === (link.matchType || '');
              return (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(link.href);
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-[13px] tracking-wide transition-colors ${
                    active
                      ? 'font-semibold text-[#F5A623]'
                      : 'font-medium text-[#F8F5EF]/80 hover:text-[#F8F5EF]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute -bottom-[22px] left-0 right-0 h-[2px] bg-[#F5A623]" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Compact Search Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search movies and series"
              className="inline-flex h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-[#F8F5EF]/15 bg-[#141218]/80 px-4 text-xs font-medium text-[#A8A196] transition-colors hover:border-[#F5A623]/60 hover:text-[#F8F5EF] cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 text-[#F5A623]" />
              <span className="hidden sm:inline">Search movies &amp; series…</span>
              <span className="hidden rounded border border-[#F8F5EF]/15 px-1.5 py-0.5 font-mono-num text-[10px] text-[#A8A196] lg:inline">
                /
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Instant Full-Screen Cinema Search Overlay */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#0B0A0E]/88 p-4 pt-16 backdrop-blur-xl sm:pt-24"
          onClick={() => setSearchOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Search movies"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#F8F5EF]/12 bg-[#141218] shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
          >
            <form onSubmit={handleSubmit} className="flex items-center border-b border-[#F8F5EF]/10 px-4">
              <Search className="h-5 w-5 shrink-0 text-[#F5A623]" />
              <input
                ref={inputRef}
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search any movie, web series, anime, or language…"
                className="h-14 flex-1 bg-transparent px-3 text-sm text-[#F8F5EF] placeholder:text-[#A8A196] focus:outline-none sm:text-base"
              />
              {quickQuery && (
                <button
                  type="button"
                  onClick={() => setQuickQuery('')}
                  aria-label="Clear search"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#A8A196] hover:bg-white/5 hover:text-[#F8F5EF] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="ml-1 shrink-0 rounded-md px-2.5 py-1 text-xs font-medium text-[#A8A196] hover:bg-white/5 hover:text-[#F8F5EF] cursor-pointer"
              >
                Esc
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-3">
              {quickQuery.trim().length < 2 ? (
                <div className="px-3 py-6">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A8A196]">
                    Popular searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Ramayana',
                      'King',
                      'Squid Game',
                      'Money Heist',
                      'Mirzapur',
                      'Purna Bahadur Ko Sarangi',
                      'Spider-Man',
                      'Solo Leveling',
                    ].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuickQuery(term)}
                        className="rounded-full border border-[#F8F5EF]/12 bg-[#1D1A22] px-3.5 py-1.5 text-xs font-medium text-[#F8F5EF]/90 transition-colors hover:border-[#F5A623]/60 hover:text-[#F5A623] cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searchingLive ? (
                <div className="px-4 py-8 text-center text-sm text-[#A8A196]">
                  Searching worldwide movies, series &amp; anime…
                </div>
              ) : livePreview.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[#A8A196]">
                  No titles found for &ldquo;{quickQuery}&rdquo;. Press Enter to browse full search.
                </div>
              ) : (
                <div className="space-y-1">
                  {livePreview.map((item) => {
                    const langMap: Record<string, string> = {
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
                    const langLabel = langMap[item.language] || item.language.toUpperCase();
                    const kindLabel = item.mediaType === 'tv' ? 'Series' : 'Film';
                    return (
                      <div
                        key={`ov-${item.mediaType}-${item.id}`}
                        onClick={() => {
                          setSearchOpen(false);
                          onInspect(item);
                        }}
                        className="flex items-center gap-3.5 rounded-xl p-2 transition-colors hover:bg-[#1D1A22] cursor-pointer"
                      >
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md bg-[#26222C]">
                          <PosterArtwork
                            src={item.backdrop || item.poster}
                            fallbackSrc={item.poster}
                            mediaId={item.id}
                            mediaType={item.mediaType}
                            alt={item.title}
                            title={item.title}
                            variant="backdrop"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#F8F5EF]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 font-mono-num text-xs text-[#A8A196]">
                            {kindLabel} · {langLabel} · {item.year} · ★ {item.score}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Play ${item.title}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchOpen(false);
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
                                lang:
                                  item.language === 'hi' || item.language === 'ne'
                                    ? item.language
                                    : 'en',
                              }),
                            );
                          }}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F5A623] text-[#0B0A0E] transition-transform hover:scale-105 cursor-pointer"
                        >
                          <Play className="h-4 w-4 fill-current" />
                        </button>
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      const q = quickQuery.trim();
                      setSearchOpen(false);
                      navigateTo(`/search?q=${encodeURIComponent(q)}`);
                    }}
                    className="mt-2 w-full rounded-xl bg-[#1D1A22] py-2.5 text-center text-xs font-semibold text-[#F5A623] transition-colors hover:bg-[#26222C] cursor-pointer"
                  >
                    See all results for &ldquo;{quickQuery.trim()}&rdquo; →
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#F8F5EF]/10 bg-[#0B0A0E]/95 backdrop-blur-xl md:hidden"
      >
        <div className="mx-auto flex h-16 max-w-md items-center justify-around px-2">
          <button
            type="button"
            onClick={() => navigateTo('/')}
            className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              isHome && !activeLang && !activeType ? 'text-[#F5A623]' : 'text-[#A8A196]'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Discover</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/?type=tv')}
            className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              isHome && activeType === 'tv' ? 'text-[#F5A623]' : 'text-[#A8A196]'
            }`}
          >
            <Film className="h-5 w-5" />
            <span>Series</span>
          </button>

          <button
            type="button"
            aria-label="Search movies and series"
            onClick={() => setSearchOpen(true)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F5A623] text-[#0B0A0E] shadow-[0_6px_20px_rgba(245,166,35,0.4)] cursor-pointer"
          >
            <Search className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/?lang=world')}
            className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              isHome && activeLang === 'world' ? 'text-[#F5A623]' : 'text-[#A8A196]'
            }`}
          >
            <Globe className="h-5 w-5" />
            <span>World</span>
          </button>

          <button
            type="button"
            onClick={() => navigateTo('/my')}
            className={`flex min-h-[44px] min-w-[54px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium whitespace-nowrap cursor-pointer ${
              loc.pathname === '/my' ? 'text-[#F5A623]' : 'text-[#A8A196]'
            }`}
          >
            {loc.pathname === '/my' ? (
              <Bookmark className="h-5 w-5 fill-current" />
            ) : (
              <Clapperboard className="h-5 w-5" />
            )}
            <span>My List</span>
          </button>
        </div>
      </nav>
    </>
  );
}
