import React from 'react';
import { Home, ShoppingBag, UtensilsCrossed, Users } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

const TABS = [
  { id: 'home', label: 'Pulse', icon: Home },
  { id: 'instamart', label: 'Instamart', icon: ShoppingBag },
  { id: 'dineout', label: 'Dineout', icon: UtensilsCrossed },
  { id: 'pods', label: 'Pods', icon: Users }
];

export default function BottomNav() {
  const { activeTab, setActiveTab, orders, pods } = usePulse();
  const unlockedPods = pods.filter((p) => p.status === 'unlocked').length;

  return (
    <nav className="lg:hidden sticky bottom-0 bg-swiggy-white border-t border-swiggy-surface px-2 py-1.5 shrink-0 z-20">
      <div className="grid grid-cols-4 gap-1">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl transition-colors ${
                isActive ? 'text-swiggy-orange' : 'text-swiggy-slate hover:text-swiggy-charcoal'
              }`}
            >
              {isActive && (
                <span className="absolute -top-1.5 w-8 h-[2.5px] rounded-full bg-swiggy-orange" />
              )}
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                {id === 'pods' && (orders.length > 0 || unlockedPods > 0) && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-swiggy-green text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {orders.length || unlockedPods}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] mt-0.5 tracking-tight ${
                  isActive ? 'font-bold text-swiggy-charcoal' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
