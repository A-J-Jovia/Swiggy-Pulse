import React from 'react';
import { Sparkles, Plus, Ticket } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import FoodImage from '../common/FoodImage';

export default function MessGapCopilot() {
  const { catalog, addToCart, setActiveTab, runScenesDiscovery } = usePulse();

  const gravySide = catalog.menuItems.find((i) => i.id === 'item-pbm-half');
  const yogurt = catalog.instamartProducts.find((p) => p.id === 'im-greek-yogurt');

  const handleBundleAdd = () => {
    if (gravySide) addToCart(gravySide, { source: 'food' });
    if (yogurt) addToCart(yogurt, { source: 'instamart' });
  };

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#F4FBF2] to-[#FFFFFF] border border-swiggy-green/30 p-3 shadow-swiggy-card space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-swiggy-green">
            <Sparkles className="w-3 h-3" />
            Mess-Gap Copilot · Food + Instamart
          </div>
          <h4 className="font-display font-extrabold text-[13px] text-swiggy-charcoal mt-0.5">
            Upgrade plain mess rice/roti for ₹{(gravySide?.price || 65) + (yogurt?.price || 55)}
          </h4>
          <p className="text-[10.5px] text-swiggy-slate mt-0.5 leading-snug">
            Combines <strong className="text-swiggy-charcoal">swiggy-food</strong> +{' '}
            <strong className="text-swiggy-charcoal">swiggy-instamart</strong> inside one Hostel Pod (no ₹199 Instamart min).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {gravySide && (
          <div className="rounded-xl bg-swiggy-white border border-swiggy-surface p-2 flex items-center gap-2">
            <FoodImage src={gravySide.imageUrl} alt={gravySide.name} className="w-9 h-9 rounded-lg shrink-0" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold text-swiggy-charcoal truncate">Paneer Side</div>
              <div className="text-[9.5px] text-swiggy-orange font-semibold">Food · ₹{gravySide.price}</div>
            </div>
          </div>
        )}
        {yogurt && (
          <div className="rounded-xl bg-swiggy-white border border-swiggy-surface p-2 flex items-center gap-2">
            <FoodImage src={yogurt.imageUrl} alt={yogurt.name} className="w-9 h-9 rounded-lg shrink-0" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold text-swiggy-charcoal truncate">Greek Yogurt</div>
              <div className="text-[9.5px] text-swiggy-green font-semibold">Instamart · ₹{yogurt.price}</div>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleBundleAdd}
          className="flex-1 py-1.5 rounded-xl bg-swiggy-green hover:bg-[#50993a] text-white font-display font-extrabold text-[11px] flex items-center justify-center gap-1 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Pool Both in Pod
        </button>
        <button
          onClick={() => {
            runScenesDiscovery();
            setActiveTab('dineout');
          }}
          className="px-2.5 py-1.5 rounded-xl bg-swiggy-white border border-swiggy-charcoal/15 text-swiggy-charcoal text-[10.5px] font-bold flex items-center gap-1 hover:border-swiggy-orange transition-colors"
        >
          <Ticket className="w-3 h-3 text-swiggy-orange" /> Scenes
        </button>
      </div>
    </div>
  );
}
