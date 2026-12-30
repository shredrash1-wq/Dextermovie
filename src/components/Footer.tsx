import { navigateTo } from '../lib/router';
import type { StreamingPlatform, UserProfile } from '../shared/types';
import { DEXTERX_LOGO_URL } from './Navbar';

interface FooterProps {
  platform?: StreamingPlatform;
  activeProfile?: UserProfile;
}

const FOOTER_LINKS = [
  { label: 'Discover All', href: '/' },
  { label: 'All Movies', href: '/?type=movie' },
  { label: 'All Series', href: '/?type=tv' },
  { label: 'World Cinema', href: '/?lang=world' },
  { label: 'Hindi Cinema', href: '/?lang=hindi' },
  { label: 'Nepali Cinema', href: '/?lang=nepali' },
  { label: 'Anime & Korean', href: '/?lang=korean' },
  { label: 'My Watchlist', href: '/my' },
];

export default function Footer(_props: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#F8F5EF]/10 bg-[#0B0A0E] pb-24 pt-12 md:pb-12">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="flex items-center gap-3">
            <img
              src={DEXTERX_LOGO_URL}
              alt="Dexterx Cenima"
              referrerPolicy="no-referrer"
              className="h-9 w-9 rounded-md border border-[#F5A623]/30 object-cover"
            />
            <div>
              <p className="font-display text-lg font-semibold tracking-tight text-[#F8F5EF]">
                Dexterx <span className="text-[#F5A623]">Cenima</span>
              </p>
              <p className="text-xs text-[#A8A196]">
                Every movie &amp; series worldwide · All languages
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm text-[#A8A196] sm:grid-cols-4">
            {FOOTER_LINKS.map((col) => (
              <a
                key={col.label}
                href={col.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(col.href);
                }}
                className="whitespace-nowrap transition-colors hover:text-[#F5A623]"
              >
                {col.label}
              </a>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F8F5EF]/8 pt-6 text-xs text-[#A8A196]">
          <span>Direct open · No accounts or profiles required</span>
          <span>© {new Date().getFullYear()} Dexterx Cenima</span>
        </div>
      </div>
    </footer>
  );
}
