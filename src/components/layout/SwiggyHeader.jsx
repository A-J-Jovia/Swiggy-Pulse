import React from 'react';
import {
  ChevronDown,
  MapPin,
  ShieldCheck,
  TerminalSquare,
  Utensils,
  ShoppingBag,
  UtensilsCrossed,
  Users,
  ShoppingCart,
  User
} from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

const DESKTOP_TABS = [
  { id: 'home', label: 'Food', icon: Utensils },
  { id: 'instamart', label: 'Instamart', icon: ShoppingBag },
  { id: 'dineout', label: 'Dineout', icon: UtensilsCrossed },
  { id: 'pods', label: 'Pods', icon: Users }
];

export default function SwiggyHeader() {
  const {
    activeTab,
    setActiveTab,
    activeGate,
    user,
    clockPreset,
    setActiveSheet,
    inspectorOpen,
    setInspectorOpen,
    pricing,
    orders,
    pods,
    activeAddress,
    mcpAuth,
    isLoggedIn,
    setLoginOpen,
    logoutStudent
  } = usePulse();

  const unlockedPods = pods.filter((p) => p.status === 'unlocked').length;

  return (
    <header className="sticky top-0 z-30 bg-swiggy-white border-b border-swiggy-charcoal/10 shrink-0">
      <div className="w-full px-4 lg:px-6 h-[64px] flex items-center justify-between gap-4">
        {/* Left: Swiggy Pulse mark + Active Gate & Time (never truncates) */}
        <div className="flex items-center gap-3 shrink-0 min-w-[200px]">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 shrink-0 group"
            aria-label="Swiggy Pulse Home"
          >
            <div className="w-9 h-9 rounded-xl bg-swiggy-orange text-white font-display font-extrabold text-[18px] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              P
            </div>
            <span className="hidden sm:inline font-display font-extrabold text-[15px] tracking-tight text-swiggy-charcoal whitespace-nowrap">
              Swiggy <span className="text-swiggy-orange">Pulse</span>
            </span>
          </button>

          <div className="hidden sm:block h-6 w-px bg-swiggy-charcoal/10 shrink-0" />

          <button
            onClick={() => setActiveSheet({ type: 'gate-map' })}
            className="flex items-center gap-1.5 text-left group shrink-0 whitespace-nowrap"
            aria-label="Open time-shifted campus gate map"
          >
            <MapPin className="w-4 h-4 text-swiggy-orange shrink-0" />
            <span className="font-display font-bold text-[13px] text-swiggy-charcoal group-hover:text-swiggy-orange transition-colors border-b border-swiggy-charcoal/60 group-hover:border-swiggy-orange pb-[1px]">
              {activeGate.shortName}
            </span>
            {mcpAuth?.authenticated && activeAddress?.label && (
              <span
                className="hidden xl:inline text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full max-w-[140px] truncate"
                title={`Saved Swiggy address: ${activeAddress.label}`}
              >
                {activeAddress.label}
              </span>
            )}
            <span className="text-swiggy-slate text-[12px]">·</span>
            <span className="text-[12px] font-bold text-swiggy-orange tabular-nums">
              {clockPreset.isLive ? clockPreset.shortLabel : `Demo · ${clockPreset.shortLabel}`}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-swiggy-slate shrink-0" />
          </button>
        </div>

        {/* Center: Clean 4-tab bar */}
        <nav className="hidden lg:flex items-center gap-1 shrink-0">
          {DESKTOP_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`relative px-3.5 py-2 rounded-xl flex items-center gap-1.5 text-[13px] font-display font-bold transition-colors whitespace-nowrap ${
                  active
                    ? 'text-swiggy-orange bg-swiggy-orange/10'
                    : 'text-swiggy-charcoal hover:text-swiggy-orange hover:bg-swiggy-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
                {id === 'pods' && (orders.length > 0 || unlockedPods > 0) && (
                  <span className="ml-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-swiggy-green text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                    {orders.length || unlockedPods}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Strictly 3 clean controls — Verify ID/Verified, Cart (N), MCP toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => (isLoggedIn ? logoutStudent() : setLoginOpen(true))}
            className={`hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors whitespace-nowrap ${
              isLoggedIn
                ? 'bg-swiggy-surface text-swiggy-charcoal border-swiggy-charcoal/15 hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/20 hover:border-swiggy-orange hover:text-swiggy-orange'
            }`}
            title={isLoggedIn ? 'Sign out of Swiggy Pulse' : 'Open Swiggy Login slide-over'}
          >
            <User className="w-3.5 h-3.5" />
            <span>{isLoggedIn ? `${user.name.split(' ')[0]} · Logout` : 'Sign In'}</span>
          </button>

          <button
            onClick={() => setActiveSheet({ type: 'id-verify' })}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-[11.5px] font-bold transition-colors whitespace-nowrap ${
              user.isVerifiedStudent
                ? 'bg-swiggy-green/10 text-swiggy-green border-swiggy-green/25 hover:bg-swiggy-green hover:text-white'
                : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
            }`}
            title="Zero-Upload Local Student Verification"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{user.isVerifiedStudent ? 'Verified' : 'Verify ID'}</span>
          </button>

          <button
            onClick={() => setActiveSheet({ type: 'cart' })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-swiggy-orange hover:bg-[#e57012] text-white text-[11.5px] font-bold transition-colors whitespace-nowrap"
            aria-label="Open cart"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="tabular-nums">Cart ({pricing.itemCount})</span>
          </button>

          <button
            onClick={() => setInspectorOpen(!inspectorOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11.5px] font-display font-bold border transition-colors whitespace-nowrap ${
              inspectorOpen
                ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal hover:bg-swiggy-orange hover:border-swiggy-orange'
                : 'bg-swiggy-white text-swiggy-charcoal border-swiggy-charcoal/20 hover:border-swiggy-orange hover:text-swiggy-orange'
            }`}
            title="Toggle Swiggy MCP Inspector"
          >
            <TerminalSquare className="w-3.5 h-3.5" />
            <span>MCP</span>
          </button>
        </div>
      </div>
    </header>
  );
}
