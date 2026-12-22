import React from 'react';
import { ShieldAlert, Plus, PackageCheck } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { PILOT_THRESHOLDS } from '../../data/campusConfig';

export default function GravyGuardSheet({ item, onClose }) {
  const { addGravyKitAndItem } = usePulse();
  if (!item) return null;

  return (
    <BottomSheet
      title="Gravy Guard Check"
      subtitle="Hostel rooms lack plates & spoons — avoid messy spills"
      onClose={onClose}
    >
      <div className="space-y-3.5">
        <div className="flex items-start gap-3 p-3 rounded-2xl bg-[#FFF6EE] border border-swiggy-orange/30">
          <div className="w-10 h-10 rounded-xl bg-swiggy-orange/15 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-5 h-5 text-swiggy-orange" />
          </div>
          <div className="min-w-0">
            <div className="font-display font-bold text-[13px] text-swiggy-charcoal">{item.name}</div>
            <p className="text-[11px] text-swiggy-slate mt-0.5 leading-snug">
              {item.gravyWarning ||
                'This dish contains rich gravy. Add our rigid spill-proof bowl and spoon kit for ₹12?'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-swiggy-green/35 bg-swiggy-green/5 p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-swiggy-green/15 text-swiggy-green flex items-center justify-center shrink-0">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-display font-extrabold text-[12.5px] text-swiggy-charcoal">
                Spill-Proof Bowl &amp; Spoon Kit
              </div>
              <div className="text-[10.5px] text-swiggy-slate">Compostable rigid bowl + sealed spoon + tissue</div>
            </div>
          </div>
          <span className="font-display font-extrabold text-[14px] text-swiggy-charcoal tabular-nums">
            +₹{PILOT_THRESHOLDS.gravyGuardKitPrice}
          </span>
        </div>

        <div className="space-y-2 pt-1">
          <button
            onClick={() => addGravyKitAndItem(item, true)}
            className="w-full py-3 rounded-2xl bg-swiggy-green hover:bg-[#4e9738] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Dish + Gravy Guard Kit (₹{item.price + PILOT_THRESHOLDS.gravyGuardKitPrice})
          </button>
          <button
            onClick={() => addGravyKitAndItem(item, false)}
            className="w-full py-2.5 rounded-2xl bg-swiggy-surface hover:bg-swiggy-charcoal/10 text-swiggy-charcoal font-display font-bold text-[12px] transition-colors"
          >
            Skip kit — I already have a bowl (₹{item.price})
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
