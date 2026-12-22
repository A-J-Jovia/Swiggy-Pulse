import React, { useEffect, useState } from 'react';

export function SwiggySplash({ visible, onDone }) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) {
      setFading(false);
      return;
    }
    const fadeTimer = setTimeout(() => setFading(true), 700);
    const doneTimer = setTimeout(() => {
      onDone?.();
    }, 950);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [visible, onDone]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#FC8019] flex flex-col items-center justify-center transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label="Loading Swiggy Pulse"
    >
      <div className="flex flex-col items-center gap-4">
        {/* White rounded P Swiggy Pulse emblem with subtle pulsing ring */}
        <div className="relative flex items-center justify-center">
          <span className="absolute w-24 h-24 rounded-3xl border-2 border-white/40 animate-ping" />
          <div className="relative w-20 h-20 rounded-3xl bg-white text-[#FC8019] font-display font-extrabold text-[44px] flex items-center justify-center shadow-2xl select-none">
            P
          </div>
        </div>

        <div className="text-center text-white">
          <h1 className="font-display font-extrabold text-[24px] tracking-tight leading-none">
            Swiggy Pulse
          </h1>
          <p className="text-[12.5px] font-medium text-white/90 mt-1.5 tracking-wide">
            Swiggy Pulse · Campus Food Layer
          </p>
        </div>
      </div>

      {/* Thin animated white progress bar at bottom */}
      <div className="fixed bottom-0 left-0 right-0 h-1 bg-white/25 overflow-hidden">
        <div
          className="h-full bg-white rounded-r-full transition-all duration-[850ms] ease-out"
          style={{ width: fading ? '100%' : '82%' }}
        />
      </div>
    </div>
  );
}

export function SwiggyTopProgressBar({ active }) {
  if (!active) return null;
  return (
    <div className="fixed top-0 left-0 right-0 h-[3px] z-[90] bg-[#FC8019]/15 overflow-hidden pointer-events-none">
      <div className="h-full w-1/3 bg-[#FC8019] rounded-full animate-pulse" />
    </div>
  );
}

export function RestaurantGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-swiggy-charcoal/8 bg-white overflow-hidden shadow-swiggy-card"
        >
          <div className="h-[140px] w-full shimmer" />
          <div className="p-3.5 space-y-2">
            <div className="h-4 w-3/4 rounded shimmer" />
            <div className="h-3 w-1/2 rounded shimmer" />
            <div className="h-3 w-2/3 rounded shimmer" />
            <div className="pt-2 border-t border-swiggy-surface">
              <div className="h-3 w-4/5 rounded shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function DishGridSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-3.5 rounded-2xl bg-white border border-swiggy-charcoal/8 shadow-swiggy-card flex items-start justify-between gap-3"
        >
          <div className="flex-1 space-y-2">
            <div className="h-3 w-16 rounded shimmer" />
            <div className="h-4 w-2/3 rounded shimmer" />
            <div className="h-3 w-1/2 rounded shimmer" />
            <div className="h-3 w-3/4 rounded shimmer" />
            <div className="h-3 w-full rounded shimmer" />
          </div>
          <div className="w-[104px] h-[96px] rounded-2xl shimmer shrink-0" />
        </div>
      ))}
    </div>
  );
}
