import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function BottomSheet({ title, subtitle, onClose, children, maxHeight = 'max-h-[88vh]' }) {
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end md:items-center md:justify-center bg-swiggy-charcoal/55 backdrop-blur-[2.5px] animate-fade-in md:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`bg-swiggy-white rounded-t-[26px] md:rounded-[24px] w-full md:max-w-[500px] shadow-swiggy-phone flex flex-col ${maxHeight} overflow-hidden animate-sheet-up`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle pill (mobile) */}
        <div className="pt-2.5 pb-1 flex justify-center shrink-0 md:hidden">
          <div className="w-11 h-1.5 rounded-full bg-swiggy-charcoal/20" />
        </div>

        {/* Modal / Sheet Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-3.5 border-b border-swiggy-surface shrink-0">
          <div className="min-w-0">
            <h3 className="font-display font-extrabold text-[17px] text-swiggy-charcoal leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[12px] text-swiggy-slate mt-0.5 leading-snug">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-swiggy-surface text-swiggy-charcoal hover:bg-swiggy-charcoal hover:text-white transition-colors shrink-0"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto inspector-scroll px-5 py-4 flex-1 min-h-0">{children}</div>
      </div>
    </div>
  );
}
