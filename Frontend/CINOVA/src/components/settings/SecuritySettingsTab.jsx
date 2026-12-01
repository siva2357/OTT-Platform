import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

const BACKUP_CODES = ['CNV-8492-AX', 'CNV-3174-KQ', 'CNV-9025-PM', 'CNV-5618-ZR'];

export function SecuritySettingsTab() {
  const {
    security,
    updateSecurity,
    changePassword,
    revokeAllOtherDevices,
    showToast,
  } = useApp();

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [signOutOthers, setSignOutOthers] = useState(true);
  const [error, setError] = useState('');
  const [showBackupCodes, setShowBackupCodes] = useState(false);

  const rules = useMemo(
    () => [
      { label: 'At least 8 characters', ok: newPwd.length >= 8 },
      { label: 'Contains uppercase letter', ok: /[A-Z]/.test(newPwd) },
      { label: 'Contains a number', ok: /\d/.test(newPwd) },
      { label: 'Contains a special symbol', ok: /[^A-Za-z0-9]/.test(newPwd) },
    ],
    [newPwd]
  );

  const strengthScore = rules.filter((r) => r.ok).length;
  const strengthMeta = [
    { label: 'Enter a password', color: 'bg-white/15', text: 'text-slate-400' },
    { label: 'Weak', color: 'bg-rose-500', text: 'text-rose-400' },
    { label: 'Fair', color: 'bg-amber-400', text: 'text-amber-300' },
    { label: 'Strong', color: 'bg-[#38BDF8]', text: 'text-[#38BDF8]' },
    { label: 'Fortress Grade', color: 'bg-emerald-400', text: 'text-emerald-400' },
  ][strengthScore];

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!currentPwd.trim()) {
      setError('Please enter your current password.');
      return;
    }
    if (strengthScore < 3) {
      setError('Choose a stronger password meeting at least 3 security rules.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setError('New password and confirmation do not match.');
      return;
    }
    changePassword();
    if (signOutOthers) {
      revokeAllOtherDevices();
    }
    setCurrentPwd('');
    setNewPwd('');
    setConfirmPwd('');
  };

  return (
    <div className="space-y-6">
      {/* Change Password Card */}
      <form
        onSubmit={handlePasswordSubmit}
        className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-xl bg-[#FF2A4B]/15 border border-[#FF2A4B]/35 flex items-center justify-center text-[#FF4D6D]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Change Password
              </h2>
              <p className="text-xs text-slate-400">
                Last updated: <span className="text-slate-200">{security.lastPasswordChanged}</span>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-400/25 rounded-full px-3 py-1 w-fit">
            <ShieldCheck className="h-3.5 w-3.5" /> Argon2id / Bcrypt Ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrent ? 'text' : 'password'}
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                placeholder="Enter your current password"
                className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] pl-4 pr-11 py-3 text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                placeholder="Create a strong new password"
                className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] pl-4 pr-11 py-3 text-sm text-white outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Confirm New Password
            </label>
            <input
              type={showNew ? 'text' : 'password'}
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full rounded-xl bg-[#0A0D16] border border-white/12 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
            />
          </div>
        </div>

        {/* Live Password Strength Meter */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/8 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400 font-medium">Password Strength</span>
            <span className={`font-bold ${strengthMeta.text}`}>
              {strengthMeta.label}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-colors ${
                  strengthScore >= step ? strengthMeta.color : 'bg-white/10'
                }`}
              />
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
            {rules.map((r) => (
              <div
                key={r.label}
                className={`flex items-center gap-2 text-xs ${
                  r.ok ? 'text-emerald-400' : 'text-slate-500'
                }`}
              >
                <Check className={`h-3.5 w-3.5 ${r.ok ? 'opacity-100' : 'opacity-30'}`} />
                <span>{r.label}</span>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-500/15 border border-rose-500/35 px-4 py-2.5 text-xs font-semibold text-rose-300 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
          <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={signOutOthers}
              onChange={(e) => setSignOutOthers(e.target.checked)}
              className="h-4 w-4 accent-[#E11D74]"
            />
            Sign out of all other devices &amp; rotate JWT refresh tokens
          </label>

          <button
            type="submit"
            className="cinova-gradient-bg cinova-glow rounded-xl px-6 py-3 font-display text-sm font-bold text-white hover:brightness-110 transition-all cursor-pointer shrink-0"
          >
            Update Password
          </button>
        </div>
      </form>

      {/* Two-Factor Authentication & Alerts */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-3 border-b border-white/10 pb-4">
          <div className="h-11 w-11 rounded-xl bg-[#2596FF]/15 border border-[#2596FF]/35 flex items-center justify-center text-[#38BDF8]">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Two-Factor Authentication &amp; Account Protection
            </h3>
            <p className="text-xs text-slate-400">
              Protect your CINOVA account from unauthorized logins &amp; profile changes
            </p>
          </div>
        </div>

        {/* 2FA Toggle Row */}
        <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-emerald-400" />
                Two-Factor Authentication (2FA)
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    security.twoFactorEnabled
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {security.twoFactorEnabled ? 'ENABLED' : 'OFF'}
                </span>
              </p>
              <p className="text-xs text-slate-400">
                Require a 6-digit verification code when signing in on a new TV or browser
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateSecurity(
                  { twoFactorEnabled: !security.twoFactorEnabled },
                  `Two-Factor Authentication ${
                    !security.twoFactorEnabled ? 'enabled' : 'disabled'
                  }`
                )
              }
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                security.twoFactorEnabled
                  ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                  : 'cinova-gradient-bg text-white'
              }`}
            >
              {security.twoFactorEnabled ? 'Disable 2FA' : 'Enable 2FA'}
            </button>
          </div>

          {security.twoFactorEnabled && (
            <div className="pt-3 border-t border-white/8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {['Authenticator App', 'SMS OTP'].map((method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() =>
                      updateSecurity(
                        { twoFactorMethod: method },
                        `2FA method switched to ${method}`
                      )
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      security.twoFactorMethod === method
                        ? 'bg-white text-black font-bold'
                        : 'bg-white/[0.07] text-slate-300 hover:bg-white/15'
                    }`}
                  >
                    {method}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowBackupCodes((v) => !v)}
                className="text-xs font-semibold text-[#38BDF8] hover:text-white cursor-pointer"
              >
                {showBackupCodes ? 'Hide Recovery Codes' : 'View Recovery Codes'}
              </button>
            </div>
          )}

          {security.twoFactorEnabled && showBackupCodes && (
            <div className="rounded-xl bg-[#090C14] border border-white/10 p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {BACKUP_CODES.map((code) => (
                <div
                  key={code}
                  className="rounded-lg bg-white/[0.05] px-2.5 py-2 text-center font-mono text-xs text-slate-200"
                >
                  {code}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Additional Security Toggles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <label className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] border border-white/10 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-300" />
                Unrecognized Login Alerts
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Email &amp; SMS alerts whenever a new device signs in
              </p>
            </div>
            <input
              type="checkbox"
              checked={security.loginAlerts}
              onChange={(e) =>
                updateSecurity(
                  { loginAlerts: e.target.checked },
                  `Login alerts ${e.target.checked ? 'enabled' : 'paused'}`
                )
              }
              className="h-5 w-5 accent-[#E11D74]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.03] border border-white/10 p-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-[#A855F7]" />
                Account Settings Master PIN
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Require PIN before upgrading plans or adding profiles
              </p>
            </div>
            <input
              type="checkbox"
              checked={security.masterPinEnabled}
              onChange={(e) =>
                updateSecurity(
                  { masterPinEnabled: e.target.checked },
                  `Master PIN ${e.target.checked ? 'enabled' : 'disabled'}`
                )
              }
              className="h-5 w-5 accent-[#E11D74]"
            />
          </label>
        </div>

        {/* Privacy Data Export */}
        <div className="rounded-2xl bg-white/[0.02] border border-white/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">
              Privacy &amp; Personal Viewing Data
            </p>
            <p className="text-xs text-slate-400">
              Request a GDPR/DPDP compliant JSON export of your watch history and profile data
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              showToast('Data export queued — download link will be emailed shortly', 'success')
            }
            className="rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white cursor-pointer shrink-0"
          >
            Request Data Export
          </button>
        </div>
      </div>
    </div>
  );
}
