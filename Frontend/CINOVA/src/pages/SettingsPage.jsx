import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CreditCard,
  MonitorSmartphone,
  Settings as SettingsIcon,
  ShieldCheck,
  Sliders,
  UserCog,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProfileSettingsTab } from '../components/settings/ProfileSettingsTab';
import { BillingSettingsTab } from '../components/settings/BillingSettingsTab';
import { SecuritySettingsTab } from '../components/settings/SecuritySettingsTab';
import {
  DevicesSettingsTab,
  PlaybackSettingsTab,
} from '../components/settings/DevicesAndPlaybackTab';

const TABS = [
  {
    id: 'profile',
    label: 'Profile & Account',
    desc: 'Identity, languages & household profiles',
    icon: UserCog,
  },
  {
    id: 'billing',
    label: 'Payment & Billing',
    desc: 'Plans, UPI/Cards & GST invoices',
    icon: CreditCard,
  },
  {
    id: 'security',
    label: 'Security & Password',
    desc: 'Change password, 2FA & privacy',
    icon: ShieldCheck,
  },
  {
    id: 'devices',
    label: 'Devices & Sessions',
    desc: 'Manage logged-in TVs & mobiles',
    icon: MonitorSmartphone,
  },
  {
    id: 'playback',
    label: 'Playback & Alerts',
    desc: '4K ABR, subtitles & notifications',
    icon: Sliders,
  },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, security, activeDevices } = useApp();

  const paramTab = searchParams.get('tab');
  const activeTab = TABS.some((t) => t.id === paramTab) ? paramTab : 'profile';

  const selectTab = (tabId) => {
    setSearchParams({ tab: tabId }, { replace: true });
  };

  return (
    <div className="min-h-screen px-4 md:px-10 pt-20 md:pt-8 pb-24 md:pb-16 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl cinova-gradient-bg cinova-glow flex items-center justify-center shrink-0">
            <SettingsIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-black text-white tracking-tight">
              Account Settings
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Manage your CINOVA profile, payment methods, password, 2FA security &amp; connected devices
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full bg-white/[0.06] border border-white/10 px-3 py-1.5 font-semibold text-slate-200 uppercase">
            {user.planId} Plan
          </span>
          <span
            className={`rounded-full px-3 py-1.5 font-bold ${
              security.twoFactorEnabled
                ? 'bg-emerald-500/15 border border-emerald-400/35 text-emerald-300'
                : 'bg-amber-500/15 border border-amber-400/35 text-amber-300'
            }`}
          >
            {security.twoFactorEnabled ? '2FA Protected' : '2FA Off'}
          </span>
        </div>
      </header>

      {/* Main Split Layout: Sticky Settings Sub-Nav + Active Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Column (Horizontal scroll on mobile/tablet) */}
        <aside className="lg:col-span-3 lg:sticky lg:top-8 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1">
          {TABS.map(({ id, label, desc, icon: Icon }) => {
            const active = activeTab === id;
            const badge =
              id === 'devices'
                ? `${activeDevices.length}`
                : id === 'security' && security.twoFactorEnabled
                ? '2FA'
                : null;

            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-all shrink-0 lg:w-full cursor-pointer border ${
                  active
                    ? 'bg-[#15192B] border-[#E11D74]/55 text-white shadow-[0_10px_30px_rgba(225,29,74,0.16)]'
                    : 'bg-white/[0.03] border-white/8 text-slate-400 hover:text-white hover:bg-white/[0.07]'
                }`}
              >
                {active && (
                  <span className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 h-7 w-1 rounded-r-full cinova-gradient-bg" />
                )}
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    active
                      ? 'cinova-gradient-bg text-white'
                      : 'bg-white/[0.06] text-slate-300 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-sm font-bold truncate">{label}</p>
                    {badge && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          active
                            ? 'bg-white/15 text-white'
                            : 'bg-white/[0.08] text-slate-300'
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </div>
                  <p className="hidden lg:block text-[11px] text-slate-400 truncate mt-0.5">
                    {desc}
                  </p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Active Panel */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="lg:col-span-9"
        >
          {activeTab === 'profile' && <ProfileSettingsTab />}
          {activeTab === 'billing' && <BillingSettingsTab />}
          {activeTab === 'security' && <SecuritySettingsTab />}
          {activeTab === 'devices' && <DevicesSettingsTab />}
          {activeTab === 'playback' && <PlaybackSettingsTab />}
        </motion.div>
      </div>
    </div>
  );
}
