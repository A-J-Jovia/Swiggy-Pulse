import React from 'react';
import { QrCode, CheckCircle2, Leaf, Clock } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

export default function MessSkipCard() {
  const { user, setActiveSheet, toggleMessSkip } = usePulse();
  const active = user.messDinnerSkipped;

  return (
    <div
      className={`rounded-2xl p-3.5 border transition-all shadow-swiggy-card h-full flex flex-col justify-between gap-2.5 ${
        active
          ? 'bg-swiggy-green/8 border-swiggy-green/35'
          : 'bg-swiggy-white border-swiggy-charcoal/10'
      }`}
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              active ? 'bg-swiggy-green text-white' : 'bg-swiggy-orange/12 text-swiggy-orange'
            }`}
          >
            {active ? <CheckCircle2 className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal">
                {active ? '₹30 Mess-Skip Active' : 'Mess-Skip Credit'}
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-swiggy-green/12 text-swiggy-green text-[9px] font-bold">
                <Leaf className="w-2.5 h-2.5" /> −1 waste portion
              </span>
            </div>
            <p className="text-[11px] text-swiggy-slate mt-0.5 leading-snug">
              {active
                ? `Auto-applied at checkout · claimed at ${user.messSkipClaimedAt || '6:10 PM'}`
                : 'Skip hostel dinner ≥ 3 hrs ahead via QR check-in to unlock ₹30 Swiggy credit.'}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-swiggy-surface">
        <span className="inline-flex items-center gap-1 text-[10px] text-swiggy-slate font-medium">
          <Clock className="w-3 h-3 text-swiggy-orange" /> Zero ERP · ≥3h advance rule
        </span>
        {active ? (
          <button
            onClick={toggleMessSkip}
            className="px-3 py-1.5 rounded-xl bg-swiggy-white border border-swiggy-green/40 text-swiggy-green text-[11px] font-bold hover:bg-swiggy-green hover:text-white transition-colors"
          >
            Applied
          </button>
        ) : (
          <button
            onClick={() => setActiveSheet({ type: 'mess-qr' })}
            className="px-3 py-1.5 rounded-xl bg-swiggy-orange text-white text-[11px] font-bold hover:bg-[#e67012] transition-colors shadow-sm"
          >
            ₹30 QR Check-In
          </button>
        )}
      </div>
    </div>
  );
}
