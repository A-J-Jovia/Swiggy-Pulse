import React from 'react';
import {
  Users,
  Timer,
  ShieldCheck,
  Lock,
  Sparkles,
  AlarmClock,
  Minus,
  Plus,
  Trash2,
  Camera,
  ShoppingBag
} from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import { FssaiBadge } from '../common/SwiggyAddButton';

function formatTimer(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function DesktopSidebar() {
  const {
    cart,
    pricing,
    user,
    setUser,
    selectedPod,
    pods,
    joinPod,
    simulatePeerJoinPod,
    addToCart,
    decrementCartItem,
    clearCart,
    toggleMessSkip,
    openDeadlineScreen,
    placeOrder,
    loadFlagshipDemoCart,
    setActiveSheet,
    offlineQueued,
    paymentRail,
    setPaymentRail,
    inspectorOpen
  } = usePulse();

  const paymentRails = [
    { id: 'wallet-lock', short: 'Wallet Lock', note: 'Instant max hold, captures lower final fee' },
    { id: 'card-hold', short: 'Card Hold', note: 'Tokenized card pre-auth, zero refund wait' },
    { id: 'upi-pod-lock', short: 'UPI at Lock', note: 'Standard UPI has no pre-auth hold — pay at lock' }
  ];
  const activeRail = paymentRails.find((r) => r.id === paymentRail) || paymentRails[0];

  const blockAPod = pods.find((p) => p.id === 'pod-block-a') || selectedPod || pods[0];
  const progressPct = Math.min(100, Math.round((blockAPod.joinedCount / blockAPod.targetCount) * 100));
  const podUnlocked = blockAPod.joinedCount >= blockAPod.targetCount;

  return (
    <aside
      className={`${
        inspectorOpen ? 'hidden 2xl:flex' : 'hidden xl:flex'
      } flex-col w-[268px] shrink-0 sticky top-[64px] h-[calc(100vh-64px)] overflow-y-auto inspector-scroll p-3.5 gap-3 border-l border-swiggy-charcoal/10 bg-swiggy-white`}
    >
      {/* Live Focus-Pod Card */}
      <div className="rounded-2xl bg-swiggy-charcoal text-white p-3.5 shadow-swiggy-card space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-swiggy-orange text-white text-[9px] font-bold uppercase tracking-wide">
            <Users className="w-2.5 h-2.5" /> Active Pod
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] font-mono text-white/80 tabular-nums">
            <Timer className="w-3 h-3 text-swiggy-orange" />
            {formatTimer(blockAPod.timeLeftSeconds)}
          </span>
        </div>

        <div>
          <h3 className="font-display font-extrabold text-[13.5px] leading-tight">
            {blockAPod.blockName} · {blockAPod.joinedCount}/{blockAPod.targetCount}
          </h3>
          <p className="text-[10.5px] text-white/70 mt-0.5">
            {podUnlocked
              ? '₹0 delivery & platform fees UNLOCKED!'
              : '1 more ₹75+ order drops delivery to ₹0'}
          </p>
        </div>

        <div className="w-full h-2 rounded-full bg-white/15 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              podUnlocked ? 'bg-swiggy-green' : 'bg-swiggy-orange'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[9.5px] text-white/65">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-swiggy-green" />
            Detour +{blockAPod.extraDetourKm} km / {blockAPod.detourCapKm} km
          </span>
          <span>Anti-gaming lock</span>
        </div>

        <div className="flex gap-1.5">
          <button
            onClick={() => joinPod(blockAPod.id)}
            className={`flex-1 py-1.5 rounded-xl font-display font-extrabold text-[11px] transition-colors ${
              podUnlocked ? 'bg-swiggy-green text-white' : 'bg-swiggy-orange hover:bg-[#e57012] text-white'
            }`}
          >
            {podUnlocked ? '₹0 Locked' : 'Join Pod'}
          </button>
          <button
            onClick={() => simulatePeerJoinPod(blockAPod.id)}
            className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-[10.5px] font-bold transition-colors"
            title="Simulate neighbor joining across tabs"
          >
            +1 Peer
          </button>
        </div>
      </div>

      {/* Live Sticky Cart & Checkout Panel */}
      <div className="flex-1 flex flex-col rounded-2xl border border-swiggy-charcoal/10 bg-swiggy-white shadow-swiggy-card overflow-hidden">
        <div className="px-3.5 py-2.5 bg-swiggy-surface/80 border-b border-swiggy-charcoal/8 flex items-center justify-between">
          <h3 className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal">
            Your Cart ({pricing.itemCount})
          </h3>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-[10.5px] text-swiggy-slate hover:text-red-500 flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="p-5 flex-1 flex flex-col items-center justify-center text-center gap-2.5">
            <div className="w-14 h-14 rounded-2xl bg-swiggy-surface flex items-center justify-center text-swiggy-orange">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <div className="font-display font-bold text-[13px] text-swiggy-charcoal">
                Good food is always cooking
              </div>
              <p className="text-[11px] text-swiggy-slate mt-0.5 leading-snug">
                Add items from the grid or load our flagship exam-night flow below.
              </p>
            </div>
            <button
              onClick={loadFlagshipDemoCart}
              className="mt-1 w-full py-2 rounded-xl bg-swiggy-orange hover:bg-[#e57012] text-white font-display font-extrabold text-[11.5px] flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Load ₹49 Flagship Checkout
            </button>
          </div>
        ) : (
          <div className="p-3.5 flex-1 flex flex-col gap-3">
            {/* Cart items */}
            <div className="space-y-2.5 max-h-[210px] overflow-y-auto inspector-scroll pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-start gap-1.5 min-w-0">
                    <div className="mt-0.5">
                      <FssaiBadge isVeg={item.isVeg} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11.5px] font-semibold text-swiggy-charcoal leading-tight truncate">
                        {item.name}
                      </div>
                      <div className="text-[9.5px] text-swiggy-slate">
                        {item.source === 'instamart'
                          ? 'Instamart'
                          : item.isFlashStash
                            ? 'Flash-Stash'
                            : 'Food'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="flex items-center border border-swiggy-green/50 rounded-lg overflow-hidden">
                      <button
                        onClick={() => decrementCartItem(item.id)}
                        className="px-1.5 py-0.5 text-swiggy-green hover:bg-swiggy-green/10"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <span className="px-1.5 text-[10.5px] font-bold text-swiggy-charcoal tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        onClick={() =>
                          addToCart(item, { source: item.source, bypassGravyGuard: true, skipStashDecrement: true })
                        }
                        className="px-1.5 py-0.5 text-swiggy-green hover:bg-swiggy-green/10"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                    <span className="text-[11px] font-bold text-swiggy-charcoal w-9 text-right tabular-nums">
                      ₹{item.price * item.qty}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Mess-Skip quick toggle */}
            <div className="rounded-xl bg-swiggy-green/8 border border-swiggy-green/25 px-2.5 py-2 flex items-center justify-between">
              <div className="text-[10.5px]">
                <div className="font-bold text-swiggy-charcoal">Mess-Skip Credit</div>
                <div className="text-[9.5px] text-swiggy-slate">
                  {user.messVoucherAmount > 0 ? '−₹30 applied' : 'Tap to claim ₹30'}
                </div>
              </div>
              <button
                onClick={toggleMessSkip}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                  user.messVoucherAmount > 0
                    ? 'bg-swiggy-green text-white'
                    : 'bg-swiggy-white border border-swiggy-green text-swiggy-green'
                }`}
              >
                {user.messVoucherAmount > 0 ? 'ON' : 'Apply'}
              </button>
            </div>

            {/* My Fee Limit Slider */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-swiggy-charcoal">My Fee Limit</span>
                <span className="font-display font-extrabold text-swiggy-orange tabular-nums">
                  ₹{user.myFeeLimit}
                </span>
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
            </div>

            {/* Bill math */}
            <div className="rounded-xl bg-swiggy-surface p-2.5 space-y-1 text-[11px]">
              <div className="flex justify-between text-swiggy-slate">
                <span>Item Total</span>
                <span className="tabular-nums font-semibold text-swiggy-charcoal">₹{pricing.foodSubtotal}</span>
              </div>
              {pricing.applicableVoucher > 0 && (
                <div className="flex justify-between text-swiggy-green font-semibold">
                  <span>Mess-Skip Rebate</span>
                  <span className="tabular-nums">−₹{pricing.applicableVoucher}</span>
                </div>
              )}
              <div className="flex justify-between text-swiggy-slate">
                <span>Delivery + Platform</span>
                <span className={`tabular-nums font-semibold ${pricing.totalFees === 0 ? 'text-swiggy-green' : 'text-swiggy-charcoal'}`}>
                  {pricing.totalFees === 0 ? '₹0 FREE' : `₹${pricing.totalFees}`}
                </span>
              </div>
              <div className="pt-1.5 border-t border-swiggy-charcoal/10 flex justify-between font-display font-extrabold text-[13.5px] text-swiggy-charcoal">
                <span>To Pay</span>
                <span className="tabular-nums">₹{pricing.netPayable}</span>
              </div>
            </div>

            {/* Option-B Block-Max Payment Rail Selector */}
            <div className="rounded-xl border border-swiggy-charcoal/12 bg-swiggy-surface/60 p-2 space-y-1.5">
              <div className="flex items-start gap-1.5 text-[9.5px] text-swiggy-slate leading-snug">
                <Lock className="w-3 h-3 text-swiggy-orange shrink-0 mt-0.5" />
                <span>
                  <strong className="text-swiggy-charcoal">
                    Approved ₹{pricing.maxAuthAmount} → Captured ₹{pricing.netPayable}
                  </strong>{' '}
                  (₹{pricing.totalFees} fee). {activeRail.note}.
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {paymentRails.map((rail) => (
                  <button
                    key={rail.id}
                    type="button"
                    onClick={() => setPaymentRail(rail.id)}
                    className={`py-1 px-1 rounded-lg text-[9px] font-bold border transition-colors ${
                      rail.id === paymentRail
                        ? 'bg-swiggy-orange text-white border-swiggy-orange'
                        : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/10 hover:border-swiggy-orange/50'
                    }`}
                  >
                    {rail.short}
                  </button>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-1.5 mt-auto">
              {pricing.exceedsFeeLimit && (
                <button
                  onClick={openDeadlineScreen}
                  className="w-full py-2 rounded-xl bg-swiggy-orange/15 border border-swiggy-orange text-swiggy-orange font-display font-extrabold text-[11px] flex items-center justify-center gap-1"
                >
                  <AlarmClock className="w-3.5 h-3.5" /> 2-Min Deadline Screen
                </button>
              )}
              <button
                onClick={() => placeOrder()}
                className="w-full py-2.5 rounded-xl bg-swiggy-green hover:bg-[#4e9738] text-white font-display font-extrabold text-[12.5px] shadow-sm transition-colors"
              >
                {offlineQueued ? `Queue Offline · ₹${pricing.netPayable}` : `Authorise & Pay ₹${pricing.netPayable}`}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick Proof Trigger */}
      <button
        onClick={() => setActiveSheet({ type: 'photo-drop' })}
        className="w-full py-2 rounded-xl bg-swiggy-surface hover:bg-swiggy-orange/10 border border-swiggy-charcoal/10 text-swiggy-charcoal text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
      >
        <Camera className="w-3.5 h-3.5 text-swiggy-orange" />
        Lab-Desk / Curfew Photo Drop
      </button>
    </aside>
  );
}
