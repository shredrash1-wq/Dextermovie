import { useEffect, useState } from 'react';
import DetailModal from './components/DetailModal';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { applyPlatformThemeCssVars } from './lib/platform';
import { getActiveProfile } from './lib/profiles';
import { useAppLocation } from './lib/router';
import AllMoviesPage from './pages/AllMoviesPage';
import MyVaultPage from './pages/MyVaultPage';
import PersonPage from './pages/PersonPage';
import PlayPage from './pages/PlayPage';
import SearchPage from './pages/SearchPage';
import type { MediaSummary, StreamingPlatform, UserProfile } from './shared/types';

const SINGLE_PLATFORM: StreamingPlatform = 'allmovies';

export default function App() {
  const loc = useAppLocation();
  const [selectedItem, setSelectedItem] = useState<MediaSummary | null>(null);
  const [activeProfile] = useState<UserProfile>(() => getActiveProfile(SINGLE_PLATFORM));

  useEffect(() => {
    applyPlatformThemeCssVars(SINGLE_PLATFORM);
  }, []);

  const renderPage = () => {
    const path = loc.pathname;

    if (path === '/search') {
      return (
        <SearchPage
          platform={SINGLE_PLATFORM}
          activeProfile={activeProfile}
          onInspect={setSelectedItem}
        />
      );
    }

    if (path === '/my') {
      return (
        <MyVaultPage
          platform={SINGLE_PLATFORM}
          activeProfile={activeProfile}
          onInspect={setSelectedItem}
        />
      );
    }

    if (path === '/play') {
      return (
        <PlayPage
          platform={SINGLE_PLATFORM}
          activeProfile={activeProfile}
          onInspect={setSelectedItem}
        />
      );
    }

    if (path.startsWith('/person/')) {
      const id = Number(path.replace('/person/', '').split('/')[0]);
      return (
        <PersonPage
          personId={id}
          platform={SINGLE_PLATFORM}
          onInspect={setSelectedItem}
        />
      );
    }

    return <AllMoviesPage onInspect={setSelectedItem} />;
  };

  return (
    <div className="dx-stage-bg min-h-screen flex flex-col text-[#F8F5EF]">
      <Navbar
        platform={SINGLE_PLATFORM}
        activeProfile={activeProfile}
        onInspect={setSelectedItem}
      />
      <main className="flex-1">{renderPage()}</main>
      <Footer platform={SINGLE_PLATFORM} activeProfile={activeProfile} />

      <DetailModal
        item={selectedItem}
        platform={SINGLE_PLATFORM}
        isKidsMode={false}
        onClose={() => setSelectedItem(null)}
        onSelectOther={(other) => setSelectedItem(other)}
      />
    </div>
  );
}
