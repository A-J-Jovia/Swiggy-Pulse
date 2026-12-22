import React from 'react';
import { Sparkles, ArrowRight, X, Loader2, Plus, Search } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

const SAMPLE_PROMPTS = [
  'biriyani',
  'Skipped mess dinner, chem lab till 8, ₹90',
  'Exam coffee under ₹90, zero utensils',
  'Metro exit 5:30 PM, quick wrap'
];

export default function CampusCopilotBar() {
  const {
    runCopilot,
    copilotResult,
    setCopilotResult,
    copilotLoading,
    addToCart,
    searchQuery,
    setSearchQuery
  } = usePulse();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed || copilotLoading) return;
    runCopilot(trimmed);
  };

  const handleClear = () => {
    setSearchQuery('');
    setCopilotResult(null);
  };

  return (
    <div className="space-y-1.5">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 bg-swiggy-white border border-swiggy-charcoal/12 rounded-2xl px-3.5 py-2 focus-within:border-swiggy-orange focus-within:ring-2 focus-within:ring-swiggy-orange/15 transition-all shadow-swiggy-card"
      >
        {copilotLoading ? (
          <Loader2 className="w-4 h-4 text-swiggy-orange animate-spin shrink-0" />
        ) : (
          <Search className="w-4 h-4 text-swiggy-slate shrink-0" />
        )}
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder='Search dishes (biryani, wraps) or ask Pulse AI: "exam fuel under ₹90"'
          className="flex-1 min-w-0 bg-transparent text-[12.5px] text-swiggy-charcoal placeholder:text-swiggy-slate focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 rounded-full text-swiggy-slate hover:text-swiggy-charcoal hover:bg-swiggy-surface transition-colors shrink-0"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <button
          type="submit"
          disabled={copilotLoading}
          className="w-8 h-8 rounded-xl bg-swiggy-orange text-white flex items-center justify-center shrink-0 hover:bg-[#e57012] disabled:opacity-60 transition-colors"
          aria-label="Run Campus Copilot"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Clean single-line subtle prompt links */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 px-1 text-[10.5px] text-swiggy-slate">
        <span className="font-semibold text-swiggy-charcoal/70 inline-flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-swiggy-orange" /> Try:
        </span>
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample}
            type="button"
            disabled={copilotLoading}
            onClick={() => {
              setSearchQuery(sample);
              runCopilot(sample);
            }}
            className="hover:text-swiggy-orange underline decoration-swiggy-charcoal/15 underline-offset-2 transition-colors disabled:opacity-50"
          >
            {sample}
          </button>
        ))}
      </div>

      {/* Swiggy Light-Mode Copilot Result Card */}
      {copilotResult && (
        <div className="flex items-start justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl bg-gradient-to-r from-[#FFF7F0] to-[#FFFFFF] border border-[#FC8019]/35 border-l-4 border-l-[#FC8019] text-[#282C3F] text-[11px] shadow-swiggy-card">
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wide ${
                  copilotResult.source === 'gemini'
                    ? 'bg-sky-100 text-sky-800 border border-sky-200'
                    : 'bg-[#FFF3EC] text-[#FC8019] border border-[#FC8019]/25'
                }`}
              >
                {copilotResult.source === 'gemini' ? 'GEMINI 2.5 AI' : 'PULSE AI'}
              </span>
              <span className="font-display font-bold text-[#282C3F] text-[11px]">
                {copilotResult.summary}
              </span>
            </div>
            {copilotResult.reasoning && (
              <p className="text-[#686B78] text-[10.5px] leading-snug">{copilotResult.reasoning}</p>
            )}
            {copilotResult.pickedDish && (
              <button
                onClick={() => addToCart(copilotResult.pickedDish, { source: 'food' })}
                className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#60B246] hover:bg-[#4e9738] text-white text-[10.5px] font-bold transition-colors"
              >
                <Plus className="w-3 h-3" />
                Add {copilotResult.pickedDish.name} (₹{copilotResult.pickedDish.price})
              </button>
            )}
          </div>
          <button
            onClick={() => setCopilotResult(null)}
            className="text-swiggy-slate hover:text-swiggy-charcoal p-0.5 shrink-0"
            aria-label="Dismiss copilot summary"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
