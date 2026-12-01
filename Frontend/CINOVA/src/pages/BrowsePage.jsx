import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { Film, Radio, Sparkles, Trophy, Tv } from 'lucide-react';
import { HeroBillboard } from '../components/HeroBillboard';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { ottService } from '../services/ottService';

const CATEGORY_META = {
  series: {
    title: 'Web Series & Originals',
    subtitle: 'Binge-worthy seasons in 4K Dolby Vision & Atmos',
    icon: Tv,
  },
  movie: {
    title: 'Movies & IMAX Premieres',
    subtitle: 'Blockbusters, neo-noir thrillers & Indian cinema hits',
    icon: Film,
  },
  sports: {
    title: 'CINOVA Live Sports Arena',
    subtitle: 'Ultra-low-latency 4K 60fps broadcasts, dugout cams & live telemetry',
    icon: Trophy,
  },
  kids: {
    title: 'Kids Sparkle World',
    subtitle: 'Safe, joyful U-rated animation & family adventures',
    icon: Sparkles,
  },
};

export function BrowsePage() {
  const { category = 'series' } = useParams();
  const { isKidsMode } = useApp();

  const meta = CATEGORY_META[category] || CATEGORY_META.series;
  const Icon = meta.icon;

  const items = useMemo(() => {
    const all = ottService.getCatalog({ kidsMode: isKidsMode });
    if (category === 'kids') return all.filter((i) => i.isKidsSafe);
    const filtered = all.filter((i) => i.type === category);
    return filtered.length ? filtered : all;
  }, [category, isKidsMode]);

  return (
    <div className="min-h-screen pb-24 md:pb-16">
      <HeroBillboard titles={items.slice(0, 3)} />

      <div className="px-4 md:px-10 mt-8 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl cinova-gradient-bg flex items-center justify-center shadow-lg">
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2.5">
                {meta.title}
                {category === 'sports' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-bold tracking-wider">
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    LIVE
                  </span>
                )}
              </h1>
              <p className="text-sm text-slate-400">{meta.subtitle}</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-400 bg-white/[0.05] border border-white/10 rounded-full px-3 py-1">
            {items.length} Titles
          </span>
        </div>

        <div
          className={
            category === 'sports'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5'
              : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-5'
          }
        >
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              variant={category === 'sports' ? 'landscape' : 'poster'}
              fluid
            />
          ))}
        </div>
      </div>
    </div>
  );
}
