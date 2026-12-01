import { Check, ChevronDown, Play, Plus, Radio, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function MediaCard({
  item,
  variant = 'poster', // 'poster' | 'landscape' | 'continue' | 'top10'
  rank = null,
  progressData = null,
  fluid = false,
}) {
  const {
    openDetails,
    startPlayback,
    toggleWatchlist,
    isInWatchlist,
    removeFromContinueWatching,
  } = useApp();

  const saved = isInWatchlist(item.id);
  const isLandscape = variant === 'landscape' || variant === 'continue';
  const imageSrc = isLandscape ? item.backdrop : item.poster;

  if (variant === 'top10') {
    return (
      <div
        onClick={() => openDetails(item)}
        className="group relative flex items-end shrink-0 w-[195px] sm:w-[225px] pl-10 sm:pl-12 cursor-pointer"
      >
        {/* Giant Netflix-style hollow ranking numeral */}
        <span className="top10-number absolute -left-1 sm:left-0 bottom-0 text-[125px] sm:text-[148px] z-10 pointer-events-none transition-all duration-300 group-hover:scale-105">
          {rank}
        </span>

        {/* Poster Card */}
        <div className="relative z-20 w-full aspect-[2/3] rounded-xl overflow-hidden bg-[#131622] border border-white/10 shadow-xl transition-all duration-300 ease-out group-hover:scale-105 group-hover:-translate-y-1.5 group-hover:border-white/30 group-hover:shadow-[0_18px_45px_rgba(0,0,0,0.85)]">
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-[#06070B]/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

          {/* Top badge */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
            {item.isLive ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white shadow">
                <Radio className="h-3 w-3 animate-pulse" />
                LIVE
              </span>
            ) : item.isOriginal ? (
              <span className="rounded-md bg-black/65 backdrop-blur-md border border-white/15 px-1.5 py-0.5 text-[9px] font-bold tracking-widest cinova-gradient-text">
                CINOVA
              </span>
            ) : (
              <span />
            )}
          </div>

          {/* Bottom title & hover quick controls */}
          <div className="absolute inset-x-0 bottom-0 p-3">
            <h3 className="font-display text-sm font-bold text-white leading-tight line-clamp-2 drop-shadow">
              {item.title}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-300">
              <span className="text-emerald-400 font-semibold">{item.matchPercent}%</span>
              <span>•</span>
              <span>{item.maturityRating}</span>
              <span>•</span>
              <span>{item.year}</span>
            </div>

            <div className="mt-2.5 flex items-center gap-1.5 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-12 transition-all duration-300 overflow-hidden">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  startPlayback(item);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-white text-black py-1.5 text-[11px] font-bold hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                Play
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWatchlist(item.id);
                }}
                className="h-7 w-7 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer"
                title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
              >
                {saved ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Plus className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'continue') {
    const pct = Math.min(100, Math.max(4, progressData?.progressPercent || 25));
    const epLabel =
      progressData?.seasonNumber && progressData?.episodeNumber
        ? `S${progressData.seasonNumber} • E${progressData.episodeNumber}`
        : item.duration;

    return (
      <div
        onClick={() =>
          startPlayback(item, {
            seasonNumber: progressData?.seasonNumber,
            episodeNumber: progressData?.episodeNumber,
          })
        }
        className={`group relative rounded-2xl overflow-hidden bg-[#111420] border border-white/10 transition-all duration-300 hover:scale-[1.03] hover:-translate-y-1 hover:border-white/30 hover:shadow-[0_18px_40px_rgba(0,0,0,0.85)] cursor-pointer ${
          fluid ? 'w-full' : 'shrink-0 w-[250px] sm:w-[305px]'
        }`}
      >
        <div className="relative aspect-video overflow-hidden">
          <img
            src={item.backdrop}
            alt={item.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-108"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-black/20 to-black/25" />

          {/* Remove button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeFromContinueWatching(item.id);
            }}
            className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-black/70 border border-white/15 flex items-center justify-center text-slate-300 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-black transition-all cursor-pointer"
            title="Remove from Continue Watching"
          >
            <X className="h-3.5 w-3.5" />
          </button>

          {/* Center Play Button */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-12 w-12 rounded-full bg-black/55 backdrop-blur-md border border-white/30 flex items-center justify-center text-white transition-all duration-300 group-hover:scale-110 group-hover:bg-white group-hover:text-black">
              <Play className="h-5 w-5 fill-current ml-0.5" />
            </div>
          </div>

          {/* Bottom Progress Bar */}
          <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
            <div
              className="h-full cinova-gradient-bg transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="p-3.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-sm font-bold text-white truncate">
              {item.title}
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {epLabel} • <span className="text-slate-300">{100 - pct}% left</span>
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openDetails(item);
            }}
            className="h-8 w-8 shrink-0 rounded-full bg-white/[0.07] border border-white/10 flex items-center justify-center text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            title="More Info"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => openDetails(item)}
      className={`group relative rounded-2xl overflow-hidden bg-[#131622] border border-white/10 transition-all duration-300 ease-out hover:scale-[1.04] hover:-translate-y-1.5 hover:z-20 hover:border-white/30 hover:shadow-[0_22px_50px_rgba(0,0,0,0.9)] cursor-pointer ${
        fluid
          ? isLandscape
            ? 'w-full aspect-video'
            : 'w-full aspect-[2/3]'
          : isLandscape
          ? 'shrink-0 w-[255px] sm:w-[320px] aspect-video'
          : 'shrink-0 w-[152px] sm:w-[196px] aspect-[2/3]'
      }`}
    >
      <img
        src={imageSrc}
        alt={item.title}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
      />

      {/* Base cinematic gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-[#06070B]/25 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />

      {/* Top Badges */}
      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1">
        {item.isLive ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white shadow-lg">
            <Radio className="h-3 w-3 animate-pulse" />
            LIVE • {item.liveMeta?.viewersWatching}
          </span>
        ) : item.badge ? (
          <span className="rounded-md bg-black/65 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
            {item.badge}
          </span>
        ) : (
          <span />
        )}

        {item.videoQuality?.includes('4K') && (
          <span className="rounded bg-black/70 border border-white/20 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-300">
            4K
          </span>
        )}
      </div>

      {/* Bottom Metadata & Netflix-style Hover Quick Drawer */}
      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5 flex flex-col justify-end">
        <h3 className="font-display text-sm sm:text-[15px] font-bold text-white leading-tight line-clamp-2 drop-shadow">
          {item.title}
        </h3>

        <div className="mt-1 flex items-center flex-wrap gap-1.5 text-[10px] sm:text-[11px] text-slate-300">
          <span className="text-emerald-400 font-bold">{item.matchPercent}% Match</span>
          <span>•</span>
          <span>{item.maturityRating}</span>
          <span>•</span>
          <span className="truncate">{item.genres[0]}</span>
        </div>

        {/* Hover Reveal Quick Actions */}
        <div className="mt-2.5 pt-2 border-t border-white/10 flex items-center gap-1.5 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-14 transition-all duration-300 overflow-hidden">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              startPlayback(item);
            }}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-white text-black py-1.5 px-2.5 text-[11px] font-bold hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-black" />
            {item.isLive ? 'Watch Live' : 'Watch'}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWatchlist(item.id);
            }}
            className="h-7 w-7 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer"
            title={saved ? 'In Watchlist' : 'Add to Watchlist'}
          >
            {saved ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Plus className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openDetails(item);
            }}
            className="h-7 w-7 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 transition-colors cursor-pointer"
            title="Details"
          >
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
