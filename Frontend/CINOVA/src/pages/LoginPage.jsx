import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login, showToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('siva@cinova.stream');
  const [password, setPassword] = useState('Cinova@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [resetSent, setResetSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    login({ email: email.trim() });
    navigate('/profiles');
  };

  const handleForgotPassword = () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Enter your email address first to reset your password.');
      return;
    }
    setError('');
    setResetSent(true);
    showToast(`Reset link sent to ${email.trim()}`, 'success');
  };

  return (
    <AuthSplitLayout
      topRightAction={
        <Link
          to="/signup"
          className="rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors"
        >
          Sign Up
        </Link>
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-[390px] space-y-6"
      >
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Sign in
          </h1>
          <p className="text-sm text-slate-400">
            Enter your email and password to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-email"
              className="text-xs font-medium text-slate-300 block"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] focus:bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="text-xs font-medium text-slate-300 block"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] focus:bg-white/[0.06] pl-4 pr-11 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}

          {resetSent && (
            <p className="rounded-xl bg-emerald-500/12 border border-emerald-400/30 px-3.5 py-2 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Password reset link sent to {email}.
            </p>
          )}

          <div className="flex items-center justify-between text-xs pt-0.5">
            <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#E11D74] rounded"
              />
              Remember me
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full cinova-gradient-bg cinova-glow rounded-xl py-3 text-sm font-medium text-white inline-flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 pt-2 border-t border-white/10">
          New to CINOVA?{' '}
          <Link
            to="/signup"
            className="text-white font-medium hover:underline decoration-[#FF2A4B] underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </AuthSplitLayout>
  );
}
