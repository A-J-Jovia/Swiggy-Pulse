import React, { useEffect, useState } from 'react';
import { AlarmClock, Sparkles, ArrowRight, XCircle, Zap } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { PILOT_THRESHOLDS } from '../../data/campusConfig';

export default function DeadlineScreenSheet({ payload, onClose }) {
  const { user, placeOrder, clearCart, showToast } = usePulse();
  const [secondsLeft, setSecondsLeft] = useState(118); // 1:58 countdown

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const match = payload?.match;
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <BottomSheet
      title="2-Minute Deadline Screen"
      subtitle={`Delivery fee exceeds your My Fee Limit (₹${user.myFeeLimit})`}
      onClose={onClose}
    >
      <div className="space-y-3.5">
        {/* Countdown header */}
        <div className="rounded-2xl bg-swiggy-charcoal text-white p-3 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-swiggy-orange">
              <AlarmClock className="w-3.5 h-3.5" />
              Dispatch Decision Window
            </div>
            <p className="text-[11px] text-white/75 mt-0.5">
              Wallet-lock approved ₹{PILOT_THRESHOLDS.standaloneDeliveryFee} max fee — pick how to capture.
            </p>
          </div>
          <div className="font-mono font-extrabold text-[22px] text-swiggy-orange tabular-nums shrink-0 pl-2">
            {mins}:{String(secs).padStart(2, '0')}
          </div>
        </div>

        {/* Option 1: Order anyway (₹40) */}
        <button
          onClick={() => placeOrder({ overrideFee: PILOT_THRESHOLDS.standaloneDeliveryFee })}
          className="w-full p-3 rounded-2xl border border-swiggy-charcoal/15 bg-swiggy-white hover:border-swiggy-charcoal text-left flex items-center justify-between gap-3 transition-all"
        >
          <div>
            <div className="font-display font-extrabold text-[13px] text-swiggy-charcoal">
              1. Order anyway
            </div>
            <p className="text-[10.5px] text-swiggy-slate mt-0.5">
              Keep your current cart on a dedicated rider right now.
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-display font-extrabold text-[15px] text-swiggy-charcoal tabular-nums">
              ₹{PILOT_THRESHOLDS.standaloneDeliveryFee}
            </div>
            <div className="text-[9.5px] text-swiggy-slate">fee</div>
          </div>
        </button>

        {/* Option 2: Switch to active trip dish via Taste Memory (₹18) — RECOMMENDED */}
        <button
          onClick={() =>
            placeOrder({
              overrideFee: PILOT_THRESHOLDS.activeTripSwitchFee,
              switchedItem: match?.item
            })
          }
          className="w-full p-3.5 rounded-2xl border-2 border-swiggy-green bg-swiggy-green/5 hover:bg-swiggy-green/10 text-left space-y-2 transition-all relative"
        >
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-swiggy-green text-white text-[9px] font-bold uppercase tracking-wide">
            <Sparkles className="w-2.5 h-2.5" /> Taste Memory Pick · Save ₹22
          </span>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal flex items-center gap-1">
                2. Switch to active trip dish
                <ArrowRight className="w-3.5 h-3.5 text-swiggy-green" />
              </div>
              {match?.item && (
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xl">{match.item.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-bold text-swiggy-charcoal truncate">
                      {match.item.name} (₹{match.item.price})
                    </div>
                    <div className="text-[10px] text-swiggy-slate leading-snug">{match.reason}</div>
                  </div>
                </div>
              )}
            </div>
            <div className="text-right shrink-0">
              <div className="font-display font-extrabold text-[18px] text-swiggy-green tabular-nums">
                ₹{PILOT_THRESHOLDS.activeTripSwitchFee}
              </div>
              <div className="text-[9.5px] text-swiggy-slate line-through tabular-nums">₹40</div>
            </div>
          </div>
          <div className="text-[10px] text-swiggy-green font-semibold flex items-center gap-1">
            <Zap className="w-3 h-3 fill-swiggy-green" />
            "You approved ₹40, you paid ₹18" — captured directly from Wallet-Lock
          </div>
        </button>

        {/* Option 3: Auto-cancel (₹0) */}
        <button
          onClick={() => {
            clearCart();
            onClose();
            showToast('Auto-cancelled cleanly · ₹0 fee charged', 'dark');
          }}
          className="w-full p-3 rounded-2xl border border-swiggy-surface bg-swiggy-surface hover:bg-swiggy-charcoal/10 text-left flex items-center justify-between gap-3 transition-all"
        >
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-swiggy-slate shrink-0" />
            <div>
              <div className="font-display font-extrabold text-[13px] text-swiggy-charcoal">
                3. Auto-cancel
              </div>
              <p className="text-[10.5px] text-swiggy-slate">Release Wallet-Lock with zero penalty.</p>
            </div>
          </div>
          <div className="font-display font-extrabold text-[15px] text-swiggy-green tabular-nums">₹0</div>
        </button>
      </div>
    </BottomSheet>
  );
}
