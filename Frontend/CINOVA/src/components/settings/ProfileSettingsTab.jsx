import { useState } from 'react';
import {
  Check,
  Globe,
  Lock,
  Mail,
  Phone,
  Save,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const ALL_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Malayalam',
  'Kannada',
  'Marathi',
  'Japanese',
  'Korean',
];

const REGIONS = [
  'India (IST)',
  'United States (PST)',
  'United Kingdom (GMT)',
  'Singapore (SGT)',
  'UAE (GST)',
];

const MATURITY_LEVELS = ['U (All Ages)', 'U/A 7+', 'U/A 13+', 'U/A 16+', 'A (18+ All Titles)'];

export function ProfileSettingsTab() {
  const {
    user,
    profiles,
    activeProfile,
    updateAccountProfile,
    updateProfileItem,
    deleteProfile,
  } = useApp();

  const [name, setName] = useState(user.name || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [region, setRegion] = useState(user.region || 'India (IST)');
  const [preferredLanguages, setPreferredLanguages] = useState(
    user.preferredLanguages || ['English', 'Hindi']
  );

  const [editingProfileId, setEditingProfileId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    name: '',
    isKids: false,
    isLocked: false,
    pin: '2580',
    maturity: 'A (18+ All Titles)',
  });

  const toggleLang = (lang) => {
    setPreferredLanguages((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    updateAccountProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      phone: phone.trim() || user.phone,
      region,
      preferredLanguages: preferredLanguages.length ? preferredLanguages : ['English'],
    });
  };

  const startEditProfile = (profile) => {
    setEditingProfileId(profile.id);
    setEditDraft({
      name: profile.name,
      isKids: Boolean(profile.isKids),
      isLocked: Boolean(profile.isLocked),
      pin: profile.pin || '2580',
      maturity: profile.isKids ? 'U (All Ages)' : profile.maturity || 'A (18+ All Titles)',
    });
  };

  const saveEditProfile = (profileId) => {
    if (!editDraft.name.trim()) return;
    updateProfileItem(profileId, {
      name: editDraft.name.trim(),
      isKids: editDraft.isKids,
      isLocked: editDraft.isLocked,
      pin: editDraft.pin,
      maturity: editDraft.isKids ? 'U (All Ages)' : editDraft.maturity,
      languagePref: editDraft.isKids ? 'U-Rated Family' : preferredLanguages.slice(0, 2).join(' & '),
    });
    setEditingProfileId(null);
  };

  return (
    <div className="space-y-6">
      {/* Primary Account Identity Card */}
      <form
        onSubmit={handleSaveAccount}
        className="glass-panel rounded-3xl p-6 sm:p-7 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-4">
            <div
              className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${activeProfile.avatarBg} flex items-center justify-center font-display text-xl font-black text-white shadow-lg ring-2 ring-white/20`}
            >
              {activeProfile.avatarInitials}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Account Identity
              </h2>
              <p className="text-xs text-slate-400">
                Primary owner contact details used for OTP login, receipts &amp; alerts
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/12 border border-emerald-400/30 rounded-full px-3 py-1 w-fit">
            Verified Member
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-[#FF4D6D]" /> Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[#38BDF8]" /> Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-emerald-400" /> Mobile Number (OTP)
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-amber-300" /> Streaming Region
            </label>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r} className="bg-[#0A0D16]">
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Preferred Content Languages */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold text-slate-300 block">
            Preferred Audio &amp; Recommendation Languages
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_LANGUAGES.map((lang) => {
              const active = preferredLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLang(lang)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all inline-flex items-center gap-1.5 cursor-pointer ${
                    active
                      ? 'cinova-gradient-bg text-white shadow'
                      : 'bg-white/[0.05] text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {lang}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="cinova-gradient-bg cinova-glow rounded-xl px-6 py-3 font-display text-sm font-bold text-white inline-flex items-center gap-2 hover:brightness-110 transition-all cursor-pointer"
          >
            <Save className="h-4 w-4" />
            Save Account Details
          </button>
        </div>
      </form>

      {/* Household Profiles & Parental Controls Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#7C2AE8]/20 border border-[#7C2AE8]/40 flex items-center justify-center text-[#A855F7]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Household Profiles &amp; Maturity Locks
              </h2>
              <p className="text-xs text-slate-400">
                Customize profile names, Kids mode restrictions, and 4-digit PIN locks
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-slate-400">
            {profiles.length} / 7 Profiles
          </span>
        </div>

        <div className="space-y-3">
          {profiles.map((profile) => {
            const isEditing = editingProfileId === profile.id;
            return (
              <div
                key={profile.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`h-11 w-11 rounded-xl bg-gradient-to-br ${profile.avatarBg} flex items-center justify-center font-display text-sm font-black text-white shadow`}
                    >
                      {profile.avatarInitials}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-display text-sm sm:text-base font-bold text-white">
                          {profile.name}
                        </p>
                        {profile.isKids && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-400/20 border border-cyan-400/40 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                            <Sparkles className="h-2.5 w-2.5" /> KIDS
                          </span>
                        )}
                        {profile.isLocked && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/35 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                            <Lock className="h-2.5 w-2.5" /> PIN LOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">
                        {profile.maturity || (profile.isKids ? 'U (All Ages)' : 'A (18+ All Titles)')} • {profile.languagePref}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? setEditingProfileId(null) : startEditProfile(profile)
                      }
                      className="rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      {isEditing ? 'Cancel' : 'Edit Profile'}
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteProfile(profile.id)}
                        className="h-8 w-8 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/25 flex items-center justify-center text-rose-300 cursor-pointer"
                        title="Delete Profile"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">
                        Profile Display Name
                      </label>
                      <input
                        type="text"
                        value={editDraft.name}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, name: e.target.value }))
                        }
                        className="w-full rounded-xl bg-[#0A0D16] border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#E11D74]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-300">
                        Maturity Rating Ceiling
                      </label>
                      <select
                        disabled={editDraft.isKids}
                        value={editDraft.isKids ? 'U (All Ages)' : editDraft.maturity}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, maturity: e.target.value }))
                        }
                        className="w-full rounded-xl bg-[#0A0D16] border border-white/15 px-3.5 py-2.5 text-sm text-white outline-none disabled:opacity-50"
                      >
                        {MATURITY_LEVELS.map((m) => (
                          <option key={m} value={m} className="bg-[#0A0D16]">
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <label className="flex items-center justify-between rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2.5 cursor-pointer">
                      <span className="text-xs font-semibold text-white">
                        Kids Safe Mode (U-Rated Only)
                      </span>
                      <input
                        type="checkbox"
                        checked={editDraft.isKids}
                        onChange={(e) =>
                          setEditDraft((d) => ({ ...d, isKids: e.target.checked }))
                        }
                        className="h-4 w-4 accent-cyan-400"
                      />
                    </label>

                    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.04] border border-white/10 px-3.5 py-2">
                      <label className="flex items-center gap-2 text-xs font-semibold text-white cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editDraft.isLocked}
                          onChange={(e) =>
                            setEditDraft((d) => ({ ...d, isLocked: e.target.checked }))
                          }
                          className="h-4 w-4 accent-[#E11D74]"
                        />
                        4-Digit PIN
                      </label>
                      {editDraft.isLocked && (
                        <input
                          type="text"
                          maxLength={4}
                          value={editDraft.pin}
                          onChange={(e) =>
                            setEditDraft((d) => ({
                              ...d,
                              pin: e.target.value.replace(/\D/g, '').slice(0, 4),
                            }))
                          }
                          className="w-20 rounded-lg bg-[#0A0D16] border border-white/20 px-2.5 py-1 text-center font-mono text-xs text-white outline-none"
                          placeholder="0000"
                        />
                      )}
                    </div>

                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => saveEditProfile(profile.id)}
                        className="cinova-gradient-bg rounded-xl px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Save Profile Changes
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
