import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Eye,
  EyeOff,
  Play,
  Smartphone,
} from 'lucide-react';
import { AuthSplitLayout } from '../components/AuthSplitLayout';
import { SUBSCRIPTION_PLANS } from '../data/catalog';
import { useApp } from '../context/AppContext';

const STEPS = [
  { num: 1, label: 'Account' },
  { num: 2, label: 'Plan' },
  { num: 3, label: 'Payment' },
  { num: 4, label: 'Confirm' },
];

export function SignupPage() {
  const { completeSignup } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  // Step 1: Account
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [stepError, setStepError] = useState('');

  // Step 2: Plan
  const [billingCycle, setBillingCycle] = useState('annual');
  const [selectedPlanId, setSelectedPlanId] = useState('super');

  // Step 3: Payment
  const [paymentTab, setPaymentTab] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  // Step 4: Receipt
  const [confirmation, setConfirmation] = useState(null);

  const selectedPlan = useMemo(
    () =>
      SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) ||
      SUBSCRIPTION_PLANS[1],
    [selectedPlanId]
  );

  const selectedPrice =
    billingCycle === 'annual'
      ? selectedPlan.annualPrice
      : selectedPlan.monthlyPrice;

  const passwordScore = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  const handleStep1Next = (e) => {
    e.preventDefault();
    setStepError('');
    if (!email.trim() || !email.includes('@')) {
      setStepError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setStepError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setStepError('Passwords do not match.');
      return;
    }
    if (!cardHolder.trim()) {
      setCardHolder((name.trim() || email.split('@')[0]).toUpperCase());
    }
    setStep(2);
  };

  const handleStep3Pay = (e) => {
    e.preventDefault();
    setStepError('');

    let paymentMethod;
    if (paymentTab === 'upi') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setStepError('Enter a valid UPI ID (e.g. name@okhdfcbank).');
        return;
      }
      paymentMethod = {
        type: 'upi',
        label: 'UPI AutoPay',
        detail: upiId.trim(),
        brand: 'UPI',
      };
    } else {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12) {
        setStepError('Enter a valid card number (at least 12 digits).');
        return;
      }
      const last4 = digits.slice(-4);
      const brand = digits.startsWith('5')
        ? 'MASTERCARD'
        : digits.startsWith('6')
        ? 'RUPAY'
        : 'VISA';
      paymentMethod = {
        type: 'card',
        label: `${brand} Card`,
        detail: `•••• •••• •••• ${last4}`,
        holder: (cardHolder || name || 'CINOVA MEMBER').toUpperCase(),
        expiry: cardExpiry || '12/29',
        brand,
      };
    }

    const receipt = completeSignup({
      name,
      email,
      planId: selectedPlanId,
      billingCycle,
      paymentMethod,
    });
    setConfirmation({ ...receipt, paymentMethod });
    setStep(4);
  };

  const desktopStepper = (
    <div className="flex items-center gap-2">
      {STEPS.map((s, idx) => {
        const done = step > s.num;
        const current = step === s.num;
        return (
          <div key={s.num} className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-medium transition-all ${
                  done
                    ? 'bg-emerald-500 text-white'
                    : current
                    ? 'cinova-gradient-bg text-white'
                    : 'bg-white/[0.08] text-slate-400'
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : s.num}
              </span>
              <span
                className={`text-xs ${
                  current
                    ? 'text-white font-medium'
                    : done
                    ? 'text-emerald-300'
                    : 'text-slate-500'
                }`}
              >
                {s.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className={`h-[1px] w-5 ${
                  done ? 'bg-emerald-500/60' : 'bg-white/12'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );

  const mobileProgress = (
    <div className="relative z-10 px-4 pb-2.5 flex items-center gap-1.5">
      {STEPS.map((s) => (
        <div
          key={s.num}
          className={`h-1 flex-1 rounded-full transition-all ${
            step >= s.num ? 'cinova-gradient-bg' : 'bg-white/15'
          }`}
        />
      ))}
    </div>
  );

  return (
    <AuthSplitLayout
      slideIndex={step - 1}
      headerCenter={desktopStepper}
      mobileProgress={mobileProgress}
      topRightAction={
        step < 4 ? (
          <Link
            to="/login"
            className="rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors"
          >
            Sign In
          </Link>
        ) : null
      }
    >
      <AnimatePresence mode="wait">
        {/* STEP 1: ACCOUNT (EMAIL & PASSWORD) */}
        {step === 1 && (
          <motion.form
            key="step-1"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleStep1Next}
            className="w-full max-w-[400px] space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs text-slate-400">Step 1 of 4</p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Create your account
              </h1>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Siva Prasad"
                  className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@cinova.stream"
                  className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] pl-4 pr-11 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {password && (
                  <div className="grid grid-cols-4 gap-1.5 pt-1">
                    {[1, 2, 3, 4].map((lvl) => (
                      <div
                        key={lvl}
                        className={`h-1 rounded-full ${
                          passwordScore >= lvl
                            ? passwordScore >= 3
                              ? 'bg-emerald-400'
                              : 'bg-amber-400'
                            : 'bg-white/10'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-300 block">
                  Confirm password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                />
              </div>
            </div>

            {stepError && (
              <p className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-300">
                {stepError}
              </p>
            )}

            <button
              type="submit"
              className="w-full cinova-gradient-bg cinova-glow rounded-xl py-3 text-sm font-medium text-white inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
            >
              Continue to plans
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-center text-xs text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-white font-medium hover:underline">
                Sign in
              </Link>
            </p>
          </motion.form>
        )}

        {/* STEP 2: SELECT PLAN */}
        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-[480px] space-y-4"
          >
            <div className="flex items-end justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs text-slate-400">Step 2 of 4</p>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                  Choose your plan
                </h1>
              </div>

              <div className="inline-flex items-center p-1 rounded-xl bg-white/[0.05] border border-white/10">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3 py-1 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                    billingCycle === 'annual'
                      ? 'cinova-gradient-bg text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Annual -33%
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {SUBSCRIPTION_PLANS.map((plan) => {
                const active = selectedPlanId === plan.id;
                const price =
                  billingCycle === 'annual'
                    ? plan.annualPrice
                    : plan.monthlyPrice;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`w-full text-left rounded-2xl p-4 transition-all cursor-pointer ${
                      active
                        ? 'bg-white/[0.07] cinova-border-gradient'
                        : 'bg-white/[0.03] border border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 h-4 w-4 rounded-full border flex items-center justify-center shrink-0 ${
                            active
                              ? 'cinova-gradient-bg border-transparent text-white'
                              : 'border-white/25'
                          }`}
                        >
                          {active && <Check className="h-2.5 w-2.5" />}
                        </span>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-base font-medium text-white">
                              {plan.name}
                            </span>
                            {plan.id === 'super' && (
                              <span className="rounded-full bg-[#E11D74]/20 border border-[#E11D74]/40 px-2 py-0.5 text-[10px] text-rose-200">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">
                            {plan.features.resolution} • {plan.features.devices} • {plan.features.audio}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-display text-xl font-semibold text-white">
                          ₹{price}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          /{billingCycle === 'annual' ? 'yr' : 'mo'}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStepError('');
                  setStep(1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/12 px-4 py-3 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <button
                type="button"
                onClick={() => {
                  setStepError('');
                  setStep(3);
                }}
                className="flex-1 cinova-gradient-bg cinova-glow inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-medium text-white hover:brightness-110 transition-all cursor-pointer"
              >
                Continue to payment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: SETUP PAYMENT */}
        {step === 3 && (
          <motion.form
            key="step-3"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleStep3Pay}
            className="w-full max-w-[440px] space-y-4"
          >
            <div className="space-y-0.5">
              <p className="text-xs text-slate-400">Step 3 of 4</p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                Set up payment
              </h1>
            </div>

            {/* Compact Plan Summary Bar */}
            <div className="rounded-xl bg-white/[0.04] border border-white/10 px-4 py-3 flex items-center justify-between text-xs">
              <div>
                <p className="text-white font-medium">
                  CINOVA {selectedPlan.name} ({billingCycle === 'annual' ? 'Annual' : 'Monthly'})
                </p>
                <p className="text-slate-400 mt-0.5">
                  ₹{selectedPrice} / {billingCycle === 'annual' ? 'year' : 'month'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-[#38BDF8] hover:text-white font-medium cursor-pointer"
              >
                Change
              </button>
            </div>

            {/* Card vs UPI Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-white/[0.04] border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setPaymentTab('card');
                  setStepError('');
                }}
                className={`rounded-lg py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  paymentTab === 'card'
                    ? 'cinova-gradient-bg text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CreditCard className="h-3.5 w-3.5" />
                Card
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaymentTab('upi');
                  setStepError('');
                }}
                className={`rounded-lg py-2 text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  paymentTab === 'upi'
                    ? 'cinova-gradient-bg text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                UPI AutoPay
              </button>
            </div>

            {paymentTab === 'card' ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    Card number
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4532 1900 4412 8891"
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm font-mono text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    Name on card
                  </label>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="SIVA PRASAD"
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300 block">
                      Expiry
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm font-mono text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-300 block">
                      CVV
                    </label>
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="•••"
                      className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm font-mono text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300 block">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okhdfcbank"
                    className="w-full rounded-xl bg-white/[0.04] border border-white/12 focus:border-[#E11D74] px-4 py-2.5 text-sm font-mono text-white placeholder:text-slate-500 outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['@okhdfcbank', '@okicici', '@ybl', '@paytm'].map((handle) => (
                    <button
                      key={handle}
                      type="button"
                      onClick={() => {
                        const prefix = (
                          upiId.split('@')[0] ||
                          email.split('@')[0] ||
                          'siva'
                        ).replace(/[^a-zA-Z0-9._-]/g, '');
                        setUpiId(`${prefix}${handle}`);
                      }}
                      className="rounded-lg bg-white/[0.05] hover:bg-white/12 border border-white/10 px-2.5 py-1 text-[11px] text-slate-300 cursor-pointer"
                    >
                      {handle}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {stepError && (
              <p className="rounded-xl bg-rose-500/12 border border-rose-500/30 px-3.5 py-2 text-xs text-rose-300">
                {stepError}
              </p>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStepError('');
                  setStep(2);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/12 px-4 py-3 text-xs font-medium text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <button
                type="submit"
                className="flex-1 cinova-gradient-bg cinova-glow rounded-xl py-3 text-sm font-medium text-white inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
              >
                Pay ₹{selectedPrice} &amp; start
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.form>
        )}

        {/* STEP 4: CONFIRMATION */}
        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28 }}
            className="w-full max-w-[420px] text-center space-y-5"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="mx-auto h-16 w-16 rounded-full cinova-gradient-bg cinova-glow flex items-center justify-center"
            >
              <Check className="h-8 w-8 text-white stroke-[2.5]" />
            </motion.div>

            <div className="space-y-1">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                You&apos;re all set
              </h1>
              <p className="text-sm text-slate-400">
                Your CINOVA membership is active and ready to stream.
              </p>
            </div>

            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Email</span>
                <span className="text-white truncate">{email}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Plan</span>
                <span className="text-white">
                  CINOVA {selectedPlan.name} ({billingCycle === 'annual' ? 'Annual' : 'Monthly'})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Payment</span>
                <span className="font-mono text-slate-200">
                  {confirmation?.paymentMethod?.detail}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-400">Invoice</span>
                <span className="font-mono text-emerald-300">
                  {confirmation?.invoiceId}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-white/10 text-sm">
                <span className="text-slate-400">Paid</span>
                <span className="font-medium text-white">
                  ₹{confirmation?.amount || selectedPrice}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex-1 cinova-gradient-bg cinova-glow rounded-xl py-3 text-sm font-medium text-white inline-flex items-center justify-center gap-2 hover:brightness-110 transition-all cursor-pointer"
              >
                <Play className="h-4 w-4 fill-white" />
                Start watching
              </button>
              <button
                type="button"
                onClick={() => navigate('/profiles')}
                className="rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/12 py-3 px-4 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                Profiles
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthSplitLayout>
  );
}
