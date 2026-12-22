import React from 'react';
import { usePulse } from '../../context/PulseContext';

export default function MobileFrame({ children, overlay }) {
  const { toast } = usePulse();

  return (
    <div className="relative flex-1 flex flex-col min-w-0 min-h-screen bg-swiggy-surface/60">
      {/* Main full-width web application canvas */}
      <div className="relative flex-1 flex flex-col min-w-0 min-h-0">
        {children}

        {/* Toast feedback floating cleanly at top-center of web canvas */}
        {toast && (
          <div className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-[60] flex justify-center animate-fade-in px-4">
            <div
              className={`px-4 py-2.5 rounded-2xl shadow-swiggy-float text-[12.5px] font-semibold leading-snug text-center max-w-[440px] break-words border border-white/15 ${
                toast.tone === 'green'
                  ? 'bg-swiggy-green text-white'
                  : toast.tone === 'orange'
                    ? 'bg-swiggy-orange text-white'
                    : 'bg-swiggy-charcoal text-white'
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}

        {/* Modal / Bottom-Sheet overlays */}
        {overlay}
      </div>
    </div>
  );
}
