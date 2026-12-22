import React from 'react';
import { Flame, ShieldCheck, Clock, ShieldAlert, Sparkles } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import SwiggyAddButton, { FssaiBadge } from '../common/SwiggyAddButton';
import FoodImage from '../common/FoodImage';

export default function FlashStashCarousel() {
  const { flashStashBags, isFlashStashWindow, clockPreset, setDemoClock, loadFlagshipDemoCart } = usePulse();

  return (
    <section className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-extrabold text-[15px] text-swiggy-charcoal flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-swiggy-orange fill-swiggy-orange" />
            9:30 PM Flash-Stash
          </h3>
          <p className="text-[10.5px] text-swiggy-slate flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-swiggy-green" />
            ₹59–₹79 surplus boxes · 9:30 – 11:30 PM · verified pincode 600127
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          <button
            type="button"
            onClick={loadFlagshipDemoCart}
            className="px-2.5 py-1 rounded-full bg-swiggy-orange hover:bg-[#e57012] text-white text-[10px] font-bold inline-flex items-center gap-1 transition-colors"
          >
            <Sparkles className="w-3 h-3" /> Load ₹49 Flagship
          </button>
          {isFlashStashWindow ? (
            <span className="px-2 py-0.5 rounded-full bg-swiggy-green/15 text-swiggy-green text-[9.5px] font-bold uppercase tracking-wide">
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
      </div>

      {/* Crisp FSSAI Food-Safety Compliance Strip */}
      <div className="rounded-xl bg-[#F4FBF2] border border-swiggy-green/30 px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-swiggy-charcoal">
        <span className="inline-flex items-center gap-1 font-bold text-swiggy-green">
          <ShieldCheck className="w-3.5 h-3.5" />
          FSSAI Surplus Guard
        </span>
        <span className="text-swiggy-slate inline-flex items-center gap-1">
          <Clock className="w-3 h-3 text-swiggy-orange" />
          2-hour consumption SLA
        </span>
        <span className="text-swiggy-slate inline-flex items-center gap-1">
          <ShieldAlert className="w-3 h-3 text-swiggy-orange" />
          Same-day sealed items only · verified prep timestamps
        </span>
      </div>

      {!isFlashStashWindow && (
        <div className="px-3 py-2 rounded-xl bg-swiggy-surface text-[10.5px] text-swiggy-slate">
          Preview mode ({clockPreset.shortLabel}): boxes unlock at{' '}
          <strong className="text-swiggy-charcoal">9:30 – 11:30 PM</strong>.
        </div>
      )}

      <div className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-3 overflow-x-auto md:overflow-visible no-scrollbar pb-1 -mx-1 px-1 md:mx-0 md:px-0 snap-x">
        {flashStashBags.map((bag) => (
          <div
            key={bag.id}
            className="snap-start w-[240px] md:w-auto shrink-0 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/8 shadow-swiggy-card hover:shadow-swiggy-float transition-shadow overflow-hidden flex flex-col"
          >
            <div className="relative h-28 overflow-hidden">
              <FoodImage src={bag.imageUrl} alt={bag.name} className="w-full h-full" />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(to top, rgba(27,30,36,0.6) 0%, transparent 55%)'
                }}
              />
              <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-swiggy-charcoal text-white text-[9.5px] font-extrabold font-display">
                {bag.discountPct}% OFF
              </span>
              <span
                className={`absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md text-[9.5px] font-bold tabular-nums ${
                  bag.stock <= 2 ? 'bg-red-600 text-white' : 'bg-white/95 text-swiggy-charcoal'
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
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <FssaiBadge isVeg={bag.isVeg} />
                  <h4 className="font-display font-bold text-[12px] text-swiggy-charcoal leading-tight truncate">
                    {bag.name}
                  </h4>
                </div>
                <p className="text-[10px] text-swiggy-slate truncate">{bag.restaurantName}</p>
                <p className="text-[10px] text-swiggy-slate/90 line-clamp-2 leading-snug">
                  {bag.contentsHint}
                </p>
                <p className="text-[9.5px] font-semibold text-swiggy-green leading-snug">
                  {bag.fssaiPrepTime || 'Prepped 8:45 PM'} · {bag.consumeSla || 'Eat within 2 hrs'} ·{' '}
                  {bag.sealRule || 'Same-day sealed'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-1.5 border-t border-swiggy-surface">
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
