import React, { useState, useRef, useEffect } from 'react';
import { X, UtensilsCrossed, ShieldCheck, ArrowLeft, PlugZap } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

export default function SwiggyLoginModal({ open, isFirstVisit = false, onClose }) {
  const { loginStudent, connectSwiggyOAuth, showToast } = usePulse();
  const [step, setStep] = useState('phone'); // 'phone' | 'otp'
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const otpRefs = useRef([]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === 'otp') {
      setTimeout(() => otpRefs.current[0]?.focus(), 80);
    }
  }, [open, step]);

  if (!open) return null;

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setPhoneError('Enter a valid 10-digit mobile number');
      return;
    }
    setPhoneError('');
    setStep('otp');
    showToast(`OTP sent to +91 ${digits} (Demo OTP: 123456)`, 'orange');
  };

  const handleOtpChange = (index, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    setOtpError('');
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const code = otp.join('');
    if (code.length < 6) {
      setOtpError('Enter all 6 digits (Demo OTP: 123456)');
      return;
    }
    loginStudent({ method: 'phone_otp', phone: `+91 ${phone.replace(/\D/g, '')}` });
    setStep('phone');
    setOtp(['', '', '', '', '', '']);
    onClose?.();
  };

  const handleDemoLogin = () => {
    loginStudent({ method: 'campus_demo_shortcut', phone: '+91 98400 00214' });
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-[#282C3F]/55 backdrop-blur-[2px] flex justify-end animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Swiggy Pulse Login"
    >
      <div
        className="w-full max-w-[440px] h-full bg-white shadow-2xl flex flex-col justify-between p-7 sm:p-9 overflow-y-auto animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-6">
          {/* Top close / Skip to Browse bar */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 -ml-1.5 rounded-full text-[#282C3F] hover:bg-[#F2F2F5] transition-colors"
              aria-label="Close login drawer"
            >
              <X className="w-5 h-5" />
            </button>
            {isFirstVisit && (
              <button
                type="button"
                onClick={onClose}
                className="text-[12px] font-semibold text-[#686B78] hover:text-[#FC8019] transition-colors"
              >
                Skip to Browse
              </button>
            )}
          </div>

          {/* Authentic Swiggy Header Block */}
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-[30px] text-[#282C3F] leading-tight tracking-tight">
                {step === 'phone' ? 'Login' : 'Enter OTP'}
              </h2>
              <p className="text-[13px] text-[#282C3F] mt-1">
                {step === 'phone' ? (
                  <>
                    or{' '}
                    <button
                      type="button"
                      onClick={handleDemoLogin}
                      className="text-[#FC8019] font-semibold hover:underline"
                    >
                      continue with VIT Chennai Demo
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStep('phone')}
                    className="inline-flex items-center gap-1 text-[#FC8019] font-semibold hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Change +91 {phone}
                  </button>
                )}
              </p>
              <div className="w-8 h-[2px] bg-[#282C3F] mt-4" />
            </div>

            <div className="w-[74px] h-[74px] rounded-full bg-[#FFF3EC] border border-[#FC8019]/20 flex items-center justify-center shrink-0">
              <div className="w-12 h-12 rounded-2xl bg-[#FC8019] text-white flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Step 1: Mobile Number Input */}
          {step === 'phone' ? (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div className="relative h-[58px] border border-[#D4D5D9] focus-within:border-[#282C3F] bg-white px-4 flex items-center gap-2 transition-colors">
                <span className="text-[14px] font-semibold text-[#686B78] select-none shrink-0">
                  +91
                </span>
                <div className="relative flex-1 h-full">
                  <input
                    id="swiggy-phone-input"
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setPhoneError('');
                    }}
                    placeholder=" "
                    className="peer w-full h-full pt-4 pb-1 bg-transparent text-[15px] font-semibold text-[#282C3F] focus:outline-none tabular-nums"
                  />
                  <label
                    htmlFor="swiggy-phone-input"
                    className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[14px] text-[#93959F] transition-all peer-focus:top-3 peer-focus:text-[11px] peer-focus:text-[#686B78] peer-[:not(:placeholder-shown)]:top-3 peer-[:not(:placeholder-shown)]:text-[11px]"
                  >
                    Phone number
                  </label>
                </div>
              </div>

              {phoneError && (
                <p className="text-[11.5px] font-semibold text-red-600 -mt-2">{phoneError}</p>
              )}

              <button
                type="submit"
                className="w-full h-[50px] bg-[#FC8019] hover:bg-[#e57012] text-white font-display font-extrabold text-[14px] uppercase tracking-wider transition-colors"
              >
                Login
              </button>

              <p className="text-[11px] text-[#686B78] leading-relaxed">
                By clicking on Login, I accept the{' '}
                <span className="font-semibold text-[#282C3F]">Terms &amp; Conditions</span> &amp;{' '}
                <span className="font-semibold text-[#282C3F]">Privacy Policy</span>.
              </p>
            </form>
          ) : (
            /* Step 2: 6-Digit OTP Verification */
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="flex items-center justify-between text-[11.5px]">
                <span className="text-[#686B78]">Enter the 6-digit code</span>
                <button
                  type="button"
                  onClick={() => setOtp(['1', '2', '3', '4', '5', '6'])}
                  className="text-[#FC8019] font-semibold hover:underline"
                >
                  Auto-fill Demo OTP: 123456
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="h-[52px] text-center text-[18px] font-display font-extrabold text-[#282C3F] border border-[#D4D5D9] focus:border-[#FC8019] focus:outline-none tabular-nums"
                  />
                ))}
              </div>

              {otpError && (
                <p className="text-[11.5px] font-semibold text-red-600">{otpError}</p>
              )}

              <button
                type="submit"
                className="w-full h-[50px] bg-[#FC8019] hover:bg-[#e57012] text-white font-display font-extrabold text-[14px] uppercase tracking-wider transition-colors"
              >
                Verify OTP
              </button>
            </form>
          )}

          {/* Clean OR divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-[#E9E9EB]" />
            <span className="text-[11px] font-bold text-[#93959F] uppercase tracking-wider">OR</span>
            <div className="flex-1 h-px bg-[#E9E9EB]" />
          </div>

          {/* Direct Campus & Live MCP Options */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => {
                connectSwiggyOAuth();
              }}
              className="w-full h-[46px] border-2 border-[#282C3F] text-[#282C3F] hover:bg-[#282C3F] hover:text-white font-display font-bold text-[12.5px] flex items-center justify-center gap-2 transition-colors"
            >
              <PlugZap className="w-4 h-4" />
              Connect Real Swiggy Account (Live MCP)
            </button>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full h-[44px] bg-[#F2F2F5] hover:bg-[#E7E8ED] text-[#282C3F] font-display font-bold text-[12px] flex items-center justify-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#60B246]" />
              Instant Demo Login (Arjun · VIT Chennai)
            </button>
          </div>
        </div>

        <div className="pt-6 text-[10.5px] text-[#93959F] text-center">
          Swiggy Pulse · Campus Food Layer (Food for Thought 2.0)
        </div>
      </div>
    </div>
  );
}
