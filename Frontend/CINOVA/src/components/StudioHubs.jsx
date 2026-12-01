import { useNavigate } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { STUDIO_HUBS } from '../data/catalog';

export function StudioHubs() {
  const navigate = useNavigate();

  return (
    <section className="px-4 md:px-10">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
        {STUDIO_HUBS.map((hub) => (
          <button
            key={hub.id}
            type="button"
            onClick={() => navigate(`/search?hub=${encodeURIComponent(hub.filterKey)}`)}
            className={`group relative h-20 md:h-24 rounded-2xl overflow-hidden border border-white/10 bg-[#0E111B] transition-all duration-300 hover:-translate-y-1 cursor-pointer ${hub.borderHover} ${hub.glow}`}
          >
            {/* Animated Studio Glow Layer */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${hub.gradient} opacity-45 group-hover:opacity-100 transition-opacity duration-300`}
            />
            {/* Subtle sheen sweep */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.16),transparent_60%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            <div className="relative z-10 h-full flex flex-col items-center justify-center px-3 text-center">
              <div className="flex items-center gap-1.5">
                {hub.id === 'cinova-originals' && (
                  <Sparkles className="h-3.5 w-3.5 text-[#FF4D6D]" />
                )}
                <span className="font-display text-lg md:text-xl font-extrabold tracking-[0.16em] text-white drop-shadow">
                  {hub.name}
                </span>
              </div>
              <span
                className="mt-0.5 text-[10px] font-bold tracking-[0.22em] uppercase"
                style={{ color: hub.accent }}
              >
                {hub.subtitle}
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
