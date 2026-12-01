import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  FastForward,
  Gauge,
  Maximize,
  Minimize,
  Pause,
  Play,
  Radio,
  RotateCcw,
  RotateCw,
  Settings,
  SkipForward,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const QUALITY_OPTIONS = [
  { id: 'auto', label: 'Auto (4K Adaptive)', bitrate: '18.4 Mbps' },
  { id: '2160p', label: '4K Dolby Vision', bitrate: '22.0 Mbps' },
  { id: '1080p', label: '1080p Full HD', bitrate: '8.5 Mbps' },
  { id: '720p', label: '720p HD', bitrate: '4.2 Mbps' },
  { id: '480p', label: '480p Data Saver', bitrate: '1.6 Mbps' },
];

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const secs = Math.floor(sec % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function VideoPlayerModal() {
  const { activePlayback } = useApp();
  const title = activePlayback?.title || null;
  const seasonNumber = activePlayback?.seasonNumber || null;
  const episodeNumber = activePlayback?.episodeNumber || null;

  return (
    <AnimatePresence>
      {title && (
        <VideoPlayerSession
          key={`${title.id}-${seasonNumber ?? 'm'}-${episodeNumber ?? '0'}`}
          title={title}
          seasonNumber={seasonNumber}
          episodeNumber={episodeNumber}
        />
      )}
    </AnimatePresence>
  );
}

function VideoPlayerSession({ title, seasonNumber, episodeNumber }) {
  const { closePlayback, startPlayback, updateWatchProgress } = useApp();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const hideTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState(QUALITY_OPTIONS[0]);
  const [audioLang, setAudioLang] = useState(title.languages?.[0] || 'English');
  const [subtitleLang, setSubtitleLang] = useState(title.subtitles?.[0] || 'Off');
  const [openMenu, setOpenMenu] = useState(null); // 'quality' | 'tracks' | 'speed' | null
  const [showHud, setShowHud] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [upNextCountdown, setUpNextCountdown] = useState(null);

  const currentEpisode = useMemo(() => {
    if (!title?.seasons?.length) return null;
    const season = title.seasons.find((s) => s.seasonNumber === seasonNumber) || title.seasons[0];
    return season.episodes.find((e) => e.episodeNumber === episodeNumber) || season.episodes[0];
  }, [title, seasonNumber, episodeNumber]);

  const nextEpisodeInfo = useMemo(() => {
    if (!title?.seasons?.length || !currentEpisode) return null;
    const season = title.seasons.find((s) => s.seasonNumber === seasonNumber) || title.seasons[0];
    const nextEp = season.episodes.find((e) => e.episodeNumber === currentEpisode.episodeNumber + 1);
    if (nextEp) return { seasonNumber: season.seasonNumber, episode: nextEp };
    const nextSeason = title.seasons.find((s) => s.seasonNumber === season.seasonNumber + 1);
    if (nextSeason?.episodes?.length) {
      return { seasonNumber: nextSeason.seasonNumber, episode: nextSeason.episodes[0] };
    }
    return null;
  }, [title, seasonNumber, currentEpisode]);

  const persistProgress = useCallback(() => {
    if (!title || !duration || duration < 5) return;
    const pct = Math.min(98, Math.max(5, Math.round((currentTime / duration) * 100)));
    updateWatchProgress(title.id, {
      progressPercent: pct,
      currentTime,
      duration,
      seasonNumber,
      episodeNumber,
    });
  }, [title, currentTime, duration, seasonNumber, episodeNumber, updateWatchProgress]);

  const handleClose = useCallback(() => {
    persistProgress();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    closePlayback();
  }, [persistProgress, closePlayback]);

  const triggerHud = useCallback(() => {
    setShowHud(true);
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (isPlaying && !openMenu) setShowHud(false);
    }, 3400);
  }, [isPlaying, openMenu]);

  const togglePlay = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
    triggerHud();
  }, [triggerHud]);

  const seekBy = useCallback(
    (delta) => {
      const vid = videoRef.current;
      if (!vid) return;
      const target = Math.min(duration || 9999, Math.max(0, vid.currentTime + delta));
      vid.currentTime = target;
      setCurrentTime(target);
      triggerHud();
    },
    [duration, triggerHud]
  );

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  }, []);

  const handleNextEpisode = useCallback(() => {
    if (!title || !nextEpisodeInfo) return;
    startPlayback(title, {
      seasonNumber: nextEpisodeInfo.seasonNumber,
      episodeNumber: nextEpisodeInfo.episode.episodeNumber,
    });
  }, [title, nextEpisodeInfo, startPlayback]);

  // Keyboard controls
  useEffect(() => {
    if (!title) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
      else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowRight') seekBy(10);
      else if (e.key === 'ArrowLeft') seekBy(-10);
      else if (e.key === 'm' || e.key === 'M') setMuted((m) => !m);
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [title, handleClose, togglePlay, seekBy, toggleFullscreen]);

  // Sync volume & playbackRate to HTML5 video
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.volume = muted ? 0 : volume;
    vid.muted = muted;
  }, [volume, muted]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = playbackRate;
  }, [playbackRate]);

  // Up Next auto-countdown
  useEffect(() => {
    if (upNextCountdown === null) return undefined;
    if (upNextCountdown <= 0) {
      handleNextEpisode();
      return undefined;
    }
    const t = setTimeout(() => setUpNextCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [upNextCountdown, handleNextEpisode]);

  const showSkipIntro =
    title?.introWindow &&
    currentTime >= title.introWindow.start &&
    currentTime <= title.introWindow.end;

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseMove={triggerHud}
      className="fixed inset-0 z-[60] bg-black flex items-center justify-center select-none overflow-hidden"
    >
          {/* Real HTML5 Video Engine (HLS/DASH ready slot) */}
          <video
            ref={videoRef}
            src={title.streamUrl}
            poster={title.backdrop}
            autoPlay
            playsInline
            onClick={togglePlay}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime;
              const d = e.currentTarget.duration || 0;
              setCurrentTime(t);
              if (nextEpisodeInfo && d > 25 && d - t <= 12 && upNextCountdown === null) {
                setUpNextCountdown(10);
              }
            }}
            onEnded={() => {
              setIsPlaying(false);
              if (nextEpisodeInfo) handleNextEpisode();
            }}
            className="h-full w-full object-contain bg-black cursor-pointer"
          />

          {/* Live Simulated Subtitle Overlay */}
          {subtitleLang !== 'Off' && (
            <div className="pointer-events-none absolute bottom-28 inset-x-0 flex justify-center px-6 z-20">
              <div className="rounded-lg bg-black/70 backdrop-blur-sm px-4 py-1.5 text-center text-sm sm:text-base font-medium text-white shadow-lg max-w-2xl">
                {title.isLive
                  ? `[${audioLang} Commentary] What a sensational strike over deep mid-wicket!`
                  : `[${subtitleLang} CC] "${title.tagline}"`}
              </div>
            </div>
          )}

          {/* Skip Intro Floating Pill */}
          <AnimatePresence>
            {showSkipIntro && (
              <motion.button
                type="button"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                onClick={() => {
                  const vid = videoRef.current;
                  if (vid && title.introWindow) {
                    vid.currentTime = title.introWindow.end + 1;
                    setCurrentTime(title.introWindow.end + 1);
                  }
                }}
                className="absolute right-6 sm:right-10 bottom-28 z-30 inline-flex items-center gap-2 rounded-xl bg-white/95 hover:bg-white text-black px-5 py-2.5 font-display text-sm font-extrabold shadow-2xl transition-transform hover:scale-105 cursor-pointer"
              >
                <FastForward className="h-4 w-4 fill-black" />
                Skip Intro
              </motion.button>
            )}
          </AnimatePresence>

          {/* Up Next Episode Countdown Overlay */}
          <AnimatePresence>
            {upNextCountdown !== null && nextEpisodeInfo && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="absolute right-6 sm:right-10 bottom-28 z-30 w-80 rounded-2xl glass-panel cinova-border-gradient p-4 shadow-2xl space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold uppercase tracking-wider text-[#FF4D6D]">
                    Up Next in {upNextCountdown}s
                  </span>
                  <button
                    type="button"
                    onClick={() => setUpNextCountdown(null)}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
                <div className="flex gap-3 items-center">
                  <img
                    src={nextEpisodeInfo.episode.thumbnail}
                    alt={nextEpisodeInfo.episode.title}
                    className="h-14 w-24 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] text-slate-400">
                      S{nextEpisodeInfo.seasonNumber} • E{nextEpisodeInfo.episode.episodeNumber}
                    </p>
                    <p className="font-display text-sm font-bold text-white truncate">
                      {nextEpisodeInfo.episode.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleNextEpisode}
                  className="w-full cinova-gradient-bg rounded-xl py-2 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  Play Next Episode Now
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top & Bottom Translucent Cinema HUD */}
          <div
            className={`absolute inset-0 z-20 flex flex-col justify-between transition-opacity duration-300 pointer-events-none ${
              showHud || !isPlaying ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Top Bar */}
            <div className="pointer-events-auto bg-gradient-to-b from-black/85 via-black/45 to-transparent px-4 sm:px-8 pt-5 pb-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <button
                  type="button"
                  onClick={handleClose}
                  className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                  title="Back to CINOVA"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h2 className="font-display text-base sm:text-xl font-bold text-white truncate">
                    {title.title}
                  </h2>
                  <p className="text-xs text-slate-300 truncate">
                    {currentEpisode
                      ? `Season ${seasonNumber} • Episode ${currentEpisode.episodeNumber}: ${currentEpisode.title}`
                      : title.isLive
                      ? title.liveMeta?.scoreText
                      : `${title.year} • ${title.videoQuality}`}
                  </p>
                </div>
              </div>

              {/* Adaptive Streaming Telemetry Pill (System Design highlight) */}
              <div className="hidden md:flex items-center gap-2 rounded-full bg-black/60 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[11px] font-semibold text-slate-200">
                {title.isLive && (
                  <span className="inline-flex items-center gap-1 text-rose-400 font-bold mr-1">
                    <Radio className="h-3.5 w-3.5 animate-pulse" />
                    LIVE
                  </span>
                )}
                <span className="text-emerald-400">HLS ABR</span>
                <span className="text-white/30">•</span>
                <span>{quality.label}</span>
                <span className="text-white/30">•</span>
                <span className="text-slate-400">{quality.bitrate}</span>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="pointer-events-auto bg-gradient-to-t from-black/95 via-black/65 to-transparent px-4 sm:px-8 pt-12 pb-5 space-y-3">
              {/* Interactive Scrub Bar */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-200 w-12 text-right">
                  {formatTime(currentTime)}
                </span>
                <div className="relative flex-1 flex items-center">
                  <div className="w-full h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full cinova-gradient-bg"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.5}
                    value={currentTime}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      if (videoRef.current) videoRef.current.currentTime = next;
                      setCurrentTime(next);
                    }}
                    className="ott-slider absolute inset-0 w-full opacity-100"
                    aria-label="Seek timeline"
                  />
                </div>
                <span className="text-xs font-mono text-slate-400 w-12">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Control Buttons Row */}
              <div className="flex items-center justify-between gap-2 relative">
                {/* Left Transport Controls */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="h-10 w-10 rounded-full bg-white text-black hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-black" />
                    ) : (
                      <Play className="h-5 w-5 fill-black ml-0.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => seekBy(-10)}
                    className="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                    title="Rewind 10s"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span className="hidden sm:inline">10s</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => seekBy(10)}
                    className="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
                    title="Forward 10s"
                  >
                    <RotateCw className="h-4 w-4" />
                    <span className="hidden sm:inline">10s</span>
                  </button>

                  {/* Volume */}
                  <div className="hidden sm:flex items-center gap-2 ml-1">
                    <button
                      type="button"
                      onClick={() => setMuted((m) => !m)}
                      className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={muted ? 0 : volume}
                      onChange={(e) => {
                        setMuted(false);
                        setVolume(Number(e.target.value));
                      }}
                      className="w-20 accent-[#E11D74] cursor-pointer"
                      aria-label="Volume"
                    />
                  </div>
                </div>

                {/* Right Track / Quality / Speed / Fullscreen Controls */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {nextEpisodeInfo && (
                    <button
                      type="button"
                      onClick={handleNextEpisode}
                      className="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                    >
                      <SkipForward className="h-4 w-4" />
                      <span className="hidden md:inline">Next Ep</span>
                    </button>
                  )}

                  {/* Audio & Subtitles Button */}
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'tracks' ? null : 'tracks'))}
                    className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      openMenu === 'tracks'
                        ? 'cinova-gradient-bg text-white'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <Subtitles className="h-4 w-4" />
                    <span className="hidden sm:inline">Audio & CC</span>
                  </button>

                  {/* Speed Button */}
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'speed' ? null : 'speed'))}
                    className={`h-9 px-2.5 rounded-xl inline-flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                      openMenu === 'speed'
                        ? 'cinova-gradient-bg text-white'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <Gauge className="h-4 w-4" />
                    <span>{playbackRate}x</span>
                  </button>

                  {/* Quality / ABR Button */}
                  <button
                    type="button"
                    onClick={() => setOpenMenu((m) => (m === 'quality' ? null : 'quality'))}
                    className={`h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      openMenu === 'quality'
                        ? 'cinova-gradient-bg text-white'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <Settings className="h-4 w-4" />
                    <span className="hidden sm:inline">{quality.id.toUpperCase()}</span>
                  </button>

                  {/* Fullscreen */}
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
                    title="Fullscreen (F)"
                  >
                    {isFullscreen ? (
                      <Minimize className="h-4 w-4" />
                    ) : (
                      <Maximize className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Popover Menus */}
                {openMenu === 'tracks' && (
                  <div className="absolute right-0 bottom-14 w-[min(calc(100vw-2rem),23rem)] glass-panel rounded-2xl p-4 grid grid-cols-2 gap-3 sm:gap-4 shadow-2xl">
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Audio Track
                      </h4>
                      <div className="space-y-1">
                        {title.languages.map((lang) => (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => setAudioLang(lang)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                              audioLang === lang
                                ? 'bg-white text-black font-bold'
                                : 'text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {lang} (Dolby)
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Subtitles (CC)
                      </h4>
                      <div className="space-y-1">
                        {['Off', ...(title.subtitles || ['English', 'Hindi'])].map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => setSubtitleLang(sub)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                              subtitleLang === sub
                                ? 'bg-white text-black font-bold'
                                : 'text-slate-300 hover:bg-white/10'
                            }`}
                          >
                            {sub}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {openMenu === 'quality' && (
                  <div className="absolute right-0 bottom-14 w-64 glass-panel rounded-2xl p-3 space-y-1.5 shadow-2xl">
                    <h4 className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Video Quality (ABR)
                    </h4>
                    {QUALITY_OPTIONS.map((q) => (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setQuality(q);
                          setOpenMenu(null);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer ${
                          quality.id === q.id
                            ? 'cinova-gradient-bg text-white font-bold'
                            : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span>{q.label}</span>
                        <span className="text-[10px] opacity-80">{q.bitrate}</span>
                      </button>
                    ))}
                  </div>
                )}

                {openMenu === 'speed' && (
                  <div className="absolute right-0 sm:right-12 bottom-14 w-44 glass-panel rounded-2xl p-3 space-y-1 shadow-2xl">
                    <h4 className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Playback Speed
                    </h4>
                    {SPEEDS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setPlaybackRate(s);
                          setOpenMenu(null);
                        }}
                        className={`w-full text-left px-3 py-1.5 rounded-xl text-xs cursor-pointer ${
                          playbackRate === s
                            ? 'bg-white text-black font-bold'
                            : 'text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {s === 1 ? '1.0x (Normal)' : `${s}x`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
    </motion.div>
  );
}
