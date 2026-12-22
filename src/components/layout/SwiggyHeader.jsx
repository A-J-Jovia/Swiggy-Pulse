import React from 'react';
import {
  ChevronDown,
  MapPin,
  ShieldCheck,
  Wallet,
  TerminalSquare,
  Home,
  ShoppingBag,
  UtensilsCrossed,
  Users,
  ShoppingCart
} from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

const DESKTOP_TABS = [
  { id: 'home', label: 'Swiggy Pulse', icon: Home },
  { id: 'instamart', label: 'Instamart', icon: ShoppingBag },
  { id: 'dineout', label: 'Dineout & Scenes', icon: UtensilsCrossed },
  { id: 'pods', label: 'Focus-Pods', icon: Users }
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
    offlineQueued,
    pricing,
    orders,
    pods
  } = usePulse();

  const unlockedPods = pods.filter((p) => p.status === 'unlocked').length;

  return (
    <header className="sticky top-0 z-30 bg-swiggy-white border-b border-swiggy-charcoal/10 shadow-sm shrink-0">
      <div className="w-full px-4 lg:px-6 h-[64px] flex items-center justify-between gap-3">
        {/* Left: Brand Logo + Active Clock-Aware Gate Pin */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 shrink-0 group"
            aria-label="Swiggy Pulse Home"
          >
            <div className="w-9 h-9 rounded-xl bg-swiggy-orange text-white font-display font-extrabold text-[18px] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
              P
            </div>
            <div className="hidden sm:flex flex-col text-left leading-none">
              <span className="font-display font-extrabold text-[15px] tracking-tight text-swiggy-charcoal">
                Swiggy <span className="text-swiggy-orange">Pulse</span>
              </span>
              <span className="text-[9.5px] font-medium text-swiggy-slate mt-0.5">
                Campus Food Layer
              </span>
            </div>
          </button>

          <div className="hidden sm:block h-7 w-px bg-swiggy-charcoal/10 shrink-0" />

          {/* Gate Selector */}
          <button
            onClick={() => setActiveSheet({ type: 'gate-map' })}
            className="flex flex-col text-left group min-w-0"
            aria-label="Open time-shifted campus gate map"
          >
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-swiggy-orange fill-swiggy-orange/20 shrink-0" />
              <span className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal truncate group-hover:text-swiggy-orange transition-colors border-b-2 border-swiggy-charcoal group-hover:border-swiggy-orange pb-[1px]">
                {activeGate.shortName}
              </span>
              <ChevronDown className="w-4 h-4 text-swiggy-orange shrink-0" />
              <span className="ml-1 px-1.5 py-0.5 rounded bg-swiggy-orange/10 text-swiggy-orange text-[10px] font-bold tabular-nums shrink-0">
                {clockPreset.shortLabel}
              </span>
            </div>
            <p className="text-[10.5px] text-swiggy-slate truncate pl-5">
              VIT Chennai · {activeGate.handOffType}
              {offlineQueued ? ' · Offline Queue' : ''}
            </p>
          </button>
        </div>

        {/* Center: Desktop Web Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1">
          {DESKTOP_TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`relative px-3 py-2 rounded-xl flex items-center gap-1.5 text-[12.5px] font-display font-bold transition-colors whitespace-nowrap ${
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

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {user.messVoucherAmount > 0 && (
            <span className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-full bg-swiggy-green/10 border border-swiggy-green/25 text-[11px] font-bold text-swiggy-green tabular-nums">
              −₹{user.messVoucherAmount} Mess Credit
            </span>
          )}

          <button
            onClick={() => setActiveSheet({ type: 'id-verify' })}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-swiggy-green/10 text-swiggy-green border border-swiggy-green/25 text-[11px] font-bold hover:bg-swiggy-green hover:text-white transition-colors"
            title="Zero-Upload Local Student Verification"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{user.isVerifiedStudent ? 'Verified' : 'Verify ID'}</span>
          </button>

          <button
            onClick={() => setActiveSheet({ type: 'cart' })}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-swiggy-surface text-swiggy-charcoal text-[11px] font-bold tabular-nums hover:bg-swiggy-orange/10 transition-colors"
            title="Swiggy Money Wallet & Fee Limit"
          >
            <Wallet className="w-3.5 h-3.5 text-swiggy-orange" />
            <span>₹{user.swiggyMoneyBalance}</span>
          </button>

          <button
            onClick={() => setActiveSheet({ type: 'cart' })}
            className="relative xl:hidden flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-swiggy-orange text-white text-[11px] font-bold"
            aria-label="Open cart"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span className="tabular-nums">{pricing.itemCount}</span>
          </button>

          <button
            onClick={() => setInspectorOpen(!inspectorOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11.5px] font-display font-bold border transition-colors ${
              inspectorOpen
                ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal hover:bg-swiggy-orange hover:border-swiggy-orange'
                : 'bg-swiggy-white text-swiggy-charcoal border-swiggy-charcoal/20 hover:border-swiggy-orange hover:text-swiggy-orange'
            }`}
            title="Toggle Swiggy MCP Live Inspector"
          >
            <TerminalSquare className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{inspectorOpen ? 'Hide MCP' : 'MCP Inspector'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
