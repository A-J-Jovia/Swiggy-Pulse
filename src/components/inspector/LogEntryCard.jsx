import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';

const SERVER_BADGE_COLORS = {
  'swiggy-food': 'bg-[#FC8019]/15 text-[#FC8019] border-[#FC8019]/30',
  'swiggy-instamart': 'bg-[#60B246]/15 text-[#60B246] border-[#60B246]/30',
  'swiggy-dineout': 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  'swiggy-scenes': 'bg-sky-400/15 text-sky-300 border-sky-400/30',
  'pulse-local': 'bg-violet-400/15 text-violet-300 border-violet-400/30',
  'pulse-ai': 'bg-cyan-400/15 text-cyan-300 border-cyan-400/30'
};

function getLayerBadgeStyle(layer) {
  if (layer === 'SWIGGY-MCP-LIVE') return 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50';
  if (layer === 'AI-GEMINI') return 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40';
  if (layer === 'AI-FALLBACK') return 'bg-amber-500/20 text-amber-200 border-amber-400/40';
  if (layer === 'MCP') return 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30';
  return 'bg-violet-500/20 text-violet-200 border-violet-400/35';
}

export default function LogEntryCard({ entry, defaultExpanded = false }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [copied, setCopied] = useState(false);

  const badgeStyle = SERVER_BADGE_COLORS[entry.server] || 'bg-white/10 text-white border-white/20';

  const handleCopy = (e) => {
    e.stopPropagation();
    const text = JSON.stringify(
      {
        layer: entry.layer,
        server: entry.server,
        endpoint: entry.endpoint,
        tool: entry.tool,
        request: entry.request,
        response: entry.response
      },
      null,
      2
    );
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="rounded-xl bg-[#1E2232] border border-white/10 overflow-hidden transition-colors hover:border-white/20">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-3 py-2 text-left flex flex-col gap-1"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
            {expanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-white/50 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-white/50 shrink-0" />
            )}
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold border tracking-wide ${getLayerBadgeStyle(
                entry.layer
              )}`}
            >
              [{entry.layer}]
            </span>
            <span className={`px-1.5 py-0.5 rounded text-[9.5px] font-mono font-medium border ${badgeStyle}`}>
              {entry.server}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 text-[10px] font-mono text-white/50 tabular-nums">
            <span>{entry.latencyMs}ms</span>
            <span>{entry.timestamp}</span>
          </div>
        </div>

        <div className="pl-5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11.5px] font-medium text-white truncate">{entry.tool}()</span>
          <span
            className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
              entry.status === 'WARN' || entry.status === 'FALLBACK' || entry.status === 'SIMULATED'
                ? 'bg-amber-500/20 text-amber-300'
                : entry.status === 'LIVE' && entry.layer === 'SWIGGY-MCP-LIVE'
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40'
                  : entry.status === 'LIVE'
                    ? 'bg-cyan-500/20 text-cyan-200'
                    : 'bg-swiggy-green/20 text-swiggy-green'
            }`}
          >
            {entry.status}
          </span>
        </div>

        {entry.note && <p className="pl-5 text-[10.5px] text-white/60 leading-snug">{entry.note}</p>}
      </button>

      {expanded && (
        <div className="border-t border-white/10 bg-[#151824] px-3 py-2 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[9.5px] font-mono text-white/40 truncate">{entry.endpoint}</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[10px] font-mono text-white/60 hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-swiggy-green" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider text-white/40 mb-1">Request</div>
            <pre className="text-[10.5px] leading-relaxed font-mono text-sky-200 bg-black/25 rounded-lg p-2 overflow-x-auto">
              {JSON.stringify(entry.request, null, 2)}
            </pre>
          </div>
          <div>
            <div className="text-[9px] font-mono uppercase tracking-wider text-white/40 mb-1">Response</div>
            <pre className="text-[10.5px] leading-relaxed font-mono text-emerald-200 bg-black/25 rounded-lg p-2 overflow-x-auto">
              {JSON.stringify(entry.response, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
