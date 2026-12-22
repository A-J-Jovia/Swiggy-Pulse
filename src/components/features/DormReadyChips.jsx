import React from 'react';
import { usePulse } from '../../context/PulseContext';

const CHIPS = [
  { id: 'all', label: 'All Campus' },
  { id: 'zero-utensil', label: 'Zero-Utensil' },
  { id: 'single-sitting', label: 'Single-Sitting' },
  { id: 'low-gi', label: 'Low-GI Fuel' },
  { id: 'veg', label: 'Pure Veg' }
];

export default function DormReadyChips() {
  const { dormFilter, setDormFilter } = usePulse();

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
      {CHIPS.map((chip) => {
        const active = dormFilter === chip.id;
        return (
          <button
            key={chip.id}
            onClick={() => setDormFilter(chip.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border whitespace-nowrap transition-all shrink-0 ${
              active
                ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal shadow-sm'
                : 'bg-swiggy-white text-swiggy-charcoal border-swiggy-charcoal/15 hover:border-swiggy-orange'
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
