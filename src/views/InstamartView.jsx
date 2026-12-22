import React, { useState, useEffect } from 'react';
import { Zap, Search, ShieldCheck } from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { mcpEngine } from '../services/mcpEngine';
import SwiggyAddButton, { FssaiBadge } from '../components/common/SwiggyAddButton';
import FoodImage from '../components/common/FoodImage';
import MessGapCopilot from '../components/features/MessGapCopilot';

const CATEGORIES = ['All', 'Study Fuel', 'Mess Sides', 'Hydration', 'Late-Night Crunch'];

export default function InstamartView() {
  const { catalog, selectedPod, appendLogs } = usePulse();
  const [cat, setCat] = useState('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    appendLogs(mcpEngine.searchProducts({ query: '', category: 'all' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const products = catalog.instamartProducts.filter((p) => {
    const matchCat = cat === 'All' || p.category === cat;
    const matchQ = !query.trim() || p.name.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-4 pb-6">
      {/* Instamart header card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#60B246] to-[#3B8226] text-white p-3.5 shadow-swiggy-card">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/20 text-[9.5px] font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3 fill-white" /> 11 Mins · Swiggy Instamart
            </div>
            <h2 className="font-display font-extrabold text-[16px] mt-1">Study Fuel &amp; Mess Add-Ons</h2>
            <p className="text-[10.5px] text-white/90 mt-0.5">
              Pooled with <strong>{selectedPod?.blockName || 'Focus-Pod'}</strong> — bypasses ₹199 min cart!
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Zap className="w-6 h-6 text-white fill-white" />
          </div>
        </div>
      </div>

      {/* Mess-Gap Copilot (Food + Instamart pooling inside Hostel Pod) */}
      <MessGapCopilot />

      {/* Search */}
      <div className="flex items-center gap-2 bg-swiggy-surface rounded-xl px-3 py-2">
        <Search className="w-4 h-4 text-swiggy-slate" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ORS, filter coffee, yogurt..."
          className="flex-1 bg-transparent text-[12px] text-swiggy-charcoal placeholder:text-swiggy-slate focus:outline-none"
        />
      </div>

      {/* Category pills */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCat(c);
              appendLogs(mcpEngine.searchProducts({ query, category: c === 'All' ? 'all' : c }));
            }}
            className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-colors ${
              cat === c
                ? 'bg-swiggy-green text-white border-swiggy-green'
                : 'bg-swiggy-white text-swiggy-charcoal border-swiggy-charcoal/15'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Products responsive multi-column grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {products.map((prod) => (
          <div
            key={prod.id}
            className="rounded-2xl border border-swiggy-surface bg-swiggy-white shadow-swiggy-card overflow-hidden flex flex-col"
          >
            <div className="relative h-28 overflow-hidden">
              <FoodImage src={prod.imageUrl} alt={prod.name} className="w-full h-full" />
              <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-white/95 text-swiggy-green text-[9px] font-bold shadow-sm">
                {prod.tag}
              </span>
            </div>
            <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <div className="text-[9.5px] font-semibold text-swiggy-slate uppercase truncate">{prod.brand}</div>
                  <FssaiBadge isVeg={prod.isVeg} />
                </div>
                <div className="font-display font-bold text-[11.5px] text-swiggy-charcoal leading-tight mt-0.5">
                  {prod.name}
                </div>
                <div className="text-[10px] text-swiggy-slate mt-0.5">{prod.unit}</div>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-swiggy-surface">
                <div className="tabular-nums">
                  <span className="font-display font-extrabold text-[13px] text-swiggy-charcoal">
                    ₹{prod.price}
                  </span>
                  <span className="text-[9.5px] text-swiggy-slate line-through ml-1">₹{prod.mrp}</span>
                </div>
                <SwiggyAddButton
                  item={{
                    ...prod,
                    restaurantName: `Instamart · ${prod.brand}`,
                    dormReadyTags: ['zero-utensil']
                  }}
                  source="instamart"
                  className="min-w-[66px] h-[27px] text-[10.5px]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-swiggy-surface p-2.5 flex items-center gap-2 text-[10.5px] text-swiggy-slate">
        <ShieldCheck className="w-4 h-4 text-swiggy-green shrink-0" />
        <span>
          Adding Instamart items fires <code className="font-mono text-swiggy-charcoal">swiggy-instamart: update_cart</code> and combines them in your Hostel Focus-Pod.
        </span>
      </div>
    </div>
  );
}
