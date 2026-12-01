import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../../data/catalog';

export function BillingSettingsTab() {
  const {
    user,
    autoRenew,
    toggleAutoRenew,
    paymentMethods,
    addPaymentMethod,
    setDefaultPaymentMethod,
    removePaymentMethod,
    billingHistory,
    showToast,
  } = useApp();

  const navigate = useNavigate();
  const [showAddModal, setShowAddModal] = useState(false);
  const [methodTab, setMethodTab] = useState('card'); // 'card' | 'upi'
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState(user.name.toUpperCase());
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [makeDefault, setMakeDefault] = useState(true);

  const currentPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === user.planId) || SUBSCRIPTION_PLANS[1];
  const activePrice =
    user.billingCycle === 'annual'
      ? currentPlan.annualPrice
      : currentPlan.monthlyPrice;

  const formatCardDisplay = (raw) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim() || '4532 •••• •••• 8891';
  };

  const handleAddMethod = (e) => {
    e.preventDefault();
    if (methodTab === 'upi') {
      if (!upiId.includes('@')) {
        showToast('Enter a valid UPI ID (e.g., name@okaxis)');
        return;
      }
      addPaymentMethod({
        type: 'upi',
        label: 'UPI AutoPay',
        detail: upiId.trim(),
        brand: 'UPI',
        makeDefault,
      });
    } else {
      const digits = cardNumber.replace(/\D/g, '');
      const last4 = digits.slice(-4) || '8891';
      const brand = digits.startsWith('5')
        ? 'MASTERCARD'
        : digits.startsWith('6')
        ? 'RUPAY'
        : 'VISA';
      addPaymentMethod({
        type: 'card',
        label: `${brand} Card`,
        detail: `•••• •••• •••• ${last4}`,
        holder: cardHolder.trim() || user.name.toUpperCase(),
        expiry: cardExpiry.trim() || '12/29',
        brand,
        makeDefault,
      });
    }
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setUpiId('');
    setShowAddModal(false);
  };

  const handleDownloadInvoice = (inv) => {
    const receipt = [
      '==========================================',
      '           CINOVA STREAMING INC.          ',
      '       STORIES. STARS. STREAMING.         ',
      '==========================================',
      `Invoice ID   : ${inv.id}`,
      `Date         : ${inv.date}`,
      `Customer     : ${user.name} (${user.email})`,
      `Plan         : ${inv.plan}`,
      `Payment Mode : ${inv.method}`,
      `Status       : ${inv.status}`,
      '------------------------------------------',
      `Subtotal     : INR ${(inv.amount / 1.18).toFixed(2)}`,
      `GST (18%)    : INR ${(inv.amount - inv.amount / 1.18).toFixed(2)}`,
      `Total Paid   : INR ${inv.amount}.00`,
      '==========================================',
    ].join('\n');

    const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.id}-CINOVA-Receipt.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Downloaded GST Invoice ${inv.id}`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* Active Subscription Plan Card */}
      <div className="relative rounded-3xl overflow-hidden bg-[#101423] cinova-border-gradient p-6 sm:p-7">
        <div className="pointer-events-none absolute -top-20 -right-20 h-60 w-60 rounded-full bg-[#E11D74]/20 blur-[90px]" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-400/35 px-3 py-1 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
                <Crown className="h-3.5 w-3.5" />
                CINOVA {currentPlan.name.toUpperCase()}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  autoRenew
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                }`}
              >
                {autoRenew ? 'Auto-Renew Active' : 'Auto-Renew Paused'}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-black text-white">
              ₹{activePrice}{' '}
              <span className="text-sm font-medium text-slate-400">
                / {user.billingCycle === 'annual' ? 'year' : 'month'}
              </span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300">
              {currentPlan.features.resolution} • {currentPlan.features.devices} • Next billing on{' '}
              <span className="text-white font-semibold">{user.nextBillingDate}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate('/plans')}
              className="cinova-gradient-bg cinova-glow rounded-xl px-5 py-3 font-display text-xs sm:text-sm font-bold text-white hover:brightness-110 transition-all cursor-pointer"
            >
              Change / Upgrade Plan
            </button>
            <button
              type="button"
              onClick={toggleAutoRenew}
              className="rounded-xl bg-white/8 hover:bg-white/15 border border-white/15 px-4 py-3 text-xs sm:text-sm font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              {autoRenew ? 'Pause Auto-Renew' : 'Resume Auto-Renew'}
            </button>
          </div>
        </div>
      </div>

      {/* Saved Payment Methods */}
      <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#FF4D6D]" />
              Saved Payment Methods
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              PCI-DSS tokenized cards &amp; NPCI UPI AutoPay mandates
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white text-black hover:bg-slate-200 px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer w-fit"
          >
            <Plus className="h-4 w-4" />
            Add Payment Method
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paymentMethods.map((pm) => (
            <div
              key={pm.id}
              className={`rounded-2xl p-4 border transition-all flex flex-col justify-between gap-4 ${
                pm.isDefault
                  ? 'bg-gradient-to-br from-[#171C2E] to-[#111524] border-[#E11D74]/55 shadow-[0_0_30px_rgba(225,29,74,0.14)]'
                  : 'bg-white/[0.03] border-white/10 hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-white shrink-0">
                    {pm.type === 'upi' ? (
                      <Smartphone className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <CreditCard className="h-5 w-5 text-[#38BDF8]" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display text-sm font-bold text-white">
                        {pm.label}
                      </p>
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-extrabold text-slate-200">
                        {pm.brand}
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-300 mt-0.5">
                      {pm.detail}
                    </p>
                    {pm.expiry && (
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Expires {pm.expiry}
                      </p>
                    )}
                  </div>
                </div>

                {pm.isDefault && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shrink-0">
                    <Star className="h-3 w-3 fill-emerald-300" />
                    Default
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/8">
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Tokenized &amp; Verified
                </span>

                <div className="flex items-center gap-2">
                  {!pm.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultPaymentMethod(pm.id)}
                      className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
                    >
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removePaymentMethod(pm.id)}
                    className="h-7 w-7 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 flex items-center justify-center text-rose-300 cursor-pointer"
                    title="Remove payment method"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Billing History & GST Invoices */}
      <div className="glass-panel rounded-3xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#38BDF8]" />
            Billing History &amp; GST Invoices
          </h3>
          <span className="text-xs text-slate-400">
            {billingHistory.length} Transactions
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/10 text-slate-400 bg-white/[0.02]">
                <th className="py-3.5 px-6 font-semibold">Invoice</th>
                <th className="py-3.5 px-4 font-semibold">Date</th>
                <th className="py-3.5 px-4 font-semibold">Plan</th>
                <th className="py-3.5 px-4 font-semibold">Method</th>
                <th className="py-3.5 px-4 font-semibold">Amount</th>
                <th className="py-3.5 px-6 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {billingHistory.map((inv) => (
                <tr key={inv.id} className="hover:bg-white/[0.02]">
                  <td className="py-3.5 px-6 font-mono text-xs text-slate-200">
                    {inv.id}
                  </td>
                  <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                    {inv.date}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-white">{inv.plan}</td>
                  <td className="py-3.5 px-4 text-slate-400">{inv.method}</td>
                  <td className="py-3.5 px-4 font-display font-bold text-white whitespace-nowrap">
                    ₹{inv.amount}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => handleDownloadInvoice(inv)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.07] hover:bg-white/15 border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5 text-[#38BDF8]" />
                      Invoice
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Payment Method Modal with Live Card Preview */}
      {showAddModal && (
        <div
          onClick={() => setShowAddModal(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleAddMethod}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg glass-panel cinova-border-gradient rounded-3xl p-6 sm:p-7 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-extrabold text-white">
                Add Payment Method
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Card vs UPI Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#0A0D16] border border-white/10">
              <button
                type="button"
                onClick={() => setMethodTab('card')}
                className={`rounded-xl py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  methodTab === 'card'
                    ? 'cinova-gradient-bg text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CreditCard className="h-3.5 w-3.5" />
                Credit / Debit Card
              </button>
              <button
                type="button"
                onClick={() => setMethodTab('upi')}
                className={`rounded-xl py-2 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                  methodTab === 'upi'
                    ? 'cinova-gradient-bg text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                UPI AutoPay
              </button>
            </div>

            {methodTab === 'card' ? (
              <div className="space-y-4">
                {/* Live Glowing CINOVA Virtual Card Preview */}
                <div className="relative h-44 rounded-2xl p-5 flex flex-col justify-between overflow-hidden cinova-gradient-bg shadow-xl">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.28),transparent_55%)]" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-display text-xs font-black tracking-[0.25em] text-white/90">
                      CINOVA PAY
                    </span>
                    <span className="rounded-md bg-black/30 px-2 py-0.5 text-[10px] font-extrabold text-white">
                      {cardNumber.startsWith('5')
                        ? 'MASTERCARD'
                        : cardNumber.startsWith('6')
                        ? 'RUPAY'
                        : 'VISA'}
                    </span>
                  </div>
                  <p className="relative z-10 font-mono text-lg sm:text-xl font-bold tracking-[0.16em] text-white">
                    {formatCardDisplay(cardNumber)}
                  </p>
                  <div className="relative z-10 flex items-end justify-between text-xs text-white/90">
                    <div>
                      <span className="block text-[9px] uppercase tracking-widest opacity-75">
                        Card Holder
                      </span>
                      <span className="font-semibold">
                        {cardHolder || 'SIVA PRASAD'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[9px] uppercase tracking-widest opacity-75">
                        Expires
                      </span>
                      <span className="font-mono font-semibold">
                        {cardExpiry || '12/29'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="Card Number (e.g. 4532 1900 4412 8891)"
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm font-mono text-white outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                    placeholder="Name on Card"
                    className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm text-white outline-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm font-mono text-white outline-none"
                    />
                    <input
                      type="password"
                      required
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="CVV"
                      className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm font-mono text-white outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Link your GPay, PhonePe, Paytm, or BHIM UPI ID for seamless 1-tap renewal.
                </p>
                <input
                  type="text"
                  required
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okhdfcbank"
                  className="w-full rounded-xl bg-[#0A0D16] border border-white/15 focus:border-[#E11D74] px-4 py-3 text-sm font-mono text-white outline-none"
                />
              </div>
            )}

            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={makeDefault}
                onChange={(e) => setMakeDefault(e.target.checked)}
                className="h-4 w-4 accent-[#E11D74]"
              />
              Set as default payment method for renewals
            </label>

            <div className="flex items-center justify-between pt-2 gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                256-bit Encrypted
              </span>
              <button
                type="submit"
                className="cinova-gradient-bg rounded-xl px-6 py-3 font-display text-sm font-bold text-white shadow-lg hover:brightness-110 cursor-pointer"
              >
                Save Payment Method
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
