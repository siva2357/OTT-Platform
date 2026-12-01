import { useState } from 'react';
import { Check, Crown, MonitorSmartphone, ShieldCheck, Sparkles, Tv } from 'lucide-react';
import { SUBSCRIPTION_PLANS } from '../data/catalog';
import { useApp } from '../context/AppContext';

const FEATURE_ROWS = [
  { key: 'devices', label: 'Concurrent Devices' },
  { key: 'resolution', label: 'Max Video Quality' },
  { key: 'audio', label: 'Audio Experience' },
  { key: 'ads', label: 'Ad Experience' },
  { key: 'liveSports', label: 'Live Sports & Cricket' },
  { key: 'downloads', label: 'Offline Downloads' },
];

export function PlansPage() {
  const { user, updatePlan } = useApp();
  const [billing, setBilling] = useState(user.billingCycle || 'annual');
  const [selectedId, setSelectedId] = useState(user.planId || 'super');

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedId) || SUBSCRIPTION_PLANS[1];

  const displayPrice = (plan) =>
    billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;

  return (
    <div className="min-h-screen px-4 md:px-10 pt-20 md:pt-10 pb-28 md:pb-16 max-w-6xl mx-auto space-y-10">
      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/35 px-3.5 py-1 text-xs font-bold tracking-widest text-amber-300 uppercase">
          <Crown className="h-3.5 w-3.5" />
          CINOVA MEMBERSHIP
        </span>
        <h1 className="font-display text-3xl sm:text-5xl font-black text-white tracking-tight">
          Upgrade to <span className="cinova-gradient-text">4K Cinema &amp; Live Sports</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Cancel anytime. Instant multi-device access across Smart TVs, Laptops, Tablets &amp; Mobile.
        </p>

        {/* Monthly / Annual Billing Pill */}
        <div className="inline-flex items-center p-1.5 rounded-2xl bg-[#111522] border border-white/10">
          <button
            type="button"
            onClick={() => setBilling('monthly')}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              billing === 'monthly'
                ? 'bg-white text-black shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setBilling('annual')}
            className={`px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              billing === 'annual'
                ? 'cinova-gradient-bg text-white shadow-lg'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Annual
            <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10px] text-amber-300">
              SAVE 33%
            </span>
          </button>
        </div>
      </div>

      {/* 3 Tier Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isSelected = selectedId === plan.id;
          const isCurrent = user.planId === plan.id && user.billingCycle === billing;
          return (
            <div
              key={plan.id}
              onClick={() => setSelectedId(plan.id)}
              className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                isSelected
                  ? 'bg-[#141828] cinova-border-gradient shadow-[0_0_50px_rgba(225,29,116,0.22)] -translate-y-1'
                  : 'bg-[#0E111B] border border-white/10 hover:border-white/25'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="font-display text-xl font-extrabold text-white">
                    {plan.name}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full cinova-gradient-bg px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-400">{plan.tagline}</p>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-black text-white">
                    ₹{displayPrice(plan)}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    / {billing === 'annual' ? 'year' : 'month'}
                  </span>
                </div>

                <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                  {FEATURE_ROWS.map((row) => (
                    <li key={row.key} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <Check
                        className="h-4 w-4 shrink-0 mt-0.5"
                        style={{ color: plan.accent }}
                      />
                      <span className="text-slate-200">{plan.features[row.key]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(plan.id);
                    updatePlan(plan.id, billing);
                  }}
                  className={`w-full rounded-xl py-3 font-display text-sm font-bold transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                      : isSelected
                      ? 'cinova-gradient-bg text-white shadow-lg hover:brightness-110'
                      : 'bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  {isCurrent ? 'Current Active Plan' : `Activate ${plan.name}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Hotstar-style Feature Comparison Table */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-white">
            Compare Plans Side by Side
          </h2>
          <div className="hidden sm:flex items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Tv className="h-3.5 w-3.5 text-[#38BDF8]" /> 4K Smart TV Ready
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MonitorSmartphone className="h-3.5 w-3.5 text-[#FF4D6D]" /> Seamless Sync
            </span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 bg-white/[0.02]">
                <th className="py-3.5 px-6 font-semibold">Feature</th>
                {SUBSCRIPTION_PLANS.map((p) => (
                  <th
                    key={p.id}
                    className={`py-3.5 px-5 font-display font-bold ${
                      selectedId === p.id ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {FEATURE_ROWS.map((row) => (
                <tr key={row.key} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-6 font-medium text-slate-300">{row.label}</td>
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <td
                      key={`${row.key}-${p.id}`}
                      className={`py-3.5 px-5 ${
                        selectedId === p.id
                          ? 'text-white font-semibold bg-white/[0.03]'
                          : 'text-slate-400'
                      }`}
                    >
                      {p.features[row.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Checkout Assurance Bar */}
      <div className="glass-panel cinova-border-gradient rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-white">
              Selected: CINOVA {selectedPlan.name} — ₹{displayPrice(selectedPlan)} /{' '}
              {billing === 'annual' ? 'year' : 'month'}
            </p>
            <p className="text-xs text-slate-400">
              UPI, Cards &amp; NetBanking supported • Instant DRM activation across devices
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => updatePlan(selectedPlan.id, billing)}
          className="w-full sm:w-auto cinova-gradient-bg cinova-glow rounded-xl px-6 py-3 font-display text-sm font-bold text-white inline-flex items-center justify-center gap-2 hover:brightness-110 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Continue with {selectedPlan.name}
        </button>
      </div>
    </div>
  );
}
