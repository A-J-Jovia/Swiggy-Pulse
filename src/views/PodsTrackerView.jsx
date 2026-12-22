import React, { useState } from 'react';
import {
  Users,
  Timer,
  ShieldCheck,
  AlertTriangle,
  Camera,
  CheckCircle2,
  MapPin,
  Lock,
  Star,
  ThumbsUp,
  ThumbsDown,
  LogOut,
  Pencil
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';

function formatTimer(secs) {
  const safe = Math.max(0, secs || 0);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function PodsTrackerView() {
  const {
    pods,
    selectedPodId,
    user,
    joinPod,
    leavePod,
    simulatePeerJoinPod,
    orders,
    setActiveSheet,
    photoDropProof,
    submitDishRating
  } = usePulse();

  const [orderDrafts, setOrderDrafts] = useState({});
  const [editingOrderId, setEditingOrderId] = useState(null);

  const getDraft = (order) =>
    orderDrafts[order.id] || {
      stars: order.userRating || 5,
      verdict: order.userVerdict || 'loved',
      comment: order.userComment || ''
    };

  const updateDraft = (order, patch) => {
    setOrderDrafts((prev) => ({
      ...prev,
      [order.id]: {
        ...getDraft(order),
        ...patch
      }
    }));
  };

  return (
    <div className="space-y-5 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-extrabold text-[18px] text-swiggy-charcoal">
            Focus-Pods &amp; Order Tracker
          </h2>
          <p className="text-[11.5px] text-swiggy-slate">
            Live across tabs · Anti-gaming lock · 1 km detour cap
          </p>
        </div>
        <button
          onClick={() => setActiveSheet({ type: 'photo-drop' })}
          className="px-3 py-1.5 rounded-xl bg-swiggy-white border border-swiggy-charcoal/15 text-swiggy-charcoal text-[11px] font-bold flex items-center gap-1.5 hover:bg-swiggy-orange hover:text-white hover:border-swiggy-orange transition-colors"
        >
          <Camera className="w-3.5 h-3.5" /> Photo Drop
        </button>
      </div>

      {/* Active Orders */}
      {orders.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-swiggy-slate">
            Your Active Orders ({orders.length})
          </h3>
          {orders.map((order) => {
            const draft = getDraft(order);
            const isEditing = !order.rated || editingOrderId === order.id;
            const firstItem = order.items[0];

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-swiggy-green/40 bg-swiggy-green/5 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-swiggy-green" />
                      <span className="font-display font-extrabold text-[13px] text-swiggy-charcoal font-mono">
                        {order.id}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-swiggy-green text-white text-[9px] font-bold">
                        {order.status}
                      </span>
                    </div>
                    <div className="text-[10.5px] text-swiggy-slate mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-swiggy-orange" />
                      {order.gate.shortName} · {order.handOffMode}
                    </div>
                  </div>
                  <div className="text-right tabular-nums">
                    <div className="font-display font-extrabold text-[14.5px] text-swiggy-charcoal">
                      ₹{order.netPayable}
                    </div>
                    <div className="text-[9.5px] text-swiggy-green font-semibold">
                      Auth ₹{order.authorizedMax}
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-swiggy-charcoal/90 font-medium">
                  {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                </div>

                {/* Written Review + Independent 1-5 Star & Loved/Meh Rating Card */}
                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!firstItem) return;
                      submitDishRating({
                        restaurantId: firstItem.restaurantId,
                        dish: firstItem,
                        rating: draft.stars,
                        verdict: draft.verdict,
                        comment: draft.comment,
                        orderId: order.id
                      });
                      setEditingOrderId(null);
                    }}
                    className="rounded-xl bg-white border border-swiggy-charcoal/10 p-3 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-display font-bold text-swiggy-charcoal">
                        Rate {firstItem?.name || 'this dish'}
                      </span>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => updateDraft(order, { stars: n })}
                            aria-label={`Rate ${n} stars`}
                            className="p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={`w-4 h-4 ${
                                n <= draft.stars
                                  ? 'text-swiggy-orange fill-swiggy-orange'
                                  : 'text-swiggy-charcoal/25'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="ml-1 text-[10px] font-mono text-swiggy-slate tabular-nums">
                          {draft.stars}.0
                        </span>
                      </div>
                    </div>

                    {/* Independent Loved / Meh Sentiment Toggle (does NOT overwrite stars) */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateDraft(order, { verdict: 'loved' })}
                        className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                          draft.verdict === 'loved'
                            ? 'bg-swiggy-green text-white border-swiggy-green'
                            : 'bg-swiggy-surface text-swiggy-charcoal border-transparent hover:border-swiggy-green/40'
                        }`}
                      >
                        <ThumbsUp className="w-3 h-3" /> Loved
                      </button>
                      <button
                        type="button"
                        onClick={() => updateDraft(order, { verdict: 'meh' })}
                        className={`flex-1 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 border transition-colors ${
                          draft.verdict === 'meh'
                            ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-swiggy-surface text-swiggy-charcoal border-transparent hover:border-amber-300'
                        }`}
                      >
                        <ThumbsDown className="w-3 h-3" /> Meh
                      </button>
                    </div>

                    {/* Written campus verdict + Submit Review */}
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={draft.comment}
                        onChange={(e) => updateDraft(order, { comment: e.target.value })}
                        placeholder="Write a quick campus verdict for this dish (optional)..."
                        className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-swiggy-surface/70 border border-swiggy-charcoal/15 text-[11px] text-swiggy-charcoal placeholder:text-swiggy-slate focus:outline-none focus:border-swiggy-orange focus:bg-white"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-swiggy-orange hover:bg-[#e57012] text-white font-display font-extrabold text-[11px] shrink-0 transition-colors"
                      >
                        Submit Review
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="rounded-xl bg-white/90 border border-swiggy-green/35 px-3 py-2 flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-swiggy-green">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          Review Posted ✓ · {order.userRating || 5}★ ({order.userVerdict === 'meh' ? 'Meh' : 'Loved'})
                        </span>
                      </div>
                      {order.userComment && (
                        <p className="text-[10.5px] text-swiggy-charcoal/80 leading-snug">
                          &ldquo;{order.userComment}&rdquo;
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingOrderId(order.id)}
                      className="px-2 py-1 rounded-lg bg-swiggy-surface hover:bg-swiggy-orange/15 text-swiggy-charcoal text-[10px] font-bold flex items-center gap-1 shrink-0 transition-colors"
                    >
                      <Pencil className="w-2.5 h-2.5" /> Edit
                    </button>
                  </div>
                )}

                {(order.proofUrl || photoDropProof?.dataUrl) && (
                  <img
                    src={order.proofUrl || photoDropProof?.dataUrl}
                    alt="Drop proof"
                    className="w-full rounded-xl border border-swiggy-charcoal/10"
                  />
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Pods List */}
      <section className="space-y-2.5">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-swiggy-slate">
          Campus Hostel &amp; Lab Pods
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {pods.map((pod) => {
            const unlocked = pod.joinedCount >= pod.targetCount;
            const overDetour = pod.extraDetourKm > pod.detourCapKm;
            const progress = Math.min(100, Math.round((pod.joinedCount / pod.targetCount) * 100));
            const isSelected = selectedPodId === pod.id;
            const userJoined = pod.participants.some((p) => p.id === user.id);

            return (
              <div
                key={pod.id}
                className={`rounded-2xl border p-3.5 bg-swiggy-white shadow-swiggy-card space-y-2.5 ${
                  overDetour
                    ? 'border-amber-300'
                    : unlocked
                      ? 'border-swiggy-green/50'
                      : isSelected
                        ? 'border-swiggy-orange'
                        : 'border-swiggy-surface'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-display font-extrabold text-[13px] text-swiggy-charcoal">
                        {pod.blockName}
                      </span>
                      {unlocked && (
                        <span className="px-1.5 py-0.5 rounded bg-swiggy-green text-white text-[9px] font-bold">
                          ₹0 UNLOCKED
                        </span>
                      )}
                      {overDetour && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold">
                          DETOUR SPLIT
                        </span>
                      )}
                    </div>
                    <div className="text-[10.5px] text-swiggy-slate mt-0.5">
                      {pod.dropPoint} · Min ₹{pod.minCartValue}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-mono font-bold text-swiggy-orange tabular-nums shrink-0">
                    <Timer className="w-3.5 h-3.5" />
                    {formatTimer(pod.timeLeftSeconds)}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[10.5px] font-semibold">
                    <span className="text-swiggy-charcoal tabular-nums">
                      {pod.joinedCount}/{pod.targetCount} confirmed orders
                    </span>
                    <span className={overDetour ? 'text-amber-700' : 'text-swiggy-green'}>
                      +{pod.extraDetourKm} km / {pod.detourCapKm} km cap
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-swiggy-surface overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        overDetour ? 'bg-amber-500' : unlocked ? 'bg-swiggy-green' : 'bg-swiggy-orange'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Participants preview */}
                <div className="space-y-1 bg-swiggy-surface rounded-xl p-2">
                  {pod.participants.slice(0, 4).map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-swiggy-charcoal truncate">{p.name}</span>
                      <span className="text-swiggy-slate truncate ml-2">{p.item}</span>
                    </div>
                  ))}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 flex-wrap">
                  {overDetour ? (
                    <div className="flex-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-2.5 py-2 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Exceeds 1 km rider detour cap — auto-forming separate trip
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => joinPod(pod.id)}
                        className={`flex-1 py-2 rounded-xl font-display font-extrabold text-[11px] transition-colors ${
                          unlocked
                            ? 'bg-swiggy-green text-white'
                            : 'bg-swiggy-orange text-white hover:bg-[#e57012]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {pod.isLocked ? <Lock className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                          {unlocked ? 'Pod Locked · Attach Cart' : 'Join Pod (Confirmed)'}
                        </span>
                      </button>

                      {userJoined && pod.status !== 'dispatched' && (
                        <button
                          type="button"
                          onClick={() => leavePod(pod.id)}
                          className="px-2.5 py-2 rounded-xl bg-swiggy-surface hover:bg-red-50 border border-swiggy-charcoal/10 hover:border-red-300 text-swiggy-slate hover:text-red-600 text-[10px] font-bold inline-flex items-center gap-1 transition-colors"
                          title="Leave pod — triggers anti-gaming live fee recalculation"
                        >
                          <LogOut className="w-3 h-3" />
                          Leave Pod
                        </button>
                      )}

                      {pod.id === 'pod-block-c' && (
                        <button
                          onClick={() => setActiveSheet({ type: 'off-peak' })}
                          className="px-2.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold"
                        >
                          Fallback
                        </button>
                      )}
                      {pod.id === 'pod-block-a' && !unlocked && (
                        <button
                          onClick={() => simulatePeerJoinPod('pod-block-a')}
                          className="px-2.5 py-2 rounded-xl bg-swiggy-surface text-swiggy-charcoal text-[10px] font-bold hover:bg-swiggy-charcoal hover:text-white transition-colors"
                        >
                          +1 Peer
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="rounded-xl bg-swiggy-surface p-2.5 flex items-start gap-2 text-[10px] text-swiggy-slate leading-snug">
        <ShieldCheck className="w-4 h-4 text-swiggy-green shrink-0 mt-0.5" />
        <span>
          <strong className="text-swiggy-charcoal">Anti-Gaming Safeguard:</strong> Only confirmed orders count toward the 4-cart minimum. Leaving a pod immediately recalculates remaining members&apos; fees across open browser tabs via BroadcastChannel.
        </span>
      </div>
    </div>
  );
}
