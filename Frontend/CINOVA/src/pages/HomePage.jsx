import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeroBillboard } from '../components/HeroBillboard';
import { StudioHubs } from '../components/StudioHubs';
import { ContentRow } from '../components/ContentRow';
import { CinovaLogo } from '../components/CinovaLogo';
import { useApp } from '../context/AppContext';
import { ottService } from '../services/ottService';

export function HomePage() {
  const { isKidsMode, continueWatching, activeProfile } = useApp();
  const navigate = useNavigate();

  const heroTitles = useMemo(
    () => ottService.getHeroTitles({ kidsMode: isKidsMode }),
    [isKidsMode]
  );

  const shelves = useMemo(
    () => ottService.getHomeShelves({ kidsMode: isKidsMode }),
    [isKidsMode]
  );

  const catalog = useMemo(
    () => ottService.getCatalog({ kidsMode: isKidsMode }),
    [isKidsMode]
  );

  const continueWatchingItems = useMemo(() => {
    return Object.entries(continueWatching)
      .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      .map(([id]) => catalog.find((item) => item.id === id))
      .filter(Boolean);
  }, [continueWatching, catalog]);

  const top10Items = useMemo(() => {
    return catalog
      .filter((item) => item.top10Rank)
      .sort((a, b) => a.top10Rank - b.top10Rank);
  }, [catalog]);

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      {/* Full-Bleed Netflix + Hotstar Hybrid Hero */}
      <HeroBillboard titles={heroTitles} />

      {/* Main Content Stack overlapping the hero vignette slightly */}
      <div className="-mt-6 relative z-20 space-y-10 md:space-y-12">
        {/* Hotstar-style 6-tile Studio/Brand Hubs */}
        <StudioHubs />

        {/* Continue Watching Row with live synced progress bars */}
        {continueWatchingItems.length > 0 && (
          <ContentRow
            title={`Continue Watching for ${activeProfile.name}`}
            subtitle="Pick up right where you paused across all your devices"
            items={continueWatchingItems}
            variant="continue"
            progressMap={continueWatching}
            actionLabel="View History"
            onAction={() => navigate('/my-space')}
          />
        )}

        {/* Netflix-style Top 10 Ranked Showcase */}
        {!isKidsMode && top10Items.length > 0 && (
          <ContentRow
            title="Top 10 on CINOVA Today"
            subtitle="Most streamed movies, series & live sports in India right now"
            items={top10Items}
            variant="top10"
            actionLabel="Explore All"
            onAction={() => navigate('/search')}
          />
        )}

        {/* Curated Genre & Multilingual Rows */}
        {shelves.map((shelf) => (
          <ContentRow
            key={shelf.id}
            title={shelf.title}
            subtitle={shelf.subtitle}
            items={shelf.items}
            variant={shelf.variant}
            actionLabel="See All"
            onAction={() => navigate('/search')}
          />
        ))}
      </div>

      {/* Production OTT Footer */}
      <footer className="mt-16 mx-4 md:mx-10 pt-10 border-t border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-slate-400 text-xs">
        <div className="space-y-2">
          <CinovaLogo showTagline />
          <p className="max-w-md text-slate-500 leading-relaxed">
            Built as a production-grade OTT streaming frontend ready for distributed microservices, adaptive HLS/DASH streaming, and personalized recommendations.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-400">
          <button type="button" onClick={() => navigate('/plans')} className="hover:text-white cursor-pointer">
            Subscription Plans
          </button>
          <button type="button" onClick={() => navigate('/profiles')} className="hover:text-white cursor-pointer">
            Manage Profiles
          </button>
          <button type="button" onClick={() => navigate('/my-space')} className="hover:text-white cursor-pointer">
            My Space &amp; Downloads
          </button>
          <button type="button" onClick={() => navigate('/settings')} className="hover:text-white cursor-pointer">
            Account &amp; Security Settings
          </button>
          <button type="button" onClick={() => navigate('/login')} className="hover:text-white cursor-pointer">
            Sign In
          </button>
          <button type="button" onClick={() => navigate('/signup')} className="hover:text-white cursor-pointer">
            Sign Up
          </button>
        </div>
      </footer>
    </div>
  );
}
