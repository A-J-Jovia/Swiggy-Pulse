import React, { useEffect, useState, useRef } from 'react';
import { AlarmClock, Sparkles, ArrowRight, XCircle, Zap, Loader2, AlertTriangle } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import FoodImage from '../common/FoodImage';
import { usePulse } from '../../context/PulseContext';
import { PILOT_THRESHOLDS } from '../../data/campusConfig';
import { mcpEngine } from '../../services/mcpEngine';

export default function DeadlineScreenSheet({ payload, onClose }) {
  const {
    user,
    cart,
    placeOrder,
    clearCart,
    showToast,
    appendLogs,
    simulateNoRealSwitch,
    simulatePriceChange
  } = usePulse();

  const [secondsLeft, setSecondsLeft] = useState(120); // True 2:00 countdown
  const [validatingOption, setValidatingOption] = useState(null); // null | 'order' | 'switch'
  const [pendingPriceConfirm, setPendingPriceConfirm] = useState(null); // null | { mode, fee, item, delta }
  const autoCancelFiredRef = useRef(false);

  const match = payload?.match;
  const canShowSwitchOption = Boolean(
    !simulateNoRealSwitch && match?.item && match.fee <= user.myFeeLimit
  );

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Auto-cancel cleanly at ₹0 when 2:00 timer hits 0:00
  useEffect(() => {
    if (secondsLeft === 0 && !autoCancelFiredRef.current) {
      autoCancelFiredRef.current = true;
      clearCart();
      appendLogs(
        mcpEngine.customLocalEvent({
          tool: 'deadline_auto_cancel',
          note: '2:00 deadline elapsed — wallet hold released cleanly at ₹0',
          request: {
            timeout_seconds: 120,
            my_fee_limit_inr: user.myFeeLimit
          },
          response: {
            status: 'AUTO_CANCELLED',
            captured_inr: 0,
            reason: '2_min_timeout'
          }
        })
      );
      onClose();
      showToast('2:00 elapsed — Auto-cancelled cleanly · ₹0 charged', 'dark');
    }
  }, [secondsLeft, clearCart, appendLogs, user.myFeeLimit, onClose, showToast]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  const handleSelectWithRevalidation = async (mode) => {
    setValidatingOption(mode);
    setPendingPriceConfirm(null);

    const targetItem =
      mode === 'switch' ? match?.item : cart[0] || match?.item || { name: 'Current Cart', price: 79 };
    const overrideFee =
      mode === 'switch'
        ? PILOT_THRESHOLDS.activeTripSwitchFee
        : PILOT_THRESHOLDS.standaloneDeliveryFee;

    try {
      const checkRes = await mcpEngine.searchMenu({
        query: targetItem?.name || '',
        includeFlashStash: true
      });
      if (checkRes?.logEntry) appendLogs(checkRes.logEntry);

      if (simulatePriceChange) {
        const delta = 8;
        appendLogs(
          mcpEngine.customLocalEvent({
            tool: 'deadline_price_revalidated',
            status: 'WARN',
            note: `Live Swiggy MCP price check detected +₹${delta} change on ${targetItem?.name || 'item'}`,
            request: { mode, item_id: targetItem?.id },
            response: {
              price_changed: true,
              delta_inr: delta,
              awaiting_user_confirm: true
            }
          })
        );
        setPendingPriceConfirm({
          mode,
          fee: overrideFee,
          item: targetItem,
          delta
        });
        return;
      }

      if (targetItem) {
        const cartCheck = await mcpEngine.updateFoodCart({
          action: 'revalidate',
          item: targetItem,
          cartCount: mode === 'switch' ? 1 : cart.reduce((s, i) => s + i.qty, 0) || 1,
          cartSubtotal: mode === 'switch' ? targetItem.price : cart.reduce((s, i) => s + i.price * i.qty, 0) || targetItem.price,
          podId: mode === 'switch' ? payload?.pod?.id || 'pod-block-a' : null
        });
        if (cartCheck?.logEntry) appendLogs(cartCheck.logEntry);
      }

      placeOrder({
        overrideFee,
        switchedItem: mode === 'switch' ? match?.item : null
      });
    } finally {
      setValidatingOption(null);
    }
  };

  const confirmUpdatedPriceAndPay = () => {
    if (!pendingPriceConfirm) return;
    const { mode, fee, item, delta } = pendingPriceConfirm;
    const adjustedItem =
      mode === 'switch' && item ? { ...item, price: (item.price || 0) + delta } : null;
    placeOrder({
      overrideFee: fee,
      switchedItem: adjustedItem
    });
    setPendingPriceConfirm(null);
  };

  return (
    <BottomSheet
      title="2-Minute Deadline Screen"
      subtitle={`Delivery fee exceeds your My Fee Limit (₹${user.myFeeLimit})`}
      onClose={onClose}
    >
      <div className="space-y-3.5">
        {/* Countdown header (warm Swiggy light card) */}
        <div className="rounded-2xl bg-gradient-to-r from-[#FFF7F0] to-[#FFFFFF] border border-[#FC8019]/35 text-[#282C3F] p-3.5 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#FC8019]">
              <AlarmClock className="w-3.5 h-3.5" />
              Dispatch Decision Window
            </div>
            <p className="text-[11px] text-[#686B78] mt-0.5">
              Wallet-lock approved ₹{PILOT_THRESHOLDS.standaloneDeliveryFee} max fee — auto-cancels at 0:00 (₹0).
            </p>
          </div>
          <div
            className={`font-mono font-extrabold text-[22px] tabular-nums shrink-0 pl-2 ${
              secondsLeft <= 20 ? 'text-red-600 animate-pulse' : 'text-[#FC8019]'
            }`}
          >
            {mins}:{String(secs).padStart(2, '0')}
          </div>
        </div>

        {/* Inline Live Price Re-Validation Banner */}
        {pendingPriceConfirm && (
          <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-3 space-y-2">
            <div className="flex items-start gap-2 text-[11.5px] text-amber-950 font-semibold leading-snug">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Live Swiggy MCP price check: item price updated by{' '}
                <strong className="tabular-nums">+₹{pendingPriceConfirm.delta}</strong> · Confirm &amp; capture?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={confirmUpdatedPriceAndPay}
                className="flex-1 py-2 rounded-xl bg-swiggy-green hover:bg-[#4e9738] text-white font-display font-extrabold text-[11.5px] transition-colors"
              >
                Confirm &amp; Capture
              </button>
              <button
                onClick={() => setPendingPriceConfirm(null)}
                className="px-3 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 font-bold text-[11.5px]"
              >
                Back
              </button>
            </div>
          </div>
        )}

        {/* Option 1: Order anyway (₹40) */}
        <button
          disabled={Boolean(validatingOption)}
          onClick={() => handleSelectWithRevalidation('order')}
          className="w-full p-3 rounded-2xl border border-swiggy-charcoal/15 bg-swiggy-white hover:border-swiggy-charcoal text-left flex items-center justify-between gap-3 transition-all disabled:opacity-60"
        >
          <div>
            <div className="font-display font-extrabold text-[13px] text-swiggy-charcoal flex items-center gap-1.5">
              <span>1. Order anyway</span>
              {validatingOption === 'order' && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-swiggy-orange" />
              )}
            </div>
            <p className="text-[10.5px] text-swiggy-slate mt-0.5">
              {validatingOption === 'order'
                ? 'Re-validating live Swiggy MCP price...'
                : 'Keep your current cart on a dedicated rider right now.'}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="font-display font-extrabold text-[15px] text-swiggy-charcoal tabular-nums">
              ₹{PILOT_THRESHOLDS.standaloneDeliveryFee}
            </div>
            <div className="text-[9.5px] text-swiggy-slate">fee</div>
          </div>
        </button>

        {/* Option 2: Conditional Switch — ONLY rendered if a real active pod is within user.myFeeLimit */}
        {canShowSwitchOption ? (
          <button
            disabled={Boolean(validatingOption)}
            onClick={() => handleSelectWithRevalidation('switch')}
            className="w-full p-3.5 rounded-2xl border-2 border-swiggy-green bg-swiggy-green/5 hover:bg-swiggy-green/10 text-left space-y-2 transition-all relative disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-swiggy-green text-white text-[9px] font-bold uppercase tracking-wide">
              <Sparkles className="w-2.5 h-2.5" /> Taste Memory Pick · Save ₹22
            </span>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal flex items-center gap-1.5">
                  <span>2. Switch to active trip dish</span>
                  {validatingOption === 'switch' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-swiggy-green" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5 text-swiggy-green" />
                  )}
                </div>
                {match?.item && (
                  <div className="mt-1 flex items-center gap-2">
                    <FoodImage
                      src={match.item.imageUrl}
                      alt={match.item.name}
                      className="w-9 h-9 rounded-lg shrink-0"
                    />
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
              &ldquo;You approved ₹40, you paid ₹18&rdquo; — live price checked before capture
            </div>
          </button>
        ) : (
          <div className="rounded-2xl border border-dashed border-swiggy-charcoal/20 bg-swiggy-surface/60 px-3 py-2.5 text-[10.5px] text-swiggy-slate leading-snug">
            <strong className="text-swiggy-charcoal">No eligible pod switch available</strong> within your{' '}
            <strong className="tabular-nums">₹{user.myFeeLimit}</strong> My Fee Limit right now (Real-Option-Only Rule — no fake switch shown).
          </div>
        )}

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
                {canShowSwitchOption ? '3.' : '2.'} Auto-cancel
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
