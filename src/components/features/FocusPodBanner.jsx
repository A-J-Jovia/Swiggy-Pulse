import React from 'react';
import { Users, Timer, ShieldCheck, ArrowUpRight, AlertTriangle } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

function formatTimer(secs) {
  const safe = Math.max(0, secs || 0);
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function FocusPodBanner() {
  const { pods, selectedPodId, joinPod, setActiveTab, setActiveSheet } = usePulse();
  const blockAPod = pods.find((p) => p.id === 'pod-block-a') || pods[0];
  const progressPct = Math.min(100, Math.round((blockAPod.joinedCount / blockAPod.targetCount) * 100));
  const unlocked = blockAPod.joinedCount >= blockAPod.targetCount;
  const isSelected = selectedPodId === blockAPod.id;

  return (
    <div className="rounded-2xl bg-gradient-to-br from-[#FFF8F2] via-[#FFFFFF] to-[#F4FBF2] border border-[#FC8019]/35 text-[#282C3F] p-3.5 shadow-swiggy-card space-y-2.5 h-full flex flex-col justify-between">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#FC8019] text-white text-[9px] font-bold uppercase tracking-wide">
              <Users className="w-2.5 h-2.5" /> Focus-Pod
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] text-[#686B78] font-mono tabular-nums">
              <Timer className="w-3 h-3 text-[#FC8019]" />
              {formatTimer(blockAPod.timeLeftSeconds)} left
            </span>
          </div>
          <h3 className="font-display font-extrabold text-[14px] mt-1 leading-tight text-[#282C3F]">
            {blockAPod.blockName} · {blockAPod.joinedCount}/{blockAPod.targetCount} joined
          </h3>
          <p className="text-[10.5px] text-[#686B78] mt-0.5">
            {unlocked
              ? '₹0 delivery & platform fee unlocked on 1 pooled rider trip.'
              : '1 more ₹75+ cart drops delivery & platform fees to ₹0.'}
          </p>
        </div>

        <button
          onClick={() => setActiveTab('pods')}
          className="p-1.5 rounded-lg bg-[#F2F2F5] hover:bg-[#FC8019]/15 text-[#282C3F] hover:text-[#FC8019] transition-colors shrink-0"
          title="View all pods & safeguards"
        >
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="w-full h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              unlocked ? 'bg-[#60B246]' : 'bg-[#FC8019]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[9.5px] text-[#686B78]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#60B246]" />
            Detour +{blockAPod.extraDetourKm} km (≤ {blockAPod.detourCapKm} km cap)
          </span>
          <span>Pod locks on confirm</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => joinPod(blockAPod.id)}
          className={`flex-1 py-1.5 rounded-xl font-display font-extrabold text-[11.5px] transition-colors ${
            unlocked
              ? 'bg-[#60B246] hover:bg-[#4e9738] text-white'
              : 'bg-[#FC8019] hover:bg-[#e67012] text-white'
          }`}
        >
          {unlocked
            ? '₹0 Fee Locked · Attach Order'
            : isSelected
              ? 'Confirm Slot → Unlock ₹0'
              : 'Join Pod → ₹0 Delivery'}
        </button>
        <button
          onClick={() => setActiveSheet({ type: 'off-peak' })}
          className="px-2.5 py-1.5 rounded-xl bg-[#F2F2F5] hover:bg-[#E5E6EC] text-[#282C3F] text-[10px] font-semibold flex items-center gap-1 whitespace-nowrap transition-colors"
          title="Preview Off-Peak Pod Fallback"
        >
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Fallback
        </button>
      </div>
    </div>
  );
}
