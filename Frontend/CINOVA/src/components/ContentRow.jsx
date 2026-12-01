import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MediaCard } from './MediaCard';

export function ContentRow({
  title,
  subtitle,
  items = [],
  variant = 'poster',
  progressMap = null,
  actionLabel = null,
  onAction = null,
}) {
  const scrollerRef = useRef(null);

  if (!items.length) return null;

  const scrollBy = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(320, el.clientWidth * 0.78);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  return (
    <section className="group/row relative space-y-3.5">
      {/* Row Header */}
      <div className="px-4 md:px-10 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl md:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <span>{title}</span>
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{subtitle}</p>
          )}
        </div>
        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="text-xs sm:text-sm font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
          >
            {actionLabel}
            <ChevronRight className="h-4 w-4 text-[#FF4D6D]" />
          </button>
        )}
      </div>

      {/* Horizontal Carousel with Floating Edge Controls */}
      <div className="relative">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          aria-label={`Scroll ${title} left`}
          className="hidden md:flex absolute left-2 top-1/2 -translate-y-1/2 z-30 h-12 w-10 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 items-center justify-center text-white opacity-0 group-hover/row:opacity-100 hover:bg-black hover:scale-105 transition-all cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>

        <div
          ref={scrollerRef}
          className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto no-scrollbar px-4 md:px-10 py-3"
        >
          {items.map((item, idx) => (
            <MediaCard
              key={`${title}-${item.id}`}
              item={item}
              variant={variant}
              rank={variant === 'top10' ? item.top10Rank || idx + 1 : null}
              progressData={progressMap ? progressMap[item.id] : null}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(1)}
          aria-label={`Scroll ${title} right`}
          className="hidden md:flex absolute right-2 top-1/2 -translate-y-1/2 z-30 h-12 w-10 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 items-center justify-center text-white opacity-0 group-hover/row:opacity-100 hover:bg-black hover:scale-105 transition-all cursor-pointer"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      </div>
    </section>
  );
}
