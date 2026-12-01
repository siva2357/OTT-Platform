import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Info,
  Play,
  Plus,
  Radio,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export function HeroBillboard({ titles = [] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const {
    openDetails,
    startPlayback,
    toggleWatchlist,
    isInWatchlist,
    continueWatching,
    isKidsMode,
  } = useApp();

  const safeIdx = activeIdx < titles.length ? activeIdx : 0;
  const active = titles[safeIdx];

  useEffect(() => {
    if (titles.length <= 1 || paused) return undefined;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % titles.length);
    }, 7500);
    return () => clearInterval(timer);
  }, [titles.length, paused]);

  if (!active) return null;

  const saved = isInWatchlist(active.id);
  const resumeInfo = continueWatching[active.id];

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative w-full min-h-[72vh] sm:min-h-[78vh] lg:min-h-[85vh] flex items-end overflow-hidden"
    >
      {/* Crossfading Full-Bleed Backdrop */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
          className="absolute inset-0"
        >
          <img
            src={active.backdrop}
            alt={active.title}
            className="h-full w-full object-cover object-center"
          />
          {/* Deep Netflix + Hotstar vignettes */}
          <div className="absolute inset-0 hero-vignette-left" />
          <div className="absolute inset-0 hero-vignette-bottom" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#06070B]/85 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Top-Right Floating Controls */}
      <div className="absolute top-20 md:top-5 right-4 md:right-10 z-20 flex items-center gap-2.5">
        {isKidsMode && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-cyan-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            KIDS MODE ACTIVE
          </span>
        )}
        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          className="h-10 w-10 rounded-full glass-panel flex items-center justify-center text-white hover:bg-white/15 transition-colors cursor-pointer"
          title={muted ? 'Unmute ambient preview' : 'Mute ambient preview'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#FF4D6D]" />}
        </button>
        <span className="hidden sm:inline-flex items-center rounded-lg bg-black/60 backdrop-blur-md border-l-2 border-white/70 px-3 py-1.5 text-xs font-bold text-white">
          {active.maturityRating}
        </span>
      </div>

      {/* Main Content + Bottom-Right Hotstar Slide Thumbnails */}
      <div className="relative z-20 w-full px-4 md:px-10 pb-10 md:pb-14 pt-28 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        {/* Left Editorial Hero Block */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`meta-${active.id}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45 }}
            className="max-w-2xl"
          >
            {/* Brand / Live Pill */}
            <div className="flex items-center flex-wrap gap-2 mb-3">
              {active.isLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold tracking-wider text-white shadow-[0_0_20px_rgba(225,29,72,0.65)]">
                  <Radio className="h-3.5 w-3.5 animate-pulse" />
                  {active.badge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-white uppercase">
                  <span className="h-2 w-2 rounded-full cinova-gradient-bg" />
                  {active.badge || 'CINOVA PREMIERE'}
                </span>
              )}

              <span className="rounded-md bg-white/10 backdrop-blur-md px-2 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-400/25">
                {active.videoQuality}
              </span>
              <span className="hidden sm:inline-block rounded-md bg-white/10 backdrop-blur-md px-2 py-0.5 text-[11px] font-medium text-slate-200 border border-white/10">
                {active.audioFormats?.[0]}
              </span>
            </div>

            {/* Title */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.03] drop-shadow-[0_6px_25px_rgba(0,0,0,0.85)]">
              {active.title}
            </h1>

            {/* Live Sports Score Banner OR Tagline */}
            {active.isLive && active.liveMeta ? (
              <div className="mt-3 inline-flex flex-wrap items-center gap-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 backdrop-blur-md px-3.5 py-2 text-xs sm:text-sm font-semibold text-emerald-200">
                <span className="text-emerald-400 font-bold">{active.liveMeta.tournament}</span>
                <span className="text-white/40">|</span>
                <span className="text-white">{active.liveMeta.scoreText}</span>
              </div>
            ) : (
              <p className="mt-2 font-display text-sm sm:text-base font-medium text-slate-200/95">
                {active.tagline}
              </p>
            )}

            {/* Metadata Strip */}
            <div className="mt-3.5 flex items-center flex-wrap gap-x-3 gap-y-1.5 text-xs sm:text-sm text-slate-200 font-medium">
              <span className="text-emerald-400 font-bold">
                {active.matchPercent}% Match
              </span>
              <span className="text-white/35">•</span>
              <span>{active.year}</span>
              <span className="text-white/35">•</span>
              <span>{active.duration}</span>
              <span className="text-white/35">•</span>
              <span>{active.languages.length} Languages</span>
              <span className="text-white/35">•</span>
              <span className="text-amber-300 font-semibold">★ {active.imdbRating}</span>
            </div>

            {/* Description */}
            <p className="mt-3 text-sm sm:text-[15px] text-slate-300 leading-relaxed line-clamp-3 max-w-xl">
              {active.description}
            </p>

            {/* Genre Chips */}
            <div className="mt-3.5 flex items-center flex-wrap gap-2">
              {active.genres.map((g) => (
                <span
                  key={g}
                  className="text-xs font-medium text-slate-300 bg-white/[0.06] border border-white/10 rounded-full px-2.5 py-0.5"
                >
                  {g}
                </span>
              ))}
            </div>

            {/* Primary CTA Buttons */}
            <div className="mt-6 flex items-center flex-wrap gap-3">
              <button
                type="button"
                onClick={() => startPlayback(active)}
                className="cinova-gradient-bg cinova-glow inline-flex items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 font-display text-sm sm:text-base font-bold text-white shadow-xl hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
              >
                <Play className="h-5 w-5 fill-white" />
                {active.isLive
                  ? 'Watch Live 4K'
                  : resumeInfo
                  ? `Resume${resumeInfo.seasonNumber ? ` S${resumeInfo.seasonNumber} E${resumeInfo.episodeNumber}` : ''}`
                  : 'Watch Now'}
              </button>

              <button
                type="button"
                onClick={() => toggleWatchlist(active.id)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 backdrop-blur-md border border-white/20 px-5 py-3.5 font-display text-sm sm:text-base font-semibold text-white transition-all cursor-pointer"
              >
                {saved ? (
                  <>
                    <Check className="h-5 w-5 text-emerald-400" />
                    In Watchlist
                  </>
                ) : (
                  <>
                    <Plus className="h-5 w-5" />
                    Watchlist
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => openDetails(active)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-black/45 hover:bg-white/15 backdrop-blur-md border border-white/15 px-5 py-3.5 font-display text-sm sm:text-base font-semibold text-slate-100 transition-all cursor-pointer"
              >
                <Info className="h-5 w-5" />
                More Info
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom-Right Disney+ Hotstar Interactive Slide Carousel */}
        {titles.length > 1 && (
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {titles.map((t, index) => {
              const isCurrent = index === safeIdx;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveIdx(index)}
                  className={`group relative h-14 w-24 sm:h-16 sm:w-28 shrink-0 rounded-xl overflow-hidden border transition-all duration-300 cursor-pointer ${
                    isCurrent
                      ? 'border-white scale-105 shadow-[0_0_24px_rgba(225,29,74,0.5)]'
                      : 'border-white/20 opacity-60 hover:opacity-100 hover:border-white/50'
                  }`}
                >
                  <img
                    src={t.backdrop}
                    alt={t.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <span className="absolute bottom-1.5 inset-x-1.5 text-[10px] font-semibold text-white truncate text-left">
                    {t.title}
                  </span>
                  {isCurrent && (
                    <motion.div
                      key={`bar-${active.id}-${paused}`}
                      initial={{ width: '0%' }}
                      animate={{ width: paused ? '40%' : '100%' }}
                      transition={{ duration: paused ? 0.2 : 7.5, ease: 'linear' }}
                      className="absolute bottom-0 left-0 h-[3px] cinova-gradient-bg"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
