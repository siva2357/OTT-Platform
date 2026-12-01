import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Baby,
  Crown,
  Film,
  Home,
  LogOut,
  Search,
  Settings,
  Sparkles,
  Trophy,
  Tv,
  UserCircle2,
} from 'lucide-react';
import { CinovaLogo } from './CinovaLogo';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/browse/series', label: 'Series', icon: Tv },
  { to: '/browse/movie', label: 'Movies', icon: Film },
  { to: '/browse/sports', label: 'Sports', icon: Trophy, isLive: true },
  { to: '/my-space', label: 'My Space', icon: UserCircle2 },
  { to: '/plans', label: 'Plans', icon: Crown },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function SidebarRail() {
  const [expanded, setExpanded] = useState(false);
  const { activeProfile, isKidsMode, toggleKidsModeQuick, user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      {/* Desktop Disney+ Hotstar Collapsible Glass Left Rail */}
      <aside
        onMouseEnter={() => setExpanded(true)}
        onMouseLeave={() => setExpanded(false)}
        className={`hidden md:flex fixed inset-y-0 left-0 z-40 flex-col justify-between py-6 transition-all duration-300 ease-out ${
          expanded ? 'w-[244px]' : 'w-[80px]'
        }`}
        style={{
          background: expanded
            ? 'linear-gradient(90deg, rgba(6,7,11,0.98) 0%, rgba(8,10,17,0.94) 68%, rgba(6,7,11,0) 100%)'
            : 'linear-gradient(90deg, rgba(6,7,11,0.92) 0%, rgba(6,7,11,0.55) 75%, rgba(6,7,11,0) 100%)',
        }}
      >
        {/* Top Brand + Upgrade Badge */}
        <div className="px-3.5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center justify-start text-left focus:outline-none cursor-pointer transition-transform duration-200 hover:scale-[1.02]"
          >
            <CinovaLogo compact={!expanded} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/plans')}
            className={`group relative overflow-hidden rounded-full border border-amber-400/35 bg-amber-500/10 text-amber-300 transition-all duration-300 hover:bg-amber-500/20 hover:border-amber-300/60 cursor-pointer flex items-center ${
              expanded ? 'px-3 py-1.5 gap-2 w-fit' : 'h-8 w-8 justify-center mx-auto'
            }`}
            title="Upgrade Subscription Plan"
          >
            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            {expanded && (
              <span className="text-[11px] font-semibold tracking-wide whitespace-nowrap">
                {user.planId === 'premium' ? '4K PREMIUM' : 'Subscribe'}
              </span>
            )}
          </button>
        </div>

        {/* Main Navigation Stack */}
        <nav className="flex flex-col gap-1.5 px-3">
          {NAV_ITEMS.map(({ to, label, icon: Icon, isLive }) => {
            const active =
              to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                className={`group relative flex items-center gap-4 rounded-xl px-3.5 py-3 transition-all duration-200 ${
                  active
                    ? 'text-white bg-white/[0.08]'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                }`}
              >
                {/* Glowing active pill indicator */}
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full cinova-gradient-bg shadow-[0_0_12px_#FF2A4B]" />
                )}

                <div className="relative shrink-0">
                  <Icon
                    className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${
                      active ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`}
                  />
                  {isLive && (
                    <span className="absolute -top-1 -right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500" />
                    </span>
                  )}
                </div>

                <span
                  className={`font-display text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    expanded
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
                  }`}
                >
                  {label}
                </span>

                {expanded && isLive && (
                  <span className="ml-auto rounded bg-rose-500/20 border border-rose-500/40 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-rose-300">
                    LIVE
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Kids Mode Quick Switch */}
          <button
            type="button"
            onClick={toggleKidsModeQuick}
            className={`group relative flex items-center gap-4 rounded-xl px-3.5 py-3 transition-all duration-200 cursor-pointer ${
              isKidsMode
                ? 'bg-gradient-to-r from-cyan-500/25 via-fuchsia-500/20 to-transparent text-cyan-200 border border-cyan-400/35'
                : 'text-slate-400 hover:text-cyan-200 hover:bg-white/[0.05]'
            }`}
          >
            <div className="relative shrink-0">
              {isKidsMode ? (
                <Sparkles className="h-5 w-5 text-cyan-300" />
              ) : (
                <Baby className="h-5 w-5 group-hover:scale-110 transition-transform" />
              )}
            </div>
            <span
              className={`font-display text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                expanded
                  ? 'opacity-100 translate-x-0'
                  : 'opacity-0 -translate-x-2 pointer-events-none w-0 overflow-hidden'
              }`}
            >
              {isKidsMode ? 'Exit Kids Mode' : 'Kids Mode'}
            </span>
          </button>
        </nav>

        {/* Bottom Active Profile Switcher + Quick Logout */}
        <div className="px-3 space-y-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate('/profiles')}
              className="flex-1 min-w-0 flex items-center gap-3 rounded-xl p-2 hover:bg-white/[0.07] transition-colors cursor-pointer"
              title="Switch Profile"
            >
              <div
                className={`h-9 w-9 shrink-0 rounded-lg bg-gradient-to-br ${activeProfile.avatarBg} flex items-center justify-center font-display text-xs font-bold text-white shadow-lg ring-1 ring-white/25`}
              >
                {activeProfile.avatarInitials}
              </div>
              {expanded && (
                <div className="flex flex-col text-left overflow-hidden">
                  <span className="text-xs font-semibold text-white truncate">
                    {activeProfile.name}
                  </span>
                  <span className="text-[10px] text-slate-400">Switch Profile</span>
                </div>
              )}
            </button>

            {expanded && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="h-9 w-9 shrink-0 rounded-xl bg-rose-500/12 hover:bg-rose-500/25 border border-rose-500/30 flex items-center justify-center text-rose-300 hover:text-white transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Glass Top Header (< md) */}
      <header className="md:hidden fixed top-0 inset-x-0 z-40 h-16 px-3.5 bg-gradient-to-b from-[#06070B]/95 via-[#06070B]/80 to-transparent backdrop-blur-md border-b border-white/[0.06] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="flex items-center focus:outline-none cursor-pointer"
        >
          <div className="relative h-10 w-[138px] overflow-hidden flex items-center">
            <img
              src="/logo/logo.png"
              alt="CINOVA"
              className="w-full h-auto scale-[1.16] object-contain mix-blend-lighten pointer-events-none"
            />
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/plans')}
            className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-300 inline-flex items-center gap-1 cursor-pointer"
          >
            <Crown className="h-3 w-3 text-amber-400" />
            {user.planId === 'premium' ? '4K' : 'Subscribe'}
          </button>

          <button
            type="button"
            onClick={toggleKidsModeQuick}
            className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${
              isKidsMode
                ? 'bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
                : 'bg-white/[0.07] border-white/15 text-slate-300'
            }`}
            title={isKidsMode ? 'Exit Kids Mode' : 'Kids Mode'}
          >
            {isKidsMode ? <Sparkles className="h-4 w-4" /> : <Baby className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => navigate('/profiles')}
            className={`h-8 w-8 rounded-lg bg-gradient-to-br ${activeProfile.avatarBg} flex items-center justify-center font-display text-[11px] font-bold text-white ring-1 ring-white/30 cursor-pointer`}
            title="Switch Profile"
          >
            {activeProfile.avatarInitials}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Glass Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 glass-panel border-t border-white/10 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around">
        {[
          { to: '/', label: 'Home', icon: Home },
          { to: '/search', label: 'Search', icon: Search },
          { to: '/browse/sports', label: 'Sports', icon: Trophy },
          { to: '/my-space', label: 'My Space', icon: UserCircle2 },
          { to: '/settings', label: 'Settings', icon: Settings },
        ].map(({ to, label, icon: Icon }) => {
          const active =
            to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(to);
          return (
            <NavLink
              key={to}
              to={to}
              className={`flex flex-col items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors ${
                active ? 'text-white' : 'text-slate-400'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'text-[#FF2A4B]' : ''}`} />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}
