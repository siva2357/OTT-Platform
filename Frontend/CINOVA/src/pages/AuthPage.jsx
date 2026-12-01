import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, KeyRound, Mail, Phone, ShieldCheck } from 'lucide-react';
import cinovaVerticalLogo from '../assets/CINOVA 1.png';
import { useApp } from '../context/AppContext';

export function AuthPage() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('otp'); // 'otp' | 'email'
  const [phone, setPhone] = useState('+91 98765 43210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('482910');
  const [email, setEmail] = useState('siva@cinova.stream');
  const [password, setPassword] = useState('••••••••••••');
  const [fullName, setFullName] = useState('Siva Prasad');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'otp' && !otpSent) {
      setOtpSent(true);
      return;
    }
    login({ email, phone, name: fullName });
    navigate('/profiles');
  };

  return (
    <div className="relative min-h-screen bg-[#06070B] grid grid-cols-1 lg:grid-cols-2 overflow-hidden">
      {/* Left Cinematic Visual Showcase */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
        <img
          src="/media/hero-obsidian-crown.jpg"
          alt="CINOVA Originals"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06070B]/80 via-[#06070B]/60 to-[#06070B]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070B] via-transparent to-[#06070B]/80" />

        <div className="relative z-10 flex items-center gap-3">
          <span className="rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 text-xs font-bold tracking-widest text-white uppercase">
            4K DOLBY VISION • LIVE SPORTS • ORIGINALS
          </span>
        </div>

        <div className="relative z-10 space-y-5 max-w-lg">
          <h1 className="font-display text-5xl font-black text-white leading-[1.05]">
            Unlimited cinema, series &amp; <span className="cinova-gradient-text">live arenas.</span>
          </h1>
          <p className="text-base text-slate-300 leading-relaxed">
            Experience Netflix-level discovery paired with Disney+ Hotstar live sports, regional audio tracks, and offline 4K downloads—all inside CINOVA.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { stat: '4K 60fps', label: 'Live Cricket & HDR' },
              { stat: '7+ Langs', label: 'Dolby Atmos Audio' },
              { stat: '4 Screens', label: 'Simultaneous Play' },
            ].map((item) => (
              <div
                key={item.stat}
                className="rounded-2xl bg-black/50 backdrop-blur-md border border-white/10 p-3.5"
              >
                <p className="font-display text-lg font-extrabold text-white">{item.stat}</p>
                <p className="text-[11px] text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          CINOVA Streaming Platform • Full-Stack &amp; System Design Showcase
        </p>
      </div>

      {/* Right Glass Auth Panel */}
      <div className="relative flex items-center justify-center p-6 sm:p-12">
        <div className="pointer-events-none absolute top-1/4 right-1/4 h-80 w-80 rounded-full bg-[#7C2AE8]/15 blur-[120px]" />

        <div className="relative z-10 w-full max-w-md glass-panel cinova-border-gradient rounded-3xl p-7 sm:p-9 space-y-6 shadow-2xl">
          <div className="flex flex-col items-center text-center space-y-3">
            <img
              src={cinovaVerticalLogo}
              alt="CINOVA — Stories. Stars. Streaming."
              className="h-28 w-auto rounded-2xl object-contain"
            />
            <div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                Sign in to CINOVA
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Continue watching across TV, Web &amp; Mobile
              </p>
            </div>
          </div>

          {/* Hotstar OTP vs Netflix Email Toggle */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#0A0D16] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setOtpSent(false);
              }}
              className={`rounded-xl py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'otp'
                  ? 'cinova-gradient-bg text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Phone className="h-3.5 w-3.5" />
              Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => setMode('email')}
              className={`rounded-xl py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mode === 'email'
                  ? 'cinova-gradient-bg text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mail className="h-3.5 w-3.5" />
              Email Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'otp' ? (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                {otpSent && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                      <KeyRound className="h-3.5 w-3.5" />
                      Enter 6-digit OTP (Demo pre-filled)
                    </label>
                    <input
                      type="text"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="w-full rounded-xl bg-[#0A0D16] border border-emerald-400/40 px-4 py-3 text-center font-mono text-lg tracking-[0.4em] text-white outline-none"
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Display Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full cinova-gradient-bg cinova-glow rounded-xl py-3.5 font-display text-sm font-bold text-white inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
            >
              {mode === 'otp' && !otpSent ? 'Get OTP' : 'Continue to Profiles'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 pt-1">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            JWT + Refresh Token ready • Demo UI signs in instantly
          </div>
        </div>
      </div>
    </div>
  );
}
