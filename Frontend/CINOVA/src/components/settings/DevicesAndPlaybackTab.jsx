import {
  Bell,
  Laptop,
  LogOut,
  MapPin,
  Sliders,
  Smartphone,
  Subtitles,
  Tv,
  Volume2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

function DeviceIcon({ type }) {
  if (type === 'tv') return <Tv className="h-5 w-5 text-[#38BDF8]" />;
  if (type === 'mobile') return <Smartphone className="h-5 w-5 text-emerald-400" />;
  return <Laptop className="h-5 w-5 text-[#FF4D6D]" />;
}

export function DevicesSettingsTab() {
  const { activeDevices, revokeDevice, revokeAllOtherDevices, user } = useApp();
  const maxDevices = user.planId === 'premium' ? 4 : user.planId === 'super' ? 2 : 1;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Manage Access &amp; Active Devices
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Your <span className="uppercase text-white font-semibold">{user.planId}</span> plan supports up to{' '}
              <span className="text-white font-semibold">{maxDevices} simultaneous streams</span> • DRM Widevine / FairPlay session registry
            </p>
          </div>

          {activeDevices.length > 1 && (
            <button
              type="button"
              onClick={revokeAllOtherDevices}
              className="rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 px-4 py-2.5 text-xs font-bold text-rose-300 inline-flex items-center gap-2 cursor-pointer w-fit"
            >
              <LogOut className="h-4 w-4" />
              Sign Out All Other Devices
            </button>
          )}
        </div>

        <div className="space-y-3">
          {activeDevices.map((dev) => (
            <div
              key={dev.id}
              className={`rounded-2xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                dev.isCurrent
                  ? 'bg-gradient-to-r from-emerald-500/10 via-[#121625] to-[#121625] border-emerald-400/35'
                  : 'bg-white/[0.03] border-white/10'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="h-11 w-11 rounded-xl bg-white/[0.07] border border-white/15 flex items-center justify-center shrink-0">
                  <DeviceIcon type={dev.deviceType} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <p className="font-display text-sm sm:text-base font-bold text-white">
                      {dev.name}
                    </p>
                    {dev.isCurrent && (
                      <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        THIS DEVICE
                      </span>
                    )}
                  </div>
                  <div className="flex items-center flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {dev.location}
                    </span>
                    <span>•</span>
                    <span className="font-mono text-[11px]">{dev.ip}</span>
                    <span>•</span>
                    <span>Profile: {dev.profileUsed}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{dev.lastActive}</p>
                </div>
              </div>

              {!dev.isCurrent && (
                <button
                  type="button"
                  onClick={() => revokeDevice(dev.id)}
                  className="rounded-xl bg-white/10 hover:bg-rose-500/20 hover:text-rose-200 border border-white/10 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors cursor-pointer w-fit"
                >
                  Sign Out
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PlaybackSettingsTab() {
  const { preferences, updatePreferences } = useApp();

  const subtitleFontClass =
    preferences.subtitleSize === 'large'
      ? 'text-lg sm:text-xl'
      : preferences.subtitleSize === 'small'
      ? 'text-xs sm:text-sm'
      : 'text-sm sm:text-base';

  const subtitleBgClass =
    preferences.subtitleBg === 'solid'
      ? 'bg-black'
      : preferences.subtitleBg === 'none'
      ? 'bg-transparent drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]'
      : 'bg-black/70 backdrop-blur-sm';

  return (
    <div className="space-y-6">
      {/* Streaming Quality & Audio */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="h-10 w-10 rounded-xl bg-[#FF2A4B]/15 border border-[#FF2A4B]/35 flex items-center justify-center text-[#FF4D6D]">
            <Sliders className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Playback &amp; Adaptive Bitrate (ABR)
            </h2>
            <p className="text-xs text-slate-400">
              Control bandwidth ceilings, Dolby Atmos spatial audio &amp; auto-play behavior
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-white">Streaming Quality</p>
              <p className="text-xs text-slate-400">Default HLS ABR ceiling</p>
            </div>
            <select
              value={preferences.defaultQuality}
              onChange={(e) =>
                updatePreferences(
                  { defaultQuality: e.target.value },
                  `Streaming quality set to ${e.target.value}`
                )
              }
              className="rounded-xl bg-[#0A0D16] border border-white/15 px-3 py-2 text-xs font-semibold text-white outline-none"
            >
              <option>Auto (4K HDR)</option>
              <option>Full HD 1080p</option>
              <option>HD 720p</option>
              <option>Data Saver 480p</option>
            </select>
          </div>

          <label className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-[#38BDF8]" />
                Prefer Dolby Atmos Audio
              </p>
              <p className="text-xs text-slate-400">Use spatial surround when available</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.dolbyAtmos}
              onChange={(e) =>
                updatePreferences(
                  { dolbyAtmos: e.target.checked },
                  `Dolby Atmos ${e.target.checked ? 'enabled' : 'disabled'}`
                )
              }
              className="h-5 w-5 accent-[#E11D74]"
            />
          </label>

          <label className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-white">Auto-Play Next Episode</p>
              <p className="text-xs text-slate-400">Countdown seamlessly between episodes</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.autoPlayNext}
              onChange={(e) =>
                updatePreferences(
                  { autoPlayNext: e.target.checked },
                  `Auto-Play Next ${e.target.checked ? 'enabled' : 'disabled'}`
                )
              }
              className="h-5 w-5 accent-[#E11D74]"
            />
          </label>

          <label className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-white">Auto-Play Hero Previews</p>
              <p className="text-xs text-slate-400">Rotate flagship billboard trailers automatically</p>
            </div>
            <input
              type="checkbox"
              checked={preferences.autoPlayPreviews}
              onChange={(e) =>
                updatePreferences(
                  { autoPlayPreviews: e.target.checked },
                  `Hero previews ${e.target.checked ? 'enabled' : 'paused'}`
                )
              }
              className="h-5 w-5 accent-[#E11D74]"
            />
          </label>
        </div>
      </div>

      {/* Live Subtitle Appearance Studio */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex items-center gap-3">
          <Subtitles className="h-5 w-5 text-amber-300" />
          <h3 className="font-display text-lg font-bold text-white">
            Subtitle Appearance Preview
          </h3>
        </div>

        <div className="relative h-36 rounded-2xl overflow-hidden border border-white/10 flex items-end justify-center pb-5 px-4">
          <img
            src="/media/hero-celestial-drift.jpg"
            alt="Subtitle preview scene"
            className="absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
          <span
            className={`relative z-10 rounded-lg px-4 py-1.5 font-medium text-white text-center transition-all ${subtitleFontClass} ${subtitleBgClass}`}
          >
            &ldquo;Beyond the last beacon lies humanity&rsquo;s second dawn.&rdquo;
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400">Text Size</span>
            <div className="flex gap-2">
              {['small', 'medium', 'large'].map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => updatePreferences({ subtitleSize: size })}
                  className={`flex-1 rounded-xl py-2 text-xs font-bold capitalize cursor-pointer ${
                    preferences.subtitleSize === size
                      ? 'cinova-gradient-bg text-white'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/12'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-400">Background Style</span>
            <div className="flex gap-2">
              {['none', 'translucent', 'solid'].map((bg) => (
                <button
                  key={bg}
                  type="button"
                  onClick={() => updatePreferences({ subtitleBg: bg })}
                  className={`flex-1 rounded-xl py-2 text-xs font-bold capitalize cursor-pointer ${
                    preferences.subtitleBg === bg
                      ? 'cinova-gradient-bg text-white'
                      : 'bg-white/[0.06] text-slate-300 hover:bg-white/12'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-[#38BDF8]" />
          <h3 className="font-display text-lg font-bold text-white">
            Notifications &amp; Match Alerts
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[
            {
              key: 'notifyReleases',
              title: 'New Releases',
              desc: 'Originals & Watchlist drops',
            },
            {
              key: 'notifySports',
              title: 'Live Sports Alerts',
              desc: 'Match toss & wicket pings',
            },
            {
              key: 'notifyBilling',
              title: 'Billing & Receipts',
              desc: 'Renewal reminders & GST PDFs',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 flex items-center justify-between gap-3 cursor-pointer"
            >
              <div>
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={Boolean(preferences[item.key])}
                onChange={(e) =>
                  updatePreferences(
                    { [item.key]: e.target.checked },
                    `${item.title} alerts ${e.target.checked ? 'enabled' : 'muted'}`
                  )
                }
                className="h-5 w-5 accent-[#E11D74]"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
