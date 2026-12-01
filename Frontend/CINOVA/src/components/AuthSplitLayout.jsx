import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CinovaLogo } from './CinovaLogo';

const SHOWCASE_SLIDES = [
  {
    backdrop: '/media/hero-obsidian-crown.jpg',
    title: 'The Obsidian Crown',
    meta: 'Original Series • 4K Dolby Vision',
  },
  {
    backdrop: '/media/hero-cricket-clash.jpg',
    title: 'IND vs AUS • Final T20 Clash',
    meta: 'Live Sports • 4K 60fps HDR',
  },
  {
    backdrop: '/media/hero-neon-protocol.jpg',
    title: 'Neon Protocol',
    meta: 'Sci-Fi Thriller • New Season',
  },
  {
    backdrop: '/media/hero-celestial-drift.jpg',
    title: 'Celestial Drift',
    meta: 'IMAX Enhanced • Dolby Atmos',
  },
];

export function AuthSplitLayout({
  slideIndex = null,
  topRightAction,
  headerCenter = null,
  mobileProgress = null,
  children,
}) {
  const [autoIdx, setAutoIdx] = useState(0);

  useEffect(() => {
    if (slideIndex !== null) return undefined;
    const t = setInterval(() => {
      setAutoIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 6500);
    return () => clearInterval(t);
  }, [slideIndex]);

  const activeIdx =
    slideIndex !== null
      ? slideIndex % SHOWCASE_SLIDES.length
      : autoIdx % SHOWCASE_SLIDES.length;
  const slide = SHOWCASE_SLIDES[activeIdx];

  return (
    <div className="relative min-h-screen lg:h-screen lg:overflow-hidden bg-[#06070B] flex flex-col lg:flex-row">
      {/* Subtle Fluid Ambient Wave Background (Right Side Base) */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-45"
      >
        <defs>
          <linearGradient id="fluidWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF2A4B" stopOpacity="0.16" />
            <stop offset="48%" stopColor="#7C2AE8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2596FF" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id="fluidWaveB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2596FF" stopOpacity="0.12" />
            <stop offset="55%" stopColor="#E11D74" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#06070B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,640 C260,520 520,760 820,620 C1100,490 1280,580 1440,480 L1440,900 L0,900 Z"
          fill="url(#fluidWaveA)"
        />
        <path
          d="M0,260 C320,390 610,140 960,290 C1180,380 1320,240 1440,210 L1440,0 L0,0 Z"
          fill="url(#fluidWaveB)"
        />
      </svg>

      {/* LEFT SIDE: Crystal-Clear Full-Bleed Cinematic Banner with Fluid Wave Divider */}
      <aside className="relative hidden lg:flex lg:w-[50%] xl:w-[52%] h-screen flex-col justify-between overflow-hidden shrink-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.backdrop}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={slide.backdrop}
              alt={slide.title}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Whisper-light edge gradients only for logo & bottom caption readability */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#06070B]/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#06070B]/85 via-[#06070B]/30 to-transparent" />

        {/* Organic Fluid Wave Seam blending Banner into Right Form Canvas */}
        <svg
          viewBox="0 0 120 900"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -right-[1px] h-full w-24 xl:w-28 z-10"
        >
          <defs>
            <linearGradient id="seamStroke" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF2A4B" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#7C2AE8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#2596FF" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <path
            d="M84,0 C22,190 112,350 48,540 C-2,690 78,805 42,900 L120,900 L120,0 Z"
            fill="#06070B"
          />
          <path
            d="M84,0 C22,190 112,350 48,540 C-2,690 78,805 42,900"
            fill="none"
            stroke="url(#seamStroke)"
            strokeWidth="2"
          />
        </svg>

        {/* Top-Left Brand Logo */}
        <div className="relative z-20 p-8">
          <Link to="/" className="inline-block focus:outline-none">
            <CinovaLogo />
          </Link>
        </div>

        {/* Bottom-Left Subtle Caption & Dots */}
        <div className="relative z-20 px-8 pb-8 pr-28 flex items-end justify-between gap-4">
          <div className="space-y-0.5">
            <p className="font-display text-base font-medium text-white drop-shadow">
              {slide.title}
            </p>
            <p className="text-xs text-slate-300/90">{slide.meta}</p>
          </div>

          <div className="flex items-center gap-1.5 pb-1">
            {SHOWCASE_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                aria-label={`View ${s.title}`}
                onClick={() => slideIndex === null && setAutoIdx(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeIdx
                    ? 'w-6 cinova-gradient-bg'
                    : 'w-1.5 bg-white/35 hover:bg-white/60'
                } ${slideIndex === null ? 'cursor-pointer' : 'cursor-default'}`}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT SIDE: Clean Window-Fit Form Workspace */}
      <div className="relative z-10 flex-1 flex flex-col lg:h-screen lg:overflow-hidden">
        {/* Mobile Compact Banner Header (< lg) */}
        <div className="lg:hidden relative overflow-hidden border-b border-white/10">
          <img
            src={slide.backdrop}
            alt={slide.title}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06070B]/75 via-[#06070B]/60 to-[#06070B]" />
          <div className="relative z-10 px-4 py-3 flex items-center justify-between gap-3">
            <Link to="/" className="focus:outline-none">
              <div className="relative h-9 w-[132px] overflow-hidden flex items-center">
                <img
                  src="/logo/logo.png"
                  alt="CINOVA"
                  className="w-full h-auto scale-[1.16] object-contain mix-blend-lighten pointer-events-none"
                />
              </div>
            </Link>
            {topRightAction}
          </div>
          {mobileProgress}
        </div>

        {/* Desktop Minimal Top Bar (lg+) */}
        <header className="hidden lg:flex items-center justify-between gap-4 px-8 xl:px-12 pt-6 pb-2 shrink-0">
          <div className="flex-1">{headerCenter}</div>
          <div className="shrink-0">{topRightAction}</div>
        </header>

        {/* Centered Form Area — Strictly Window Fit */}
        <main className="flex-1 flex items-center justify-center px-5 sm:px-8 xl:px-12 py-4 lg:py-2 overflow-y-auto lg:overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
