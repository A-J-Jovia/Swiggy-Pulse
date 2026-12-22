import React, { useState, useRef, useEffect } from 'react';
import { Camera, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { CAMPUS_INFO } from '../../data/campusConfig';
import { mcpEngine } from '../../services/mcpEngine';

export default function PhotoDropSheet({ onClose }) {
  const { activeGate, user, setUser, setPhotoDropProof, photoDropProof, clockPreset, appendLogs, showToast } =
    usePulse();
  const [selectedSpot, setSelectedSpot] = useState(user.preAuthDropSpot || activeGate.dropSpots[0]);
  const canvasRef = useRef(null);

  useEffect(() => {
    setSelectedSpot(activeGate.dropSpots[0]);
  }, [activeGate]);

  const generateStampedProof = (spot) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 640;
    const h = 360;
    canvas.width = w;
    canvas.height = h;

    // Crisp campus security rack scene background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#DCE1EC');
    grad.addColorStop(1, '#AEB7C9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle tile grid on wall for realism
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 232);
      ctx.stroke();
    }

    // Security shelf rack label
    ctx.fillStyle = '#282C3F';
    ctx.fillRect(46, 44, 178, 34);
    ctx.fillStyle = '#FC8019';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('RACK #3 · CURFEW', 58, 66);

    // Desk / rack shelf
    ctx.fillStyle = '#4B5266';
    ctx.fillRect(0, 235, w, 125);
    ctx.fillStyle = '#333849';
    ctx.fillRect(0, 231, w, 8);

    // Ground shadow
    ctx.fillStyle = 'rgba(20, 22, 34, 0.25)';
    ctx.beginPath();
    ctx.ellipse(320, 258, 102, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Swiggy sealed delivery bag
    ctx.fillStyle = '#FC8019';
    ctx.fillRect(235, 92, 170, 165);
    ctx.fillStyle = '#E06C0C';
    ctx.fillRect(235, 92, 170, 34);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(285, 92);
    ctx.quadraticCurveTo(320, 48, 355, 92);
    ctx.stroke();

    // Tamper seal tape
    ctx.fillStyle = '#60B246';
    ctx.fillRect(290, 82, 60, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEALED', 320, 95);

    // Bag label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('SWIGGY PULSE', 320, 174);
    ctx.font = 'bold 12px monospace';
    ctx.fillText('NO-OTP · POOLED POD', 320, 198);
    ctx.font = '11px monospace';
    ctx.fillText('5 ORDERS · 1 PHOTO CLOSE', 320, 218);

    // Tamper-evident GPS / Timestamp / Order ID watermark strip
    ctx.fillStyle = 'rgba(26, 29, 43, 0.94)';
    ctx.fillRect(0, h - 82, w, 82);

    const orderTag = `PLS-${Math.floor(100000 + Math.random() * 899999)}`;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#60B246';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(`VERIFIED PHOTO DROP  ·  ORDER ${orderTag}`, 20, h - 52);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`GPS: ${CAMPUS_INFO.gpsLabel}`, 20, h - 26);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FC8019';
    ctx.fillText(`${activeGate.shortName.toUpperCase()}  ·  ${clockPreset.time24} IST`, w - 20, h - 52);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '12px monospace';
    ctx.fillText(`SPOT: ${spot}`, w - 20, h - 26);

    const dataUrl = canvas.toDataURL('image/png');
    const proof = {
      dataUrl,
      spot,
      orderTag,
      time: clockPreset.time24,
      gpsLabel: CAMPUS_INFO.gpsLabel
    };
    setPhotoDropProof(proof);
    setUser((prev) => ({ ...prev, preAuthDropSpot: spot }));

    appendLogs(
      mcpEngine.customLocalEvent({
        tool: 'photo_drop_stamp',
        note: `Canvas stamped GPS: ${CAMPUS_INFO.gpsLabel}, ${clockPreset.time24} & ${orderTag}`,
        request: { drop_spot: spot, gate: activeGate.name, live_otp_required: false },
        response: {
          status: 'PROOF_CAPTURED',
          order_id: orderTag,
          gps: CAMPUS_INFO.gpsLabel,
          time: `${clockPreset.time24} IST`,
          tickets_closed: 5
        }
      })
    );
    showToast(`Stamped shelf photo captured · ${orderTag}`, 'green');
  };

  return (
    <BottomSheet
      title="Lab-Desk & Curfew Photo Drop"
      subtitle={`Active Gate: ${activeGate.name} · GPS ${CAMPUS_INFO.gpsLabel}`}
      onClose={onClose}
    >
      <div className="space-y-3">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-swiggy-slate">
            Pre-Authorised Drop Spot
          </label>
          <div className="mt-1.5 space-y-1.5">
            {activeGate.dropSpots.map((spot) => (
              <button
                key={spot}
                onClick={() => setSelectedSpot(spot)}
                className={`w-full px-3 py-2 rounded-xl border text-left text-[12px] font-semibold flex items-center justify-between transition-colors ${
                  selectedSpot === spot
                    ? 'border-swiggy-green bg-swiggy-green/10 text-swiggy-charcoal'
                    : 'border-swiggy-surface bg-swiggy-surface/60 text-swiggy-slate'
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-swiggy-orange" />
                  {spot}
                </span>
                {selectedSpot === spot && <CheckCircle2 className="w-4 h-4 text-swiggy-green" />}
              </button>
            ))}
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />

        {photoDropProof ? (
          <div className="space-y-1.5">
            <img
              src={photoDropProof.dataUrl}
              alt="GPS stamped photo drop proof"
              className="w-full rounded-2xl border border-swiggy-charcoal/15 shadow-swiggy-card"
            />
            <div className="flex items-center justify-center gap-1 text-[10.5px] font-semibold text-swiggy-green">
              <ShieldCheck className="w-3.5 h-3.5" />
              All 5 pooled pod tickets closed with 1 stamped photo
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-swiggy-surface border border-dashed border-swiggy-charcoal/20 p-5 text-center text-[11px] text-swiggy-slate">
            Tap below to render a crisp HTML5 Canvas shelf drop photo with GPS, timestamp & Order ID.
          </div>
        )}

        <button
          onClick={() => generateStampedProof(selectedSpot)}
          className="w-full py-3 rounded-2xl bg-swiggy-orange hover:bg-[#e57012] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5 shadow-sm transition-colors"
        >
          <Camera className="w-4 h-4" />
          Simulate Rider Shelf Photo
        </button>
      </div>
    </BottomSheet>
  );
}
