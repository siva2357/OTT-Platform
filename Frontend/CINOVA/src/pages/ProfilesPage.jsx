import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Lock, LogOut, Plus, Sparkles, X } from 'lucide-react';
import { CinovaLogo } from '../components/CinovaLogo';
import { useApp } from '../context/AppContext';

export function ProfilesPage() {
  const { profiles, activeProfile, selectProfile, addProfile, logout } = useApp();
  const navigate = useNavigate();

  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [isKids, setIsKids] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  const handleChoose = (id) => {
    selectProfile(id);
    navigate('/');
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addProfile({ name, isKids, isLocked });
    setName('');
    setIsKids(false);
    setIsLocked(false);
    setShowAdd(false);
  };

  return (
    <div className="relative min-h-screen bg-[#06070B] flex flex-col justify-between px-4 sm:px-10 py-8 overflow-hidden">
      {/* Subtle Ambient CINOVA Radial Glows */}
      <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#E11D74]/15 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-96 w-96 rounded-full bg-[#2596FF]/15 blur-[130px]" />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="cursor-pointer"
        >
          <CinovaLogo />
        </button>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/10 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back to Streaming</span>
            <span className="sm:hidden">Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-rose-200 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Profile Picker */}
      <main className="relative z-10 max-w-4xl w-full mx-auto my-auto py-12 text-center space-y-10">
        <div className="space-y-2">
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight">
            Who&apos;s Watching?
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            Personalized recommendations, separate Watchlists &amp; one-tap Kids Safe Mode
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-8">
          {profiles.map((profile, idx) => {
            const isCurrent = profile.id === activeProfile.id;
            return (
              <motion.button
                key={profile.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.06 }}
                onClick={() => handleChoose(profile.id)}
                className="group flex flex-col items-center gap-3 w-32 sm:w-36 cursor-pointer focus:outline-none"
              >
                <div
                  className={`relative h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-gradient-to-br ${profile.avatarBg} flex items-center justify-center shadow-2xl transition-all duration-300 group-hover:scale-108 group-hover:-translate-y-1.5 ${
                    isCurrent
                      ? 'ring-4 ring-white shadow-[0_0_40px_rgba(225,29,116,0.45)]'
                      : 'ring-2 ring-white/15 group-hover:ring-white/80'
                  }`}
                >
                  <span className="font-display text-3xl sm:text-4xl font-black text-white drop-shadow">
                    {profile.avatarInitials}
                  </span>

                  {profile.isKids && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-cyan-400 px-2.5 py-0.5 text-[10px] font-black tracking-wider text-slate-950 shadow-lg">
                      <Sparkles className="h-3 w-3" />
                      KIDS
                    </span>
                  )}

                  {isCurrent && (
                    <span className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-emerald-500 border-2 border-[#06070B] flex items-center justify-center text-white shadow">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}

                  {profile.isLocked && (
                    <span className="absolute top-2.5 left-2.5 h-6 w-6 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white/90">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <p className="font-display text-base font-bold text-slate-200 group-hover:text-white transition-colors">
                    {profile.name}
                  </p>
                  <p className="text-[11px] text-slate-500">{profile.languagePref}</p>
                </div>
              </motion.button>
            );
          })}

          {/* Add Profile Card */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: profiles.length * 0.06 }}
            onClick={() => setShowAdd(true)}
            className="group flex flex-col items-center gap-3 w-32 sm:w-36 cursor-pointer"
          >
            <div className="h-28 w-28 sm:h-32 sm:w-32 rounded-3xl bg-white/[0.04] hover:bg-white/[0.09] border-2 border-dashed border-white/20 hover:border-white/50 flex items-center justify-center text-slate-400 group-hover:text-white transition-all duration-300 group-hover:scale-105">
              <Plus className="h-10 w-10" />
            </div>
            <div className="space-y-0.5">
              <p className="font-display text-base font-bold text-slate-400 group-hover:text-white">
                Add Profile
              </p>
              <p className="text-[11px] text-slate-500">Up to 7 profiles</p>
            </div>
          </motion.button>
        </div>
      </main>

      <footer className="relative z-10 text-center text-xs text-slate-500">
        Kids profiles automatically restrict catalog discovery &amp; playback to U-rated family content.
      </footer>

      {/* Add Profile Modal */}
      {showAdd && (
        <div
          onClick={() => setShowAdd(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreate}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md glass-panel cinova-border-gradient rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-white">
                Create New Profile
              </h2>
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Profile Name
              </label>
              <input
                type="text"
                required
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Arjun, Mom, Guest..."
                className="w-full rounded-xl bg-[#0B0E17] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
              />
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 p-3.5 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-cyan-400" />
                    Kids Safe Profile
                  </p>
                  <p className="text-xs text-slate-400">
                    Only show U-rated animated &amp; family titles
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isKids}
                  onChange={(e) => setIsKids(e.target.checked)}
                  className="h-5 w-5 accent-cyan-400 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 p-3.5 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                    <Lock className="h-4 w-4 text-amber-400" />
                    Profile PIN Lock
                  </p>
                  <p className="text-xs text-slate-400">
                    Require 4-digit PIN when switching
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isLocked}
                  onChange={(e) => setIsLocked(e.target.checked)}
                  className="h-5 w-5 accent-[#E11D74] cursor-pointer"
                />
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 cinova-gradient-bg rounded-xl py-3 text-sm font-bold text-white shadow-lg hover:brightness-110 cursor-pointer"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
