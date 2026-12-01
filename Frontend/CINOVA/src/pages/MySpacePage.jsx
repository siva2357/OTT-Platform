import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Check,
  Clock,
  Crown,
  Download,
  HardDrive,
  LogIn,
  LogOut,
  Play,
  Settings2,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { MediaCard } from '../components/MediaCard';
import { useApp } from '../context/AppContext';
import { ottService } from '../services/ottService';

export function MySpacePage() {
  const {
    isAuthenticated,
    user,
    profiles,
    activeProfile,
    selectProfile,
    isKidsMode,
    toggleKidsModeQuick,
    watchlist,
    continueWatching,
    downloads,
    removeDownload,
    startPlayback,
    logout,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('watchlist'); // 'watchlist' | 'continue' | 'downloads' | 'settings'
  const [autoPlayNext, setAutoPlayNext] = useState(true);
  const [streamQuality, setStreamQuality] = useState('Auto (4K HDR)');

  const catalog = useMemo(() => ottService.getCatalog({ kidsMode: false }), []);

  const watchlistItems = useMemo(
    () => watchlist.map((id) => catalog.find((c) => c.id === id)).filter(Boolean),
    [watchlist, catalog]
  );

  const continueItems = useMemo(
    () =>
      Object.entries(continueWatching)
        .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
        .map(([id]) => catalog.find((c) => c.id === id))
        .filter(Boolean),
    [continueWatching, catalog]
  );

  const totalStorageMB = downloads.reduce((sum, d) => sum + (d.sizeMB || 0), 0);
  const storagePct = Math.min(100, Math.round((totalStorageMB / 16000) * 100));

  return (
    <div className="min-h-screen px-4 md:px-10 pt-20 md:pt-8 pb-24 md:pb-16 space-y-8 max-w-7xl mx-auto">
      {/* Top Account & Subscription Banner (Disney+ Hotstar My Space style) */}
      <section className="relative rounded-3xl overflow-hidden bg-[#101320] border border-white/12 p-6 sm:p-8">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#E11D74]/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#2596FF]/15 blur-[90px]" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/35 px-3 py-1 text-xs font-bold tracking-wider text-amber-300 uppercase">
                <Crown className="h-3.5 w-3.5" />
                CINOVA {user.planId.toUpperCase()}
              </span>
              <span className="text-xs text-slate-400">
                {user.billingCycle === 'annual' ? 'Annual Membership' : 'Monthly Plan'} • Member since {user.memberSince}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-black text-white">
              {isAuthenticated ? user.name : 'Guest Viewer'}
            </h1>
            <p className="text-sm text-slate-400">
              {isAuthenticated
                ? `${user.email} • ${user.phone}`
                : 'Sign in to sync Watchlist, Continue Watching, and Offline Downloads'}
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/settings')}
              className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-4 py-3 text-sm font-semibold text-white inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Settings2 className="h-4 w-4 text-[#38BDF8]" />
              Account Settings
            </button>

            <button
              type="button"
              onClick={() => navigate('/plans')}
              className="cinova-gradient-bg cinova-glow rounded-xl px-5 py-3 font-display text-sm font-bold text-white hover:brightness-110 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <Crown className="h-4 w-4" />
              {user.planId === 'premium' ? 'Manage Plan' : 'Upgrade to 4K'}
            </button>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 px-4 py-3 text-sm font-semibold text-slate-200 inline-flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="rounded-xl bg-white text-black px-5 py-3 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <LogIn className="h-4 w-4" />
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Quick Profile Switcher Strip */}
        <div className="relative z-10 mt-7 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400 shrink-0 mr-1">
              Profiles:
            </span>
            {profiles.map((p) => {
              const active = p.id === activeProfile.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => selectProfile(p.id)}
                  className={`flex items-center gap-2.5 rounded-2xl px-3 py-2 border transition-all shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white/12 border-white/50 text-white'
                      : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <div
                    className={`h-8 w-8 rounded-lg bg-gradient-to-br ${p.avatarBg} flex items-center justify-center font-display text-xs font-bold text-white`}
                  >
                    {p.avatarInitials}
                  </div>
                  <span className="text-xs font-semibold">{p.name}</span>
                  {active && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => navigate('/profiles')}
            className="text-xs font-semibold text-[#38BDF8] hover:text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Users className="h-4 w-4" />
            Manage Profiles
          </button>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-white/10 pb-3">
        {[
          { id: 'watchlist', label: `Watchlist (${watchlistItems.length})`, icon: Bookmark },
          { id: 'continue', label: `Continue Watching (${continueItems.length})`, icon: Clock },
          { id: 'downloads', label: `Downloads (${downloads.length})`, icon: Download },
          { id: 'settings', label: 'Preferences & Parental', icon: Settings2 },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setActiveTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === id
                ? 'cinova-gradient-bg text-white shadow-lg'
                : 'bg-white/[0.05] text-slate-300 hover:bg-white/10'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'watchlist' && (
        <section className="space-y-4">
          {watchlistItems.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5 sm:gap-4">
              {watchlistItems.map((item) => (
                <MediaCard key={item.id} item={item} variant="poster" fluid />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
              <Bookmark className="h-10 w-10 text-slate-500 mx-auto" />
              <h3 className="font-display text-xl font-bold text-white">Your Watchlist is empty</h3>
              <p className="text-sm text-slate-400">
                Tap + Watchlist on any movie, series, or live sports highlight to save it here.
              </p>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="cinova-gradient-bg rounded-xl px-5 py-2.5 text-sm font-bold text-white cursor-pointer"
              >
                Explore CINOVA
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === 'continue' && (
        <section className="space-y-4">
          {continueItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {continueItems.map((item) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  variant="continue"
                  progressData={continueWatching[item.id]}
                  fluid
                />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
              <Clock className="h-10 w-10 text-slate-500 mx-auto" />
              <h3 className="font-display text-xl font-bold text-white">No recent playback</h3>
              <p className="text-sm text-slate-400">
                Start watching any title and your playback position syncs automatically.
              </p>
            </div>
          )}
        </section>
      )}

      {activeTab === 'downloads' && (
        <section className="space-y-6">
          {/* Device Offline Storage Bar */}
          <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#2596FF]/15 border border-[#2596FF]/30 flex items-center justify-center text-[#38BDF8]">
                <HardDrive className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Offline Vault Storage
                </h3>
                <p className="text-xs text-slate-400">
                  {(totalStorageMB / 1024).toFixed(2)} GB used of 16.0 GB allocated • DRM license valid 30 days
                </p>
              </div>
            </div>
            <div className="w-full sm:w-64 space-y-1.5">
              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full cinova-gradient-bg transition-all duration-500"
                  style={{ width: `${storagePct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 text-right">{storagePct}% used</p>
            </div>
          </div>

          {downloads.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {downloads.map((dl) => {
                const title = catalog.find((c) => c.id === dl.titleId);
                if (!title) return null;
                return (
                  <div
                    key={dl.titleId}
                    className="flex items-center gap-4 rounded-2xl bg-[#111522] border border-white/10 p-3.5 hover:border-white/25 transition-colors"
                  >
                    <div
                      onClick={() => startPlayback(title)}
                      className="relative w-32 sm:w-36 aspect-video rounded-xl overflow-hidden shrink-0 cursor-pointer group"
                    >
                      <img
                        src={title.backdrop}
                        alt={title.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                        <div className="h-9 w-9 rounded-full bg-white/90 text-black flex items-center justify-center">
                          <Play className="h-4 w-4 fill-black ml-0.5" />
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <h4 className="font-display text-sm sm:text-base font-bold text-white truncate">
                        {title.title}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">{dl.label}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-300">
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold text-amber-300">
                          {dl.quality}
                        </span>
                        <span>{(dl.sizeMB / 1024).toFixed(2)} GB</span>
                        <span className="text-slate-500">• {dl.downloadedAt}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeDownload(dl.titleId)}
                      className="h-9 w-9 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 flex items-center justify-center text-rose-300 cursor-pointer shrink-0"
                      title="Delete Download"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center space-y-2">
              <Download className="h-10 w-10 text-slate-500 mx-auto" />
              <h3 className="font-display text-xl font-bold text-white">No offline downloads</h3>
              <p className="text-sm text-slate-400">
                Open any movie or series detail sheet and click Download to watch offline.
              </p>
            </div>
          )}
        </section>
      )}

      {activeTab === 'settings' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              Parental Controls &amp; Safety
            </h3>
            <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] border border-white/10 p-4">
              <div>
                <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-cyan-400" />
                  Kids Mode Filtering
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Instantly restrict browsing &amp; search to U-rated family titles
                </p>
              </div>
              <button
                type="button"
                onClick={toggleKidsModeQuick}
                className={`rounded-xl px-4 py-2 text-xs font-bold cursor-pointer ${
                  isKidsMode
                    ? 'bg-cyan-400 text-slate-950'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {isKidsMode ? 'Active' : 'Enable'}
              </button>
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">
              Playback &amp; Bandwidth (ABR)
            </h3>
            <label className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] border border-white/10 p-4 cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-white">Auto-Play Next Episode</p>
                <p className="text-xs text-slate-400">Show 10-second Up Next countdown automatically</p>
              </div>
              <input
                type="checkbox"
                checked={autoPlayNext}
                onChange={(e) => {
                  setAutoPlayNext(e.target.checked);
                  showToast(`Auto-play ${e.target.checked ? 'enabled' : 'disabled'}`);
                }}
                className="h-5 w-5 accent-[#E11D74] cursor-pointer"
              />
            </label>

            <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] border border-white/10 p-4">
              <div>
                <p className="text-sm font-semibold text-white">Default Streaming Quality</p>
                <p className="text-xs text-slate-400">Adaptive bitrate ceiling on Wi-Fi</p>
              </div>
              <select
                value={streamQuality}
                onChange={(e) => {
                  setStreamQuality(e.target.value);
                  showToast(`Default quality set to ${e.target.value}`);
                }}
                className="rounded-xl bg-[#0C0F1A] border border-white/15 px-3 py-2 text-xs font-semibold text-white outline-none"
              >
                <option>Auto (4K HDR)</option>
                <option>Full HD 1080p</option>
                <option>Data Saver 720p</option>
              </select>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
