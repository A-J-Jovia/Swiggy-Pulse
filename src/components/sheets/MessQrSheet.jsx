import React, { useState } from 'react';
import { QrCode, CheckCircle2, Clock, Leaf } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { CAMPUS_INFO } from '../../data/campusConfig';

export default function MessQrSheet({ onClose }) {
  const { activateMessSkip } = usePulse();
  const [scanning, setScanning] = useState(false);

  const handleSimulateScan = () => {
    setScanning(true);
    setTimeout(() => {
      activateMessSkip(true);
    }, 650);
  };

  return (
    <BottomSheet
      title="Mess-Skip QR Check-In"
      subtitle={`${CAMPUS_INFO.messName} · Zero ERP integration required`}
      onClose={onClose}
    >
      <div className="space-y-3.5 text-center">
        <div className="mx-auto w-44 h-44 rounded-3xl bg-swiggy-charcoal p-4 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute inset-3 border-2 border-swiggy-orange/70 rounded-2xl pointer-events-none" />
          <QrCode className={`w-24 h-24 text-white ${scanning ? 'animate-pulse text-swiggy-green' : ''}`} />
          <span className="mt-1 text-[9.5px] font-mono text-white/70">
            {scanning ? 'Verifying QR token...' : 'MESS-A-DINNER-QR'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-left">
          <div className="p-2.5 rounded-xl bg-swiggy-surface">
            <div className="flex items-center gap-1 text-[10px] text-swiggy-slate">
              <Clock className="w-3 h-3 text-swiggy-orange" /> Lead Time
            </div>
            <div className="font-display font-bold text-[12px] text-swiggy-charcoal mt-0.5">
              4.5 hrs ahead (≥ 3h)
            </div>
          </div>
          <div className="p-2.5 rounded-xl bg-swiggy-green/10">
            <div className="flex items-center gap-1 text-[10px] text-swiggy-green">
              <Leaf className="w-3 h-3" /> Credit Earned
            </div>
            <div className="font-display font-extrabold text-[12px] text-swiggy-green mt-0.5">
              ₹30 One-Night Voucher
            </div>
          </div>
        </div>

        <p className="text-[11px] text-swiggy-slate leading-snug">
          Marking your skip saves 1 prepaid mess portion (est. 15–20% waste reduction) and instantly credits Swiggy Money tonight.
        </p>

        <button
          onClick={handleSimulateScan}
          disabled={scanning}
          className="w-full py-3 rounded-2xl bg-swiggy-orange hover:bg-[#e67012] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5 transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" />
          {scanning ? 'Claiming ₹30 Voucher...' : 'Scan Mess QR & Unlock ₹30'}
        </button>
      </div>
    </BottomSheet>
  );
}
