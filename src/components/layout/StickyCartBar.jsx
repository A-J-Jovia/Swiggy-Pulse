import React from 'react';
import { ArrowRight, Zap } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

export default function StickyCartBar() {
  const { cart, pricing, setActiveSheet, selectedPod } = usePulse();

  if (!cart.length) return null;

  const isSavingsMode = pricing.podUnlocked || pricing.applicableVoucher > 0;

  return (
    <div className="xl:hidden sticky bottom-14 lg:bottom-3 px-3 md:px-6 pb-2 pt-1 bg-transparent shrink-0 z-20 pointer-events-none">
      <button
        onClick={() => setActiveSheet({ type: 'cart' })}
        className={`pointer-events-auto w-full md:max-w-[520px] md:mx-auto rounded-2xl px-4 py-2.5 flex items-center justify-between shadow-swiggy-float text-white transition-transform active:scale-[0.98] ${
          isSavingsMode ? 'bg-swiggy-green' : 'bg-swiggy-orange'
        }`}
      >
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1.5 text-[12.5px] font-extrabold tabular-nums font-display">
            <span>
              {pricing.itemCount} {pricing.itemCount === 1 ? 'item' : 'items'}
            </span>
            <span className="opacity-70">|</span>
            <span>₹{pricing.netPayable}</span>
            {pricing.savingsVsStandalone > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-[9.5px] font-bold">
                Save ₹{pricing.savingsVsStandalone}
              </span>
            )}
          </div>
          <span className="text-[10.5px] text-white/90 flex items-center gap-1">
            {pricing.podUnlocked ? (
              <>
                <Zap className="w-3 h-3 fill-white" />
                {selectedPod?.blockName} · ₹0 Delivery Unlocked
              </>
            ) : pricing.exceedsFeeLimit ? (
              `Fee ₹${pricing.totalFees} exceeds My Fee Limit — tap to review`
            ) : (
              'Wallet-lock pre-auth ready · tap to checkout'
            )}
          </span>
        </div>

        <div className="flex items-center gap-1 font-display font-extrabold text-[12.5px]">
          <span>View Cart</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </button>
    </div>
  );
}
