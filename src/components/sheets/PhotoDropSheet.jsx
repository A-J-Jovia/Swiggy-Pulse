import React, { useState, useRef, useEffect } from 'react';
import { Camera, CheckCircle2, MapPin, ShieldCheck, ShieldAlert, KeyRound } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { CAMPUS_INFO } from '../../data/campusConfig';
import { mcpEngine } from '../../services/mcpEngine';

const SEAL_ID = 'SWG-SEAL-9042';
const PILOT_UNATTENDED_CAP = 250;
const DEMO_OTP = '4829';

export default function PhotoDropSheet({ onClose }) {
  const {
    activeGate,
    user,
    setUser,
    setPhotoDropProof,
    photoDropProof,
    clockPreset,
    appendLogs,
    showToast,
    pricing,
    orders
  } = usePulse();

  const [selectedSpot, setSelectedSpot] = useState(user.preAuthDropSpot || activeGate.dropSpots[0]);
  const [sealVerified, setSealVerified] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => {
    setSelectedSpot(activeGate.dropSpots[0]);
  }, [activeGate]);

  // Check active cart/order total against ₹250 unattended pilot cap
  const latestOrderTotal = orders[0]?.netPayable || 0;
  const effectiveTotal = pricing.netPayable > 0 ? pricing.netPayable : latestOrderTotal;
  const exceedsUnattendedCap = effectiveTotal > PILOT_UNATTENDED_CAP;

  const generateStampedProof = (spot) => {
    if (exceedsUnattendedCap) {
      appendLogs(
        mcpEngine.customLocalEvent({
          tool: 'photo_drop_otp_required',
          status: 'WARN',
          note: `Order ₹${effectiveTotal} exceeds ₹${PILOT_UNATTENDED_CAP} unattended cap — 4-digit OTP (${DEMO_OTP}) required`,
          request: { order_total_inr: effectiveTotal, cap_inr: PILOT_UNATTENDED_CAP },
          response: { unattended_allowed: false, otp_required: true, demo_otp: DEMO_OTP }
        })
      );
      showToast(`Order ₹${effectiveTotal} > ₹250 cap — OTP ${DEMO_OTP} required`, 'orange');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = 640;
    const h = 360;
    canvas.width = w;
    canvas.height = h;

    // Campus security rack scene background
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#DCE1EC');
    grad.addColorStop(1, '#AEB7C9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle tile grid on wall
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 232);
      ctx.stroke();
    }

    // Dynamic gate + drop spot sign on wall
    ctx.fillStyle = '#282C3F';
    ctx.fillRect(36, 38, 290, 36);
    ctx.fillStyle = '#FC8019';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `${activeGate.shortName.toUpperCase()} · ${spot.slice(0, 18).toUpperCase()}`,
      48,
      61
    );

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

    // Tamper-evident seal tape
    ctx.fillStyle = sealVerified ? '#60B246' : '#EAB308';
    ctx.fillRect(272, 82, 96, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 9.5px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(sealVerified ? 'SEAL VERIFIED' : 'CHECK SEAL', 320, 95);

    // Bag label
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText('SWIGGY PULSE', 320, 172);
    ctx.font = 'bold 11.5px monospace';
    ctx.fillText('NO-OTP · VERIFIED DROP', 320, 195);
    ctx.font = '10.5px monospace';
    ctx.fillText(sealVerified ? `#${SEAL_ID}` : 'UNVERIFIED SEAL', 320, 215);

    // Watermark strip with GPS, IST + UTC timestamp, Order ID & dynamic spot
    ctx.fillStyle = 'rgba(26, 29, 43, 0.95)';
    ctx.fillRect(0, h - 88, w, 88);

    const orderTag = orders[0]?.id || `PLS-${Math.floor(100000 + Math.random() * 899999)}`;
    const utcIso = new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';

    ctx.textAlign = 'left';
    ctx.fillStyle = '#60B246';
    ctx.font = 'bold 14px monospace';
    ctx.fillText(`VERIFIED PHOTO DROP  ·  ORDER ${orderTag}`, 20, h - 58);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 12px monospace';
    ctx.fillText(`GPS: ${CAMPUS_INFO.gpsLabel}  ·  ${utcIso}`, 20, h - 34);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '11px monospace';
    ctx.fillText(
      `SPOT: ${spot}  ·  SEAL: ${sealVerified ? SEAL_ID : 'PENDING'}`,
      20,
      h - 14
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FC8019';
    ctx.font = 'bold 12.5px monospace';
    ctx.fillText(`${activeGate.shortName.toUpperCase()}  ·  ${clockPreset.time24} IST`, w - 20, h - 58);

    const dataUrl = canvas.toDataURL('image/png');
    const proof = {
      dataUrl,
      spot,
      orderTag,
      time: clockPreset.time24,
      utcTime: utcIso,
      gpsLabel: CAMPUS_INFO.gpsLabel,
      sealId: SEAL_ID,
      sealVerified
    };
    setPhotoDropProof(proof);
    setUser((prev) => ({ ...prev, preAuthDropSpot: spot }));

    appendLogs(
      mcpEngine.customLocalEvent({
        tool: 'photo_drop_stamp',
        note: `Stamped ${orderTag} at ${spot} (${utcIso}, Seal ${sealVerified ? SEAL_ID : 'UNVERIFIED'})`,
        request: {
          drop_spot: spot,
          gate: activeGate.name,
          live_otp_required: false,
          seal_verified: sealVerified,
          seal_id: SEAL_ID,
          order_total_inr: effectiveTotal
        },
        response: {
          status: 'PROOF_CAPTURED',
          order_id: orderTag,
          gps: CAMPUS_INFO.gpsLabel,
          ist: `${clockPreset.time24} IST`,
          utc: utcIso,
          unattended_cap_inr: PILOT_UNATTENDED_CAP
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
        {/* ₹250 Unattended Pilot Cap Guard */}
        {exceedsUnattendedCap ? (
          <div className="rounded-2xl border-2 border-swiggy-orange bg-[#FFF6EE] p-3 flex items-start gap-2.5">
            <KeyRound className="w-5 h-5 text-swiggy-orange shrink-0 mt-0.5" />
            <div className="text-[11px] leading-snug text-swiggy-charcoal">
              <div className="font-display font-extrabold text-[#C2410C]">
                OTP Required ({DEMO_OTP}) — Above ₹{PILOT_UNATTENDED_CAP} Cap
              </div>
              <p className="mt-0.5 text-swiggy-slate">
                Current order/cart total is <strong className="text-swiggy-charcoal tabular-nums">₹{effectiveTotal}</strong>.
                Unattended drops are capped at <strong>₹{PILOT_UNATTENDED_CAP}</strong> in pilot — share 4-digit OTP{' '}
                <strong className="font-mono text-swiggy-charcoal">{DEMO_OTP}</strong> at hand-off.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-[#F4FBF2] border border-swiggy-green/30 px-3 py-2 flex items-center gap-2 text-[10.5px] text-swiggy-charcoal">
            <ShieldCheck className="w-4 h-4 text-swiggy-green shrink-0" />
            <span>
              Eligible for unattended Verified Photo Drop (total{' '}
              <strong className="tabular-nums">₹{effectiveTotal || 0}</strong> ≤ ₹{PILOT_UNATTENDED_CAP} pilot cap).
            </span>
          </div>
        )}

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

        {/* Interactive Tamper-Evident Seal Checkbox */}
        <label className="rounded-xl border border-swiggy-charcoal/12 bg-swiggy-surface/60 px-3 py-2 flex items-center justify-between gap-2 cursor-pointer select-none">
          <div className="flex items-center gap-2 text-[11px]">
            <input
              type="checkbox"
              checked={sealVerified}
              onChange={(e) => setSealVerified(e.target.checked)}
              className="accent-[#60B246] w-4 h-4 rounded"
            />
            <span className="font-semibold text-swiggy-charcoal">
              Tamper-Evident Seal Verified
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold text-swiggy-green">
            Seal #{SEAL_ID}
          </span>
        </label>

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
              Stamped with GPS, IST + UTC &amp; Seal #{photoDropProof.sealId || SEAL_ID}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-swiggy-surface border border-dashed border-swiggy-charcoal/20 p-5 text-center text-[11px] text-swiggy-slate">
            Tap below to render an HTML5 Canvas shelf drop photo with GPS, IST + UTC timestamp, dynamic spot &amp; Order ID.
          </div>
        )}

        <button
          onClick={() => generateStampedProof(selectedSpot)}
          className={`w-full py-3 rounded-2xl text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5 shadow-sm transition-colors ${
            exceedsUnattendedCap
              ? 'bg-amber-600 hover:bg-amber-700'
              : 'bg-swiggy-orange hover:bg-[#e57012]'
          }`}
        >
          {exceedsUnattendedCap ? (
            <>
              <ShieldAlert className="w-4 h-4" />
              Require 4-Digit OTP ({DEMO_OTP})
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" />
              Simulate Rider Shelf Photo
            </>
          )}
        </button>
      </div>
    </BottomSheet>
  );
}
