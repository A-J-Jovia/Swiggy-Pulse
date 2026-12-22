import React from 'react';
import { AlertTriangle, Truck, Users, CalendarClock } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { mcpEngine } from '../../services/mcpEngine';

export default function OffPeakFallbackSheet({ onClose }) {
  const { joinPod, setSelectedPodId, setDemoClock, appendLogs, showToast } = usePulse();

  return (
    <BottomSheet
      title="Off-Peak Pod Fallback"
      subtitle="Hostel Block C Pod hit 2/4 joiners at 3:00 PM — pick your path"
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-900 leading-snug">
            Only <strong>2 confirmed orders</strong> met the ₹75 minimum inside the 15-minute window. No unfair cancellation lock-in — choose how to proceed:
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedPodId(null);
            appendLogs(
              mcpEngine.customLocalEvent({
                tool: 'off_peak_fallback_selected',
                note: 'Detached underfilled pod and switched to standalone rider delivery (₹40 fee)',
                request: { action: 'standalone_delivery' },
                response: { pod_id: null, delivery_fee_inr: 40, mode: 'STANDALONE' }
              })
            );
            showToast('Switched to standalone rider delivery (₹40 fee)', 'dark');
            onClose();
          }}
          className="w-full p-3 rounded-2xl border border-swiggy-charcoal/15 bg-swiggy-white hover:border-swiggy-orange text-left flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-swiggy-surface flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4 text-swiggy-charcoal" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-[12.5px] text-swiggy-charcoal">
              Regular Delivery Now
            </div>
            <div className="text-[10.5px] text-swiggy-slate">Dedicated rider · ₹40 fee (no waiting)</div>
          </div>
        </button>

        <button
          onClick={() => {
            joinPod('pod-block-a');
            onClose();
          }}
          className="w-full p-3 rounded-2xl border-2 border-swiggy-green bg-swiggy-green/5 text-left flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-swiggy-green text-white flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-[12.5px] text-swiggy-charcoal">
              Join Nearby Hostel Block A Pod
            </div>
            <div className="text-[10.5px] text-swiggy-green font-semibold">
              3/4 confirmed · +0.4 km detour (≤ 1 km cap) · ₹0 fee
            </div>
          </div>
        </button>

        <button
          onClick={() => {
            setDemoClock('commute');
            onClose();
          }}
          className="w-full p-3 rounded-2xl border border-swiggy-charcoal/15 bg-swiggy-white hover:border-swiggy-orange text-left flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-swiggy-orange/15 flex items-center justify-center shrink-0">
            <CalendarClock className="w-4 h-4 text-swiggy-orange" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-display font-bold text-[12.5px] text-swiggy-charcoal">
              Move to Scheduled Evening Window
            </div>
            <div className="text-[10.5px] text-swiggy-slate">Batch automatically into 5:30 PM peak pod</div>
          </div>
        </button>
      </div>
    </BottomSheet>
  );
}
