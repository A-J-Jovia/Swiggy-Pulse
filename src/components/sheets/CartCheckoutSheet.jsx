import React from 'react';
import {
  Minus,
  Plus,
  Lock,
  ShieldCheck,
  AlarmClock,
  MapPin,
  Users,
  Camera,
  Sparkles,
  Trash2,
  ShoppingCart
} from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { FssaiBadge } from '../common/SwiggyAddButton';

export default function CartCheckoutSheet({ onClose }) {
  const {
    cart,
    pricing,
    user,
    setUser,
    activeGate,
    selectedPod,
    pods,
    setSelectedPodId,
    addToCart,
    decrementCartItem,
    clearCart,
    toggleMessSkip,
    openDeadlineScreen,
    placeOrder,
    setActiveSheet,
    offlineQueued,
    contextMode,
    paymentRail,
    setPaymentRail
  } = usePulse();

  const paymentRails = [
    {
      id: 'wallet-lock',
      label: 'Swiggy Money Wallet Lock',
      note: 'Instant max hold, captures lower final fee'
    },
    {
      id: 'card-hold',
      label: 'Tokenized Card Pre-Auth',
      note: 'Card hold, zero post-order refund'
    },
    {
      id: 'upi-pod-lock',
      label: 'UPI (Pay at Pod Lock)',
      note: 'Standard UPI does not support pre-auth holds — pay confirmed fee at lock'
    }
  ];
  const activeRail = paymentRails.find((r) => r.id === paymentRail) || paymentRails[0];
  const maxFeeAuth = pricing.baseDeliveryFee === 0 ? 46 : pricing.totalFees;

  return (
    <BottomSheet
      title="Your Swiggy Pulse Cart"
      subtitle={`Hand-off via ${activeGate.shortName} · ${activeGate.handOffType}`}
      onClose={onClose}
      maxHeight="max-h-[90%]"
    >
      {cart.length === 0 ? (
        <div className="py-10 text-center space-y-2 flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-swiggy-surface text-swiggy-orange flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <p className="font-display font-bold text-[14px] text-swiggy-charcoal">Your campus cart is empty</p>
          <p className="text-[11.5px] text-swiggy-slate">
            Add a Flash-Stash bag, Dorm-Ready meal, or Instamart fuel item to begin.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5 pb-2">
          {/* Items list */}
          <div className="rounded-2xl border border-swiggy-surface bg-swiggy-white p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-swiggy-slate">
                Pooled Items ({pricing.itemCount})
              </span>
              <button
                onClick={clearCart}
                className="flex items-center gap-1 text-[10.5px] text-swiggy-slate hover:text-red-500"
              >
                <Trash2 className="w-3 h-3" /> Clear
              </button>
            </div>
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <FssaiBadge isVeg={item.isVeg} />
                  <div className="min-w-0">
                    <div className="text-[12px] font-semibold text-swiggy-charcoal truncate">{item.name}</div>
                    <div className="text-[10px] text-swiggy-slate">
                      {item.source === 'instamart' ? 'Instamart · Pooled' : item.isFlashStash ? 'Flash-Stash Surplus' : item.restaurantName}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center border border-swiggy-green/40 rounded-lg overflow-hidden bg-swiggy-white">
                    <button
                      onClick={() => decrementCartItem(item.id)}
                      className="px-1.5 py-1 text-swiggy-green hover:bg-swiggy-green/10"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 text-[11px] font-bold text-swiggy-charcoal tabular-nums">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => addToCart(item, { source: item.source, bypassGravyGuard: true, skipStashDecrement: true })}
                      className="px-1.5 py-1 text-swiggy-green hover:bg-swiggy-green/10"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="text-[12px] font-bold text-swiggy-charcoal w-10 text-right tabular-nums">
                    ₹{item.price * item.qty}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Focus-Pod Selector */}
          <div className="rounded-2xl bg-swiggy-surface p-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[11.5px] font-display font-bold text-swiggy-charcoal">
                <Users className="w-3.5 h-3.5 text-swiggy-orange" />
                Attach Focus-Pod (Anti-Gaming Lock)
              </span>
              {pricing.podUnlocked && (
                <span className="px-1.5 py-0.5 rounded bg-swiggy-green text-white text-[9px] font-bold">
                  ₹0 FEE UNLOCKED
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {pods.slice(0, 2).map((pod) => (
                <button
                  key={pod.id}
                  onClick={() => setSelectedPodId(pod.id)}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    selectedPod?.id === pod.id
                      ? 'bg-swiggy-white border-swiggy-orange shadow-sm'
                      : 'bg-swiggy-white/60 border-transparent'
                  }`}
                >
                  <div className="text-[11px] font-bold text-swiggy-charcoal truncate">{pod.blockName.replace(' (Off-Peak)', '')}</div>
                  <div className="text-[9.5px] text-swiggy-slate tabular-nums">
                    {pod.joinedCount}/{pod.targetCount} confirmed · +{pod.extraDetourKm} km
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[9.5px] text-swiggy-slate leading-snug">
              <strong>Policy:</strong> Only confirmed orders count toward the 4-student minimum. Pod locks on confirm; fees recalculate if anyone cancels pre-dispatch.
            </p>
          </div>

          {/* Personal "My Fee Limit" slider */}
          <div className="rounded-2xl border border-swiggy-charcoal/10 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-display font-bold text-swiggy-charcoal">My Fee Limit (Personal Ceiling)</span>
              <span className="font-display font-extrabold text-swiggy-orange tabular-nums">₹{user.myFeeLimit}</span>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={5}
              value={user.myFeeLimit}
              onChange={(e) => setUser((prev) => ({ ...prev, myFeeLimit: Number(e.target.value) }))}
              className="w-full swiggy-slider"
            />
            <div className="flex items-center justify-between text-[9.5px] text-swiggy-slate">
              <span>Strict (₹10)</span>
              <span>
                {pricing.exceedsFeeLimit
                  ? '⚠️ Fee exceeds limit → triggers 2-min Deadline Screen'
                  : 'Within your fee ceiling'}
              </span>
              <span>Flex (₹50)</span>
            </div>
          </div>

          {/* Mess-Skip Rebate toggle */}
          <div className="rounded-2xl border border-swiggy-green/30 bg-swiggy-green/5 px-3 py-2 flex items-center justify-between gap-2">
            <div className="text-[11px]">
              <div className="font-display font-bold text-swiggy-charcoal flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-swiggy-green" />
                Mess-Skip Dinner Voucher
              </div>
              <div className="text-[9.5px] text-swiggy-slate">
                {user.messVoucherAmount > 0 ? `−₹${user.messVoucherAmount} applied to this checkout` : 'Tap to activate ₹30 hostel rebate'}
              </div>
            </div>
            <button
              onClick={toggleMessSkip}
              className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-colors ${
                user.messVoucherAmount > 0
                  ? 'bg-swiggy-green text-white'
                  : 'bg-swiggy-white border border-swiggy-green text-swiggy-green'
              }`}
            >
              {user.messVoucherAmount > 0 ? 'ON (−₹30)' : 'Apply ₹30'}
            </button>
          </div>

          {/* Bill Breakdown */}
          <div className="rounded-2xl bg-swiggy-surface p-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between text-swiggy-slate">
              <span>Item Total</span>
              <span className="tabular-nums font-medium text-swiggy-charcoal">₹{pricing.foodSubtotal}</span>
            </div>
            {pricing.applicableVoucher > 0 && (
              <div className="flex justify-between text-swiggy-green font-semibold">
                <span>Mess-Skip Credit Loop</span>
                <span className="tabular-nums">−₹{pricing.applicableVoucher}</span>
              </div>
            )}
            <div className="flex justify-between text-swiggy-slate">
              <span>Delivery Fee {pricing.podUnlocked ? '(Focus-Pod)' : ''}</span>
              <span className={`tabular-nums font-semibold ${pricing.baseDeliveryFee === 0 ? 'text-swiggy-green' : 'text-swiggy-charcoal'}`}>
                {pricing.baseDeliveryFee === 0 ? '₹0 FREE' : `₹${pricing.baseDeliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-swiggy-slate">
              <span>Platform Fee</span>
              <span className={`tabular-nums font-semibold ${pricing.platformFee === 0 ? 'text-swiggy-green' : 'text-swiggy-charcoal'}`}>
                {pricing.platformFee === 0 ? '₹0 WAIVED' : `₹${pricing.platformFee}`}
              </span>
            </div>
            <div className="pt-2 border-t border-swiggy-charcoal/10 flex justify-between font-display font-extrabold text-[14.5px] text-swiggy-charcoal">
              <span>To Pay (Net)</span>
              <span className="tabular-nums">₹{pricing.netPayable}</span>
            </div>
          </div>

          {/* Option-B Block-Max Payment & Rail Selector */}
          <div className="rounded-2xl border border-swiggy-charcoal/15 bg-swiggy-white p-2.5 space-y-2">
            <div className="flex items-start gap-2">
              <Lock className="w-4 h-4 text-swiggy-orange shrink-0 mt-0.5" />
              <div className="text-[10.5px] leading-snug text-swiggy-slate">
                <strong className="text-swiggy-charcoal">{activeRail.label}:</strong>{' '}
                {pricing.podUnlocked ? (
                  <>
                    Approved max <strong className="text-swiggy-charcoal tabular-nums">₹{pricing.maxAuthAmount}</strong> (incl. up to ₹{maxFeeAuth} fee) → Captured{' '}
                    <strong className="text-swiggy-green tabular-nums">₹{pricing.netPayable}</strong> (₹{pricing.totalFees} fee). Balance: ₹{user.swiggyMoneyBalance}.
                  </>
                ) : (
                  <>
                    Authorises up to <strong className="text-swiggy-charcoal tabular-nums">₹{pricing.maxAuthAmount}</strong> and captures actual{' '}
                    <strong className="text-swiggy-green tabular-nums">₹{pricing.netPayable}</strong> (₹{pricing.totalFees} fee). Balance: ₹{user.swiggyMoneyBalance}.
                  </>
                )}
              </div>
            </div>

            <div className="space-y-1">
              {paymentRails.map((rail) => {
                const active = rail.id === paymentRail;
                return (
                  <button
                    key={rail.id}
                    type="button"
                    onClick={() => setPaymentRail(rail.id)}
                    className={`w-full px-2.5 py-1.5 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-swiggy-orange/10 border-swiggy-orange text-swiggy-charcoal'
                        : 'bg-swiggy-surface/60 border-transparent text-swiggy-slate hover:bg-swiggy-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10.5px] font-bold">
                      <span>{rail.label}</span>
                      {active && <span className="text-[9px] text-swiggy-orange uppercase">Selected</span>}
                    </div>
                    <div className="text-[9.5px] text-swiggy-slate leading-tight mt-0.5">{rail.note}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Gate & Photo Drop */}
          <div className="flex items-center justify-between gap-2 text-[10.5px] px-1">
            <button
              onClick={() => setActiveSheet({ type: 'gate-map' })}
              className="flex items-center gap-1 text-swiggy-charcoal font-semibold hover:text-swiggy-orange"
            >
              <MapPin className="w-3.5 h-3.5 text-swiggy-orange" />
              Gate: {activeGate.shortName}
            </button>
            <button
              onClick={() => setActiveSheet({ type: 'photo-drop' })}
              className="flex items-center gap-1 text-swiggy-charcoal font-semibold hover:text-swiggy-orange"
            >
              <Camera className="w-3.5 h-3.5 text-swiggy-green" />
              {contextMode === 'lab' ? 'Photo Drop Ready' : 'Set Photo Drop'}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-1">
            {pricing.exceedsFeeLimit && (
              <button
                onClick={openDeadlineScreen}
                className="w-full py-2.5 rounded-2xl bg-swiggy-orange/15 border border-swiggy-orange text-swiggy-orange font-display font-extrabold text-[12px] flex items-center justify-center gap-1.5"
              >
                <AlarmClock className="w-4 h-4" />
                Fee Exceeds ₹{user.myFeeLimit} · Open 2-Min Deadline Screen
              </button>
            )}

            <button
              onClick={() => placeOrder()}
              className="w-full py-3 rounded-2xl bg-swiggy-green hover:bg-[#4e9738] text-white font-display font-extrabold text-[13.5px] flex items-center justify-center gap-2 shadow-swiggy-float transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              {offlineQueued
                ? `Queue Offline · ₹${pricing.netPayable}`
                : `Authorise & Pay ₹${pricing.netPayable}`}
            </button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
