import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  Film,
  Globe,
  Play,
  Plus,
  Radio,
  Share2,
  Star,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ottService } from '../services/ottService';

export function TitleDetailModal() {
  const { selectedTitle, closeDetails } = useApp();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && selectedTitle) closeDetails();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedTitle, closeDetails]);

  return (
    <AnimatePresence>
      {selectedTitle && (
        <motion.div
          key="detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDetails}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md overflow-y-auto px-3 sm:px-6 py-6 sm:py-10 flex justify-center items-start"
        >
          <TitleDetailContent key={selectedTitle.id} selectedTitle={selectedTitle} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function TitleDetailContent({ selectedTitle }) {
  const {
    closeDetails,
    openDetails,
    startPlayback,
    toggleWatchlist,
    isInWatchlist,
    addDownload,
    showToast,
    isKidsMode,
    continueWatching,
  } = useApp();

  const [activeSeason, setActiveSeason] = useState(
    selectedTitle.seasons?.[0]?.seasonNumber || 1
  );
  const [previewTrailer, setPreviewTrailer] = useState(false);
  const [trailerMuted, setTrailerMuted] = useState(true);

  const similarTitles = useMemo(
    () => ottService.getSimilarTitles(selectedTitle, { kidsMode: isKidsMode }),
    [selectedTitle, isKidsMode]
  );

  const currentSeasonObj = useMemo(() => {
    if (!selectedTitle?.seasons?.length) return null;
    return (
      selectedTitle.seasons.find((s) => s.seasonNumber === activeSeason) ||
      selectedTitle.seasons[0]
    );
  }, [selectedTitle, activeSeason]);

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/?watch=${selectedTitle.slug}`;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    showToast(`Copied share link for "${selectedTitle.title}"`, 'success');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      onClick={(e) => e.stopPropagation()}
      className="relative w-full max-w-4xl rounded-3xl overflow-hidden bg-[#0D101A] border border-white/12 shadow-[0_30px_100px_rgba(0,0,0,0.95)]"
    >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeDetails}
              aria-label="Close details"
              className="absolute top-4 right-4 z-30 h-10 w-10 rounded-full bg-black/70 hover:bg-black border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Cinematic Hero Header / Optional Inline Trailer Preview */}
            <div className="relative aspect-[16/9] sm:aspect-[16/8.5] w-full overflow-hidden bg-black">
              {previewTrailer ? (
                <video
                  src={selectedTitle.streamUrl}
                  autoPlay
                  loop
                  muted={trailerMuted}
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={selectedTitle.backdrop}
                  alt={selectedTitle.title}
                  className="h-full w-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D101A] via-[#0D101A]/45 to-black/25" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0D101A]/90 via-transparent to-transparent" />

              {/* Trailer Preview Toggle + Mute */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTrailer((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  <Film className="h-3.5 w-3.5 text-[#FF4D6D]" />
                  {previewTrailer ? 'Stop Trailer' : 'Play Trailer'}
                </button>
                {previewTrailer && (
                  <button
                    type="button"
                    onClick={() => setTrailerMuted((m) => !m)}
                    className="h-8 w-8 rounded-full bg-black/65 border border-white/20 flex items-center justify-center text-white cursor-pointer"
                  >
                    {trailerMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                )}
              </div>

              {/* Bottom Hero Info Overlay */}
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col gap-3">
                <div className="flex items-center flex-wrap gap-2">
                  {selectedTitle.isLive ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                      <Radio className="h-3 w-3 animate-pulse" />
                      LIVE • {selectedTitle.liveMeta?.viewersWatching}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/12 border border-white/15 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase">
                      {selectedTitle.badge || 'CINOVA'}
                    </span>
                  )}
                  <span className="rounded bg-amber-400/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    {selectedTitle.videoQuality}
                  </span>
                  {selectedTitle.audioFormats?.[0] && (
                    <span className="rounded bg-white/10 border border-white/15 px-2 py-0.5 text-[10px] font-semibold text-slate-200">
                      {selectedTitle.audioFormats[0]}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-black text-white leading-tight">
                  {selectedTitle.title}
                </h2>

                {/* Action CTA Row */}
                <div className="flex items-center flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => startPlayback(selectedTitle)}
                    className="cinova-gradient-bg cinova-glow inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold text-white hover:brightness-110 transition-all cursor-pointer"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    {selectedTitle.isLive
                      ? 'Watch Live 4K'
                      : continueWatching[selectedTitle.id]
                      ? 'Resume Playing'
                      : 'Watch Now'}
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(selectedTitle.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-white/12 hover:bg-white/20 border border-white/20 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
                  >
                    {isInWatchlist(selectedTitle.id) ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Watchlist
                      </>
                    )}
                  </button>

                  {!selectedTitle.isLive && (
                    <button
                      type="button"
                      onClick={() => addDownload(selectedTitle, selectedTitle.videoQuality)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-3 text-sm font-semibold text-white transition-colors cursor-pointer"
                      title="Download for Offline Viewing"
                    >
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Download</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleShare}
                    className="h-11 w-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                    title="Share Title"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Body Details */}
            <div className="p-5 sm:p-8 space-y-8">
              {/* Two-column Synopsis & Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1.5 text-xs sm:text-sm font-semibold">
                    <span className="text-emerald-400">{selectedTitle.matchPercent}% Match</span>
                    <span className="text-slate-400">{selectedTitle.year}</span>
                    <span className="rounded border border-white/25 px-1.5 py-0.5 text-[11px] text-slate-200">
                      {selectedTitle.maturityRating}
                    </span>
                    <span className="text-slate-300">{selectedTitle.duration}</span>
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <Star className="h-3.5 w-3.5 fill-amber-300" />
                      {selectedTitle.imdbRating}
                    </span>
                  </div>

                  {selectedTitle.isLive && selectedTitle.liveMeta && (
                    <div className="rounded-xl bg-emerald-500/12 border border-emerald-400/30 p-3 text-xs sm:text-sm text-emerald-200">
                      <span className="font-bold text-emerald-400">{selectedTitle.liveMeta.tournament}: </span>
                      {selectedTitle.liveMeta.scoreText} • {selectedTitle.liveMeta.venue}
                    </div>
                  )}

                  <p className="text-sm sm:text-[15px] text-slate-300 leading-relaxed">
                    {selectedTitle.description}
                  </p>

                  {/* Cast Strip */}
                  {selectedTitle.cast?.length > 0 && (
                    <div className="pt-2">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                        Starring
                      </h4>
                      <div className="flex flex-wrap gap-2.5">
                        {selectedTitle.cast.map((actor) => (
                          <div
                            key={actor.name}
                            className="flex items-center gap-2 rounded-xl bg-white/[0.05] border border-white/10 px-3 py-1.5"
                          >
                            <div className="h-7 w-7 rounded-full cinova-gradient-bg flex items-center justify-center text-[10px] font-bold text-white">
                              {actor.initials}
                            </div>
                            <div className="leading-tight">
                              <p className="text-xs font-semibold text-white">{actor.name}</p>
                              <p className="text-[10px] text-slate-400">{actor.role}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Metadata Column */}
                <div className="space-y-3.5 text-xs bg-white/[0.03] border border-white/8 rounded-2xl p-4 h-fit">
                  <div>
                    <span className="text-slate-500 block mb-1">Genres</span>
                    <p className="text-slate-200 font-medium">
                      {selectedTitle.genres.join(', ')}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 block mb-1">Director / Unit</span>
                    <p className="text-slate-200 font-medium">{selectedTitle.director}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                      <Globe className="h-3.5 w-3.5 text-[#38BDF8]" /> Audio Languages
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {selectedTitle.languages.map((lang) => (
                        <span
                          key={lang}
                          className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[11px] text-slate-200"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selectedTitle.subtitles?.length > 0 && (
                    <div>
                      <span className="text-slate-500 flex items-center gap-1.5 mb-1">
                        <Subtitles className="h-3.5 w-3.5 text-[#FF4D6D]" /> Subtitles (CC)
                      </span>
                      <p className="text-slate-300">{selectedTitle.subtitles.join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Seasons & Episodes Section (Web Series) */}
              {currentSeasonObj && (
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-xl font-bold text-white">Episodes</h3>
                    {selectedTitle.seasons.length > 1 ? (
                      <select
                        value={activeSeason}
                        onChange={(e) => setActiveSeason(Number(e.target.value))}
                        className="rounded-xl bg-[#161A29] border border-white/15 px-3.5 py-2 text-xs font-bold text-white outline-none focus:border-[#E11D74]"
                      >
                        {selectedTitle.seasons.map((s) => (
                          <option key={s.seasonNumber} value={s.seasonNumber}>
                            Season {s.seasonNumber} ({s.year})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">
                        Season 1 • {currentSeasonObj.episodes.length} Episodes
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    {currentSeasonObj.episodes.map((ep) => (
                      <div
                        key={ep.id}
                        onClick={() =>
                          startPlayback(selectedTitle, {
                            seasonNumber: currentSeasonObj.seasonNumber,
                            episodeNumber: ep.episodeNumber,
                          })
                        }
                        className="group flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/8 hover:border-white/20 p-3 transition-all cursor-pointer"
                      >
                        <div className="relative w-full sm:w-44 aspect-video rounded-xl overflow-hidden bg-black shrink-0">
                          <img
                            src={ep.thumbnail}
                            alt={ep.title}
                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                            <div className="h-10 w-10 rounded-full bg-black/65 border border-white/40 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-all">
                              <Play className="h-4 w-4 fill-current ml-0.5" />
                            </div>
                          </div>
                        </div>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display text-sm sm:text-base font-bold text-white truncate">
                              {ep.episodeNumber}. {ep.title}
                            </h4>
                            <span className="text-xs font-semibold text-slate-400 shrink-0">
                              {ep.duration}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-400 line-clamp-2 leading-relaxed">
                            {ep.synopsis}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addDownload(selectedTitle, '1080p HDR');
                          }}
                          className="hidden sm:flex h-9 w-9 shrink-0 rounded-xl bg-white/[0.06] hover:bg-white/15 border border-white/10 items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                          title="Download Episode"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* More Like This */}
              {similarTitles.length > 0 && (
                <div className="space-y-4 pt-2 border-t border-white/10">
                  <h3 className="font-display text-xl font-bold text-white">More Like This</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {similarTitles.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => openDetails(item)}
                        className="group rounded-2xl overflow-hidden bg-[#131724] border border-white/10 hover:border-white/30 transition-all cursor-pointer"
                      >
                        <div className="relative aspect-video overflow-hidden">
                          <img
                            src={item.backdrop}
                            alt={item.title}
                            className="h-full w-full object-cover group-hover:scale-108 transition-transform duration-500"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#131724] via-transparent to-transparent" />
                          <span className="absolute top-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                            {item.year}
                          </span>
                        </div>
                        <div className="p-3 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-display text-sm font-bold text-white truncate">
                              {item.title}
                            </h4>
                            <span className="text-[11px] font-bold text-emerald-400 shrink-0">
                              {item.matchPercent}%
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
    </motion.div>
  );
}
