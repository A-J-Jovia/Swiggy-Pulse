import React, { useState, useRef } from 'react';
import { ShieldCheck, Upload, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { verifyStudentIdLocally, runInstantSampleVerification } from '../../services/ocrService';
import { mcpEngine } from '../../services/mcpEngine';

export default function ZeroUploadIdSheet({ onClose }) {
  const { user, setUser, appendLogs, showToast } = usePulse();
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [tokenResult, setTokenResult] = useState(
    user.isVerifiedStudent
      ? {
          is_verified_student: true,
          campus_id: user.campusId,
          institution: 'VIT Chennai',
          detected_year: '2027',
          domain_class: 'vitstudent.ac.in (non-.edu supported)',
          bytes_uploaded: 0,
          image_retained: false
        }
      : null
  );
  const inputRef = useRef(null);

  const finalize = (token) => {
    setTokenResult(token);
    setUser((prev) => ({ ...prev, isVerifiedStudent: true, campusId: token.campus_id }));
    appendLogs(
      mcpEngine.customLocalEvent({
        tool: 'zero_upload_id_verified',
        note: 'Tesseract.js verified VIT Chennai ID locally — 0 bytes uploaded',
        request: { engine: token.engine || 'tesseract.js-wasm-local', image_upload: false },
        response: token
      })
    );
    showToast('VIT Chennai ID verified locally! 0 bytes uploaded.', 'green');
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessing(true);
    setProgress(8);
    const token = await verifyStudentIdLocally(file, (p) => setProgress(p));
    setProcessing(false);
    finalize(token);
  };

  const handleSampleVitId = () => {
    setProcessing(true);
    setProgress(100);
    setTimeout(() => {
      setProcessing(false);
      finalize(runInstantSampleVerification());
    }, 350);
  };

  return (
    <BottomSheet
      title="Zero-Upload Student Verification"
      subtitle="Parsed locally via Tesseract.js — supports .ac.in, .org, .res.in"
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="p-3 rounded-2xl bg-swiggy-green/10 border border-swiggy-green/30 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-swiggy-green shrink-0 mt-0.5" />
          <p className="text-[11px] text-swiggy-charcoal leading-snug">
            <strong>Privacy Guarantee:</strong> Your college ID photo and roll number never leave your browser. Only{' '}
            <code className="font-mono text-[10px] bg-white px-1 rounded">is_verified_student: true</code> +{' '}
            <code className="font-mono text-[10px] bg-white px-1 rounded">campus_id</code> are stored.
          </p>
        </div>

        <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />

        <div className="space-y-2">
          <button
            onClick={handleSampleVitId}
            disabled={processing}
            className="w-full py-2.5 px-3 rounded-2xl bg-swiggy-orange hover:bg-[#e67012] text-white text-[12px] font-display font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Load Sample College ID (VIT Chennai)
          </button>

          <button
            onClick={() => inputRef.current?.click()}
            disabled={processing}
            className="w-full py-2 px-3 rounded-2xl border border-swiggy-charcoal/20 bg-swiggy-white hover:border-swiggy-orange text-[11.5px] font-bold text-swiggy-charcoal flex items-center justify-center gap-1.5 transition-colors"
          >
            <Upload className="w-4 h-4 text-swiggy-orange" />
            Upload Your Own ID Image
          </button>
        </div>

        {processing && (
          <div className="space-y-1">
            <div className="flex justify-between text-[10.5px] font-mono text-swiggy-slate">
              <span>Running Tesseract.js locally...</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-swiggy-surface overflow-hidden">
              <div className="h-full bg-swiggy-orange transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {tokenResult && (
          <div className="rounded-2xl bg-[#1E2232] text-white p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-swiggy-green">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Verified Token Emitted
              </span>
              <span className="font-mono text-[10px]">0 bytes uploaded</span>
            </div>
            <pre className="text-[10px] font-mono text-emerald-200 overflow-x-auto leading-relaxed">
              {JSON.stringify(tokenResult, null, 2)}
            </pre>
          </div>
        )}

        <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-swiggy-slate pt-1">
          <ShieldCheck className="w-3.5 h-3.5 text-swiggy-green" />
          Unlocks Flash-Stash pincode, Focus-Pods & Student Dineout offers
        </div>
      </div>
    </BottomSheet>
  );
}
