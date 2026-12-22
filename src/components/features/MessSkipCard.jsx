import React from 'react';
import { QrCode, CheckCircle2, Leaf, Clock } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

export default function MessSkipCard() {
  const { user, setActiveSheet, toggleMessSkip } = usePulse();
  const active = user.messDinnerSkipped;

  return (
    <div
      className={`rounded-2xl p-3 border transition-all shadow-swiggy-card ${
        active
          ? 'bg-swiggy-green/10 border-swiggy-green/35'
          : 'bg-gradient-to-r from-[#FFF7F0] to-[#FFFFFF] border-swiggy-orange/25'
      }`}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              active ? 'bg-swiggy-green text-white' : 'bg-swiggy-orange/15 text-swiggy-orange'
            }`}
          >
            {active ? <CheckCircle2 className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display font-extrabold text-[12.5px] text-swiggy-charcoal">
                {active ? '₹30 Mess-Skip Rebate Active' : 'Mess-Skip Credit Loop'}
              </span>
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-swiggy-green/15 text-swiggy-green text-[9px] font-bold">
                <Leaf className="w-2.5 h-2.5" /> −1 waste portion
              </span>
            </div>
            <p className="text-[10.5px] text-swiggy-slate mt-0.5 leading-snug">
              {active
                ? `Auto-applied at checkout · Tonight's dinner skipped at ${user.messSkipClaimedAt || '6:10 PM'}`
                : 'Skip hostel dinner ≥ 3 hrs ahead via QR check-in to unlock ₹30 Swiggy credit.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          {active ? (
            <button
              onClick={toggleMessSkip}
              className="px-2.5 py-1.5 rounded-xl bg-swiggy-white border border-swiggy-green/40 text-swiggy-green text-[10.5px] font-bold hover:bg-swiggy-green hover:text-white transition-colors"
            >
              Applied
            </button>
          ) : (
            <button
              onClick={() => setActiveSheet({ type: 'mess-qr' })}
              className="px-2.5 py-1.5 rounded-xl bg-swiggy-orange text-white text-[10.5px] font-bold hover:bg-[#e67012] transition-colors shadow-sm"
            >
              Scan QR
            </button>
          )}
          <span className="inline-flex items-center gap-0.5 text-[9px] text-swiggy-slate">
            <Clock className="w-2.5 h-2.5" /> ≥3h rule
          </span>
        </div>
      </div>
    </div>
  );
}
