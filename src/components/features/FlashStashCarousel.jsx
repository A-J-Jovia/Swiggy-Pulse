import React from 'react';
import { Flame, ShieldCheck } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import SwiggyAddButton, { FssaiBadge } from '../common/SwiggyAddButton';

export default function FlashStashCarousel() {
  const { flashStashBags, isFlashStashWindow, clockPreset, setDemoClock } = usePulse();

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-extrabold text-[14.5px] text-swiggy-charcoal flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-swiggy-orange fill-swiggy-orange" />
            9:30 PM Flash-Stash
          </h3>
          <p className="text-[10.5px] text-swiggy-slate flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-swiggy-green" />
            ₹59–₹79 surplus bags · verified pincode 600127
          </p>
        </div>

        {isFlashStashWindow ? (
          <span className="px-2 py-0.5 rounded-full bg-swiggy-orange text-white text-[9.5px] font-bold uppercase tracking-wide animate-pulse">
            Live Now
          </span>
        ) : (
          <button
            onClick={() => setDemoClock('exam')}
            className="px-2 py-1 rounded-full bg-swiggy-orange/10 text-swiggy-orange text-[9.5px] font-bold hover:bg-swiggy-orange hover:text-white transition-colors"
          >
            Jump to 9:35 PM
          </button>
        )}
      </div>

      {!isFlashStashWindow && (
        <div className="px-3 py-2 rounded-xl bg-swiggy-surface text-[10.5px] text-swiggy-slate">
          Preview mode ({clockPreset.shortLabel}): bags unlock at <strong className="text-swiggy-charcoal">9:30–11:00 PM</strong>.
        </div>
      )}

      <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-visible no-scrollbar pb-1 -mx-1 px-1 md:mx-0 md:px-0 snap-x">
        {flashStashBags.map((bag) => (
          <div
            key={bag.id}
            className="snap-start w-[228px] md:w-auto shrink-0 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/8 shadow-swiggy-card hover:shadow-swiggy-float transition-shadow overflow-hidden flex flex-col"
          >
            <div className={`relative h-24 bg-gradient-to-br ${bag.bgClass} flex items-center justify-center`}>
              <span className="text-4xl drop-shadow-sm">{bag.emoji}</span>
              <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-swiggy-charcoal text-white text-[9.5px] font-extrabold font-display">
                {bag.discountPct}% OFF
              </span>
              <span
                className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold tabular-nums ${
                  bag.stock <= 2 ? 'bg-red-600 text-white' : 'bg-white/90 text-swiggy-charcoal'
                }`}
              >
                {bag.stock > 0 ? `${bag.stock} left` : 'Sold out'}
              </span>
              {bag.isFlagship && (
                <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-swiggy-orange text-white text-[8.5px] font-bold uppercase">
                  Flagship
                </span>
              )}
            </div>

            <div className="p-2.5 flex-1 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <FssaiBadge isVeg={bag.isVeg} />
                  <h4 className="font-display font-bold text-[12px] text-swiggy-charcoal leading-tight truncate">
                    {bag.name}
                  </h4>
                </div>
                <p className="text-[10px] text-swiggy-slate mt-0.5 truncate">{bag.restaurantName}</p>
                <p className="text-[9.5px] text-swiggy-slate/90 mt-1 line-clamp-2 leading-snug">
                  {bag.contentsHint}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-swiggy-surface">
                <div className="flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-display font-extrabold text-[14px] text-swiggy-charcoal">
                    ₹{bag.price}
                  </span>
                  <span className="text-[10.5px] text-swiggy-slate line-through">₹{bag.originalPrice}</span>
                </div>
                <SwiggyAddButton
                  item={{ ...bag, isFlashStash: true }}
                  source="food"
                  disabled={bag.stock <= 0}
                  className="min-w-[72px]"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
