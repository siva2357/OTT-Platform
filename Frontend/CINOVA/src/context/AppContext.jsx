import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PROFILES } from '../data/catalog';
import { ottService } from '../services/ottService';

const STORAGE_KEY = 'cinova_ott_state_v1';

const DEFAULT_PERSISTED_STATE = {
  isAuthenticated: true, // Start ready to explore immediately; user can sign out / test Auth anytime
  user: {
    name: 'Siva Prasad',
    email: 'siva@cinova.stream',
    phone: '+91 98765 43210',
    region: 'India (IST)',
    preferredLanguages: ['English', 'Hindi', 'Telugu'],
    planId: 'super',
    billingCycle: 'annual',
    memberSince: 'Nov 2025',
    nextBillingDate: '12 Nov 2026',
  },
  autoRenew: true,
  paymentMethods: [
    {
      id: 'pm-upi-1',
      type: 'upi',
      label: 'HDFC UPI AutoPay',
      detail: 'siva.prasad@okhdfcbank',
      brand: 'UPI',
      isDefault: true,
      verified: true,
    },
    {
      id: 'pm-card-1',
      type: 'card',
      label: 'Visa Signature',
      detail: '•••• •••• •••• 4242',
      holder: 'SIVA PRASAD',
      expiry: '09/28',
      brand: 'VISA',
      isDefault: false,
      verified: true,
    },
  ],
  billingHistory: [
    {
      id: 'INV-2026-1104',
      date: '12 Nov 2026',
      plan: 'CINOVA Super (Annual)',
      method: 'HDFC UPI AutoPay',
      amount: 2499,
      status: 'Paid',
    },
    {
      id: 'INV-2025-1104',
      date: '12 Nov 2025',
      plan: 'CINOVA Super (Annual)',
      method: 'Visa •••• 4242',
      amount: 2499,
      status: 'Paid',
    },
    {
      id: 'INV-2025-1004',
      date: '12 Oct 2025',
      plan: 'CINOVA Mobile (Monthly)',
      method: 'HDFC UPI AutoPay',
      amount: 149,
      status: 'Paid',
    },
  ],
  security: {
    twoFactorEnabled: true,
    twoFactorMethod: 'Authenticator App',
    loginAlerts: true,
    masterPinEnabled: false,
    personalizationEnabled: true,
    lastPasswordChanged: '42 days ago',
  },
  activeDevices: [
    {
      id: 'dev-web',
      name: 'Chrome on Windows',
      deviceType: 'desktop',
      location: 'Hyderabad, India',
      ip: '103.84.212.19',
      lastActive: 'Active now',
      isCurrent: true,
      profileUsed: 'Siva',
    },
    {
      id: 'dev-tv',
      name: 'Samsung 65" QLED 4K TV',
      deviceType: 'tv',
      location: 'Hyderabad, India',
      ip: '103.84.212.19',
      lastActive: '2 hours ago',
      isCurrent: false,
      profileUsed: 'Living Room TV',
    },
    {
      id: 'dev-mobile',
      name: 'iPhone 16 Pro • CINOVA App',
      deviceType: 'mobile',
      location: 'Bengaluru, India',
      ip: '49.205.118.42',
      lastActive: 'Yesterday',
      isCurrent: false,
      profileUsed: 'Ananya',
    },
  ],
  preferences: {
    defaultQuality: 'Auto (4K HDR)',
    autoPlayNext: true,
    autoPlayPreviews: true,
    dolbyAtmos: true,
    subtitleSize: 'medium',
    subtitleBg: 'translucent',
    notifyReleases: true,
    notifySports: true,
    notifyBilling: true,
  },
  profiles: INITIAL_PROFILES,
  activeProfileId: 'profile-siva',
  watchlist: ['obsidian-crown', 'neon-protocol', 'celestial-drift', 'mumbai-noir'],
  continueWatching: {
    'obsidian-crown': {
      progressPercent: 64,
      currentTime: 2070,
      duration: 3240,
      seasonNumber: 1,
      episodeNumber: 2,
      updatedAt: Date.now() - 1000 * 60 * 35,
    },
    'neon-protocol': {
      progressPercent: 38,
      currentTime: 1160,
      duration: 3060,
      seasonNumber: 1,
      episodeNumber: 1,
      updatedAt: Date.now() - 1000 * 60 * 140,
    },
    'celestial-drift': {
      progressPercent: 78,
      currentTime: 6900,
      duration: 8880,
      seasonNumber: null,
      episodeNumber: null,
      updatedAt: Date.now() - 1000 * 60 * 320,
    },
    'shadow-syndicate': {
      progressPercent: 22,
      currentTime: 1768,
      duration: 8040,
      seasonNumber: null,
      episodeNumber: null,
      updatedAt: Date.now() - 1000 * 60 * 800,
    },
  },
  downloads: [
    {
      titleId: 'obsidian-crown',
      label: 'S1 • E1 Ashes of the Eclipse',
      quality: '1080p HDR',
      sizeMB: 840,
      downloadedAt: 'Yesterday',
    },
    {
      titleId: 'celestial-drift',
      label: 'Full Movie • 4K Ready',
      quality: '4K Dolby Vision',
      sizeMB: 2150,
      downloadedAt: '3 days ago',
    },
    {
      titleId: 'astro-pups',
      label: 'Full Movie • Kids Safe',
      quality: '1080p HD',
      sizeMB: 620,
      downloadedAt: 'Last week',
    },
  ],
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
      user: { ...DEFAULT_PERSISTED_STATE.user, ...(parsed.user || {}) },
      security: { ...DEFAULT_PERSISTED_STATE.security, ...(parsed.security || {}) },
      preferences: { ...DEFAULT_PERSISTED_STATE.preferences, ...(parsed.preferences || {}) },
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [selectedTitle, setSelectedTitle] = useState(null);
  const [activePlayback, setActivePlayback] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const showToast = (message, tone = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  };

  const activeProfile = useMemo(() => {
    return (
      state.profiles.find((p) => p.id === state.activeProfileId) ||
      state.profiles[0]
    );
  }, [state.profiles, state.activeProfileId]);

  const isKidsMode = Boolean(activeProfile?.isKids);

  const selectProfile = (profileId) => {
    const found = state.profiles.find((p) => p.id === profileId);
    if (!found) return;
    setState((prev) => ({ ...prev, activeProfileId: profileId }));
    showToast(`Switched to ${found.name}${found.isKids ? ' (Kids Mode)' : ''}`);
  };

  const toggleKidsModeQuick = () => {
    if (isKidsMode) {
      const adult = state.profiles.find((p) => !p.isKids) || state.profiles[0];
      selectProfile(adult.id);
    } else {
      const kids = state.profiles.find((p) => p.isKids);
      if (kids) selectProfile(kids.id);
    }
  };

  const addProfile = ({ name, isKids = false, isLocked = false }) => {
    const initials = name
      .trim()
      .split(/\s+/)
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const gradients = [
      'from-[#FF2A4B] via-[#E11D74] to-[#7C2AE8]',
      'from-[#2596FF] via-[#6366F1] to-[#A855F7]',
      'from-[#10B981] via-[#06B6D4] to-[#2596FF]',
      'from-[#FF9F1C] via-[#F43F5E] to-[#E11D74]',
    ];
    const newProfile = {
      id: `profile-${Date.now()}`,
      name: name.trim(),
      isKids,
      isLocked,
      avatarBg: gradients[state.profiles.length % gradients.length],
      avatarInitials: initials || 'CN',
      languagePref: isKids ? 'U-Rated Family' : 'English & Hindi',
    };
    setState((prev) => ({
      ...prev,
      profiles: [...prev.profiles, newProfile],
    }));
    showToast(`Profile "${newProfile.name}" created`, 'success');
  };

  const toggleWatchlist = (titleId) => {
    const item = ottService.getTitleById(titleId);
    setState((prev) => {
      const exists = prev.watchlist.includes(titleId);
      const next = exists
        ? prev.watchlist.filter((id) => id !== titleId)
        : [titleId, ...prev.watchlist];
      showToast(
        exists
          ? `Removed "${item?.title || 'Title'}" from Watchlist`
          : `Added "${item?.title || 'Title'}" to Watchlist`,
        exists ? 'info' : 'success'
      );
      return { ...prev, watchlist: next };
    });
  };

  const isInWatchlist = (titleId) => state.watchlist.includes(titleId);

  const openDetails = (titleOrId) => {
    const title =
      typeof titleOrId === 'string'
        ? ottService.getTitleById(titleOrId)
        : titleOrId;
    if (title) setSelectedTitle(title);
  };

  const closeDetails = () => setSelectedTitle(null);

  const startPlayback = (titleOrId, options = {}) => {
    const title =
      typeof titleOrId === 'string'
        ? ottService.getTitleById(titleOrId)
        : titleOrId;
    if (!title) return;
    const saved = state.continueWatching[title.id];
    const seasonNumber =
      options.seasonNumber ??
      saved?.seasonNumber ??
      (title.seasons?.length ? title.seasons[0].seasonNumber : null);
    const episodeNumber =
      options.episodeNumber ??
      saved?.episodeNumber ??
      (title.seasons?.length ? title.seasons[0].episodes[0].episodeNumber : null);

    setSelectedTitle(null);
    setActivePlayback({
      title,
      seasonNumber,
      episodeNumber,
      startTime: options.startTime ?? 0,
    });
  };

  const closePlayback = () => setActivePlayback(null);

  const updateWatchProgress = (titleId, payload) => {
    setState((prev) => ({
      ...prev,
      continueWatching: {
        ...prev.continueWatching,
        [titleId]: {
          ...(prev.continueWatching[titleId] || {}),
          ...payload,
          updatedAt: Date.now(),
        },
      },
    }));
  };

  const removeFromContinueWatching = (titleId) => {
    setState((prev) => {
      const copy = { ...prev.continueWatching };
      delete copy[titleId];
      return { ...prev, continueWatching: copy };
    });
    showToast('Removed from Continue Watching');
  };

  const addDownload = (title, quality = '1080p HDR') => {
    const already = state.downloads.some((d) => d.titleId === title.id);
    if (already) {
      showToast(`"${title.title}" is already in your Downloads`);
      return;
    }
    const sizeMB = quality.includes('4K') ? 2100 : quality.includes('1080') ? 920 : 480;
    const entry = {
      titleId: title.id,
      label: title.type === 'series' ? 'S1 • E1 Downloaded' : 'Full Movie • Offline Ready',
      quality,
      sizeMB,
      downloadedAt: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      downloads: [entry, ...prev.downloads],
    }));
    showToast(`Downloaded "${title.title}" (${quality})`, 'success');
  };

  const removeDownload = (titleId) => {
    setState((prev) => ({
      ...prev,
      downloads: prev.downloads.filter((d) => d.titleId !== titleId),
    }));
    showToast('Download removed from device');
  };

  const updatePlan = (planId, billingCycle) => {
    const cycle = billingCycle || state.user.billingCycle;
    const priceMap = {
      mobile: cycle === 'annual' ? 1199 : 149,
      super: cycle === 'annual' ? 2499 : 299,
      premium: cycle === 'annual' ? 3999 : 499,
    };
    const defaultPm =
      state.paymentMethods.find((m) => m.isDefault) || state.paymentMethods[0];
    const newInvoice = {
      id: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      plan: `CINOVA ${planId.charAt(0).toUpperCase() + planId.slice(1)} (${
        cycle === 'annual' ? 'Annual' : 'Monthly'
      })`,
      method: defaultPm ? defaultPm.label : 'UPI AutoPay',
      amount: priceMap[planId] || 299,
      status: 'Paid',
    };
    setState((prev) => ({
      ...prev,
      autoRenew: true,
      user: {
        ...prev.user,
        planId,
        billingCycle: cycle,
      },
      billingHistory: [newInvoice, ...(prev.billingHistory || [])],
    }));
    showToast(`CINOVA ${planId.toUpperCase()} plan activated!`, 'success');
  };

  const updateAccountProfile = (updates) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, ...updates },
    }));
    showToast('Account profile updated', 'success');
  };

  const updateProfileItem = (profileId, updates) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== profileId) return p;
        const nextName = updates.name ?? p.name;
        const initials = nextName
          .trim()
          .split(/\s+/)
          .map((s) => s[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        return { ...p, ...updates, avatarInitials: initials || p.avatarInitials };
      }),
    }));
    showToast('Viewer profile saved', 'success');
  };

  const deleteProfile = (profileId) => {
    if (state.profiles.length <= 1) {
      showToast('You need at least one active profile');
      return;
    }
    setState((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== profileId);
      const nextActive =
        prev.activeProfileId === profileId ? remaining[0].id : prev.activeProfileId;
      return { ...prev, profiles: remaining, activeProfileId: nextActive };
    });
    showToast('Profile removed');
  };

  const addPaymentMethod = (method) => {
    const newMethod = {
      id: `pm-${Date.now()}`,
      verified: true,
      isDefault: state.paymentMethods.length === 0 || Boolean(method.makeDefault),
      ...method,
    };
    setState((prev) => ({
      ...prev,
      paymentMethods: [
        newMethod,
        ...prev.paymentMethods.map((m) =>
          newMethod.isDefault ? { ...m, isDefault: false } : m
        ),
      ],
    }));
    showToast(`Added ${newMethod.label} as payment method`, 'success');
  };

  const setDefaultPaymentMethod = (id) => {
    setState((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.map((m) => ({
        ...m,
        isDefault: m.id === id,
      })),
    }));
    showToast('Default billing method updated', 'success');
  };

  const removePaymentMethod = (id) => {
    if (state.paymentMethods.length <= 1) {
      showToast('Keep at least one active payment method for your subscription');
      return;
    }
    setState((prev) => {
      const filtered = prev.paymentMethods.filter((m) => m.id !== id);
      if (!filtered.some((m) => m.isDefault) && filtered.length) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return { ...prev, paymentMethods: filtered };
    });
    showToast('Payment method removed');
  };

  const toggleAutoRenew = () => {
    setState((prev) => {
      const next = !prev.autoRenew;
      showToast(
        next ? 'Auto-renew enabled for next cycle' : 'Auto-renew paused — access continues until cycle ends'
      );
      return { ...prev, autoRenew: next };
    });
  };

  const updateSecurity = (updates, toastMsg) => {
    setState((prev) => ({
      ...prev,
      security: { ...prev.security, ...updates },
    }));
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const changePassword = () => {
    setState((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        lastPasswordChanged: 'Just now',
      },
    }));
    showToast('Password changed & session tokens rotated', 'success');
  };

  const revokeDevice = (deviceId) => {
    setState((prev) => ({
      ...prev,
      activeDevices: prev.activeDevices.filter((d) => d.id !== deviceId),
    }));
    showToast('Device signed out & DRM token revoked');
  };

  const revokeAllOtherDevices = () => {
    setState((prev) => ({
      ...prev,
      activeDevices: prev.activeDevices.filter((d) => d.isCurrent),
    }));
    showToast('Signed out of all other devices', 'success');
  };

  const updatePreferences = (updates, toastMsg) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...updates },
    }));
    if (toastMsg) showToast(toastMsg, 'success');
  };

  const login = ({ email, phone, name }) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        email: email || prev.user.email,
        phone: phone || prev.user.phone,
        name: name || prev.user.name,
      },
    }));
    showToast('Welcome back to CINOVA', 'success');
  };

  const completeSignup = ({ name, email, planId, billingCycle, paymentMethod }) => {
    const cycle = billingCycle || 'annual';
    const priceMap = {
      mobile: cycle === 'annual' ? 1199 : 149,
      super: cycle === 'annual' ? 2499 : 299,
      premium: cycle === 'annual' ? 3999 : 499,
    };
    const invoiceId = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`;
    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const nextDate = new Date();
    if (cycle === 'annual') nextDate.setFullYear(nextDate.getFullYear() + 1);
    else nextDate.setMonth(nextDate.getMonth() + 1);
    const nextBillingDate = nextDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const savedPm = {
      id: `pm-${Date.now()}`,
      verified: true,
      isDefault: true,
      ...paymentMethod,
    };

    const invoice = {
      id: invoiceId,
      date: todayStr,
      plan: `CINOVA ${planId.charAt(0).toUpperCase() + planId.slice(1)} (${
        cycle === 'annual' ? 'Annual' : 'Monthly'
      })`,
      method: savedPm.label,
      amount: priceMap[planId] || 299,
      status: 'Paid',
    };

    const displayName =
      name?.trim() ||
      (email ? email.split('@')[0].replace(/[._-]+/g, ' ') : 'CINOVA Member');

    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      autoRenew: true,
      user: {
        ...prev.user,
        name: displayName,
        email: email.trim(),
        planId,
        billingCycle: cycle,
        memberSince: todayStr,
        nextBillingDate,
      },
      paymentMethods: [
        savedPm,
        ...prev.paymentMethods.map((m) => ({ ...m, isDefault: false })),
      ],
      billingHistory: [invoice, ...(prev.billingHistory || [])],
    }));

    showToast('Welcome to CINOVA! Membership activated.', 'success');
    return { invoiceId, nextBillingDate, amount: invoice.amount };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    showToast('Signed out of CINOVA');
  };

  const value = {
    ...state,
    activeProfile,
    isKidsMode,
    selectedTitle,
    activePlayback,
    toast,
    showToast,
    selectProfile,
    toggleKidsModeQuick,
    addProfile,
    toggleWatchlist,
    isInWatchlist,
    openDetails,
    closeDetails,
    startPlayback,
    closePlayback,
    updateWatchProgress,
    removeFromContinueWatching,
    addDownload,
    removeDownload,
    updatePlan,
    updateAccountProfile,
    updateProfileItem,
    deleteProfile,
    addPaymentMethod,
    setDefaultPaymentMethod,
    removePaymentMethod,
    toggleAutoRenew,
    updateSecurity,
    changePassword,
    revokeDevice,
    revokeAllOtherDevices,
    updatePreferences,
    login,
    completeSignup,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
