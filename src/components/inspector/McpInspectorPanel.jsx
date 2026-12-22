import React, { useState, useMemo } from 'react';
import {
  TerminalSquare,
  Clock,
  Trash2,
  RotateCcw,
  Sparkles,
  AlarmClock,
  X,
  Users,
  WifiOff,
  Wifi,
  Clapperboard,
  ChevronDown,
  ChevronUp,
  PlugZap,
  LogOut
} from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import { DEMO_CLOCK_PRESETS } from '../../data/campusConfig';
import { RUNTIME_AI_STATUS } from '../../services/mcpEngine';
import LogEntryCard from './LogEntryCard';

const FILTER_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'pulse-ai', label: 'AI' },
  { id: 'swiggy-food', label: 'food' },
  { id: 'swiggy-instamart', label: 'instamart' },
  { id: 'swiggy-dineout', label: 'dineout' },
  { id: 'swiggy-scenes', label: 'scenes' },
  { id: 'pulse-local', label: 'PULSE-LOCAL' }
];

const STORYBOARD_SCENES = [
  { id: 1, title: 'Zero-Upload Privacy Verify', hint: 'VIT Chennai OCR' },
  { id: 2, title: '9:35 PM Flagship ₹49 Flow', hint: '₹79 − ₹30 + ₹0' },
  { id: 3, title: '2-Min Deadline + Taste Memory', hint: '₹40 / ₹18 / ₹0' },
  { id: 4, title: 'Day-Scholar Transit Intercept', hint: '5:30 PM Leaflet' },
  { id: 5, title: 'Curfew Gate + Lab Photo-Drop', hint: '10:30 PM Canvas' }
];

export default function McpInspectorPanel() {
  const {
    mcpLogs,
    clearLogs,
    clockPresetId,
    setDemoClock,
    activeGate,
    loadFlagshipDemoCart,
    openDeadlineScreen,
    simulatePeerJoinPod,
    offlineQueued,
    setOfflineQueued,
    resetDemoState,
    setInspectorOpen,
    activeSceneId,
    runDemoScene,
    osrmStatus,
    mcpAuth,
    connectSwiggyOAuth,
    disconnectSwiggyMcp,
    simulateNoRealSwitch,
    setSimulateNoRealSwitch,
    simulatePriceChange,
    setSimulatePriceChange
  } = usePulse();

  const [serverFilter, setServerFilter] = useState('all');
  const [storyboardOpen, setStoryboardOpen] = useState(true);

  const filteredLogs = useMemo(() => {
    if (serverFilter === 'all') return mcpLogs;
    return mcpLogs.filter((l) => l.server === serverFilter);
  }, [mcpLogs, serverFilter]);

  const mcpCount = mcpLogs.filter((l) => l.layer === 'MCP' || l.layer === 'SWIGGY-MCP-LIVE').length;
  const liveMcpCount = mcpLogs.filter((l) => l.layer === 'SWIGGY-MCP-LIVE').length;
  const aiCount = mcpLogs.filter((l) => l.layer === 'AI-GEMINI' || l.layer === 'AI-FALLBACK').length;
  const localCount = mcpLogs.filter((l) => l.layer === 'PULSE-LOCAL').length;

  return (
    <aside className="flex flex-col h-full lg:h-screen w-full lg:w-[360px] xl:w-[385px] 2xl:w-[410px] bg-[#282C3F] text-white overflow-hidden border-l border-white/10 shadow-2xl">
      {/* Header */}
      <div className="px-4 py-2.5 bg-[#1E2232] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-swiggy-orange/20 border border-swiggy-orange/40 flex items-center justify-center shrink-0">
            <TerminalSquare className="w-4 h-4 text-swiggy-orange" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-display font-extrabold text-[13.5px] truncate">
                Swiggy MCP Live Inspector
              </h2>
              <span className="w-2 h-2 rounded-full bg-swiggy-green animate-pulse-ring shrink-0" />
            </div>
            <p className="text-[10px] text-white/55 font-mono truncate">
              Builders Club Schema · VIT Chennai Local Demo
            </p>
          </div>
        </div>
        <button
          onClick={() => setInspectorOpen(false)}
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/75 transition-colors"
          title="Collapse Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Swiggy Food MCP OAuth Connection Bar */}
      <div className="px-3.5 py-2 bg-[#161A28] border-b border-white/10 shrink-0 flex items-center justify-between gap-2">
        <button
          onClick={mcpAuth?.authenticated ? disconnectSwiggyMcp : connectSwiggyOAuth}
          className={`flex-1 min-w-0 px-2.5 py-1.5 rounded-xl border text-[10.5px] font-display font-bold flex items-center justify-center gap-1.5 transition-colors ${
            mcpAuth?.authenticated
              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-amber-500/15 border-amber-400/40 text-amber-200 hover:bg-swiggy-orange hover:border-swiggy-orange hover:text-white'
          }`}
          title={
            mcpAuth?.authenticated
              ? 'Connected to https://mcp.swiggy.com/food via OAuth 2.1 PKCE — click to disconnect'
              : 'Start Swiggy OAuth 2.1 PKCE login (phone + OTP)'
          }
        >
          {mcpAuth?.authenticated ? (
            <>
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
              <span className="truncate">LIVE: Swiggy Food MCP</span>
            </>
          ) : (
            <>
              <PlugZap className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">SIM: Local Fallback (Click to Connect)</span>
            </>
          )}
        </button>

        {mcpAuth?.authenticated ? (
          <button
            onClick={disconnectSwiggyMcp}
            className="px-2 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-white/70 hover:text-red-200 text-[10px] font-bold flex items-center gap-1 shrink-0 transition-colors"
            title="Disconnect Swiggy OAuth"
          >
            <LogOut className="w-3 h-3" />
          </button>
        ) : (
          <button
            onClick={connectSwiggyOAuth}
            className="px-2.5 py-1.5 rounded-xl bg-swiggy-orange hover:bg-[#e57012] text-white text-[10px] font-bold shrink-0 transition-colors"
          >
            Connect
          </button>
        )}
      </div>

      {/* Live Data & API Status Strip */}
      <div className="px-3.5 py-2 bg-[#1A1E2E] border-b border-white/10 shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <div className="text-[9px] font-bold uppercase tracking-wider text-white/45">
            Live Data & API Status
          </div>
          <span className="text-[8.5px] font-mono text-white/45">
            {mcpAuth?.bridgeOnline ? 'Bridge :4000 UP' : 'Bridge :4000 OFFLINE'}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[9.5px] font-mono">
          <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5 min-w-0">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                RUNTIME_AI_STATUS.geminiConfigured ? 'bg-swiggy-green' : 'bg-amber-400'
              }`}
            />
            <span className="truncate text-white/85">
              {RUNTIME_AI_STATUS.geminiConfigured ? 'LIVE: Gemini 2.5' : 'LOCAL: Deterministic'}
            </span>
          </div>

          <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5 min-w-0">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                osrmStatus === 'osrm-live'
                  ? 'bg-swiggy-green'
                  : osrmStatus === 'deterministic-fallback'
                    ? 'bg-amber-400'
                    : 'bg-sky-400'
              }`}
            />
            <span className="truncate text-white/85">
              {osrmStatus === 'osrm-live'
                ? 'LIVE: OSM + OSRM'
                : osrmStatus === 'deterministic-fallback'
                  ? 'LOCAL: OSM Fallback'
                  : 'READY: OSM + OSRM'}
            </span>
          </div>

          <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5 min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-swiggy-green shrink-0" />
            <span className="truncate text-white/85">LIVE: Tesseract OCR</span>
          </div>

          <div className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5 min-w-0">
            <span
              className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                mcpAuth?.authenticated ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="truncate text-white/85">
              {mcpAuth?.authenticated ? 'LIVE: Food MCP' : 'SIM: Builders MCP'}
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible 3-Minute Video Storyboard Strip */}
      <div className="border-b border-white/10 bg-gradient-to-r from-[#23273A] to-[#1E2232] shrink-0">
        <button
          onClick={() => setStoryboardOpen(!storyboardOpen)}
          className="w-full px-4 py-2 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <Clapperboard className="w-3.5 h-3.5 text-swiggy-orange" />
            <span className="font-display font-extrabold text-[11px] uppercase tracking-wider text-white">
              3-Minute Video Storyboard
            </span>
            <span className="px-1.5 py-0.5 rounded bg-swiggy-orange/20 text-swiggy-orange text-[9px] font-mono font-bold">
              5 Scenes
            </span>
          </div>
          {storyboardOpen ? (
            <ChevronUp className="w-3.5 h-3.5 text-white/60" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-white/60" />
          )}
        </button>

        {storyboardOpen && (
          <div className="px-3.5 pb-2.5 space-y-1">
            {STORYBOARD_SCENES.map((scene) => {
              const isActive = activeSceneId === scene.id;
              return (
                <button
                  key={scene.id}
                  onClick={() => runDemoScene(scene.id)}
                  className={`w-full px-2.5 py-1.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                    isActive
                      ? 'bg-swiggy-orange text-white border-swiggy-orange shadow-sm'
                      : 'bg-white/5 text-white/85 border-white/10 hover:bg-white/10 hover:border-swiggy-orange/50'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md text-[10px] font-mono font-extrabold flex items-center justify-center shrink-0 ${
                        isActive ? 'bg-white text-swiggy-orange' : 'bg-swiggy-orange/20 text-swiggy-orange'
                      }`}
                    >
                      {scene.id}
                    </span>
                    <span className="text-[11px] font-semibold truncate">{scene.title}</span>
                  </div>
                  <span
                    className={`text-[9.5px] font-mono shrink-0 ${
                      isActive ? 'text-white/90' : 'text-white/45'
                    }`}
                  >
                    {scene.hint}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Demo Clock Selector */}
      <div className="px-4 py-2 border-b border-white/10 bg-[#23273A] shrink-0">
        <div className="flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
            <Clock className="w-3 h-3 text-swiggy-orange" />
            Campus Demo Clock
          </span>
          <span className="text-[10px] font-mono text-swiggy-orange truncate ml-2">
            {activeGate.shortName}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {DEMO_CLOCK_PRESETS.map((preset) => {
            const active = preset.id === clockPresetId;
            return (
              <button
                key={preset.id}
                onClick={() => setDemoClock(preset.id)}
                className={`px-2 py-1 rounded-lg text-left border transition-all text-[10.5px] ${
                  active
                    ? 'bg-swiggy-orange text-white border-swiggy-orange font-bold shadow-sm'
                    : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="truncate leading-tight">{preset.label}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Action Strip */}
      <div className="px-4 py-2 border-b border-white/10 bg-[#1F2335] flex flex-wrap gap-1.5 shrink-0">
        <button
          onClick={loadFlagshipDemoCart}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-swiggy-green/20 hover:bg-swiggy-green/30 border border-swiggy-green/40 text-swiggy-green text-[10px] font-bold transition-colors"
        >
          <Sparkles className="w-3 h-3" /> ₹49 Checkout
        </button>
        <button
          onClick={openDeadlineScreen}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-swiggy-orange/20 hover:bg-swiggy-orange/30 border border-swiggy-orange/40 text-swiggy-orange text-[10px] font-bold transition-colors"
        >
          <AlarmClock className="w-3 h-3" /> Deadline
        </button>
        <button
          onClick={() => simulatePeerJoinPod('pod-block-a')}
          className="flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 text-[10px] font-bold transition-colors"
        >
          <Users className="w-3 h-3" /> +1 Peer
        </button>
        <button
          onClick={() => setOfflineQueued(!offlineQueued)}
          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold transition-colors ${
            offlineQueued
              ? 'bg-red-500/25 border-red-400/50 text-red-200'
              : 'bg-white/5 border-white/15 text-white/75 hover:bg-white/10'
          }`}
        >
          {offlineQueued ? <WifiOff className="w-3 h-3" /> : <Wifi className="w-3 h-3" />}
          {offlineQueued ? 'Offline ON' : 'Dead-Zone'}
        </button>

        {/* Judge demo switches for Locked Deadline Screen rules */}
        <div className="w-full flex items-center gap-3 pt-1 text-[9.5px] font-mono text-white/75">
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateNoRealSwitch}
              onChange={(e) => setSimulateNoRealSwitch(e.target.checked)}
              className="accent-[#FC8019] rounded"
            />
            <span>No Real Switch</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulatePriceChange}
              onChange={(e) => setSimulatePriceChange(e.target.checked)}
              className="accent-[#FC8019] rounded"
            />
            <span>Simulate Price Change</span>
          </label>
        </div>
      </div>

      {/* Filter Bar & Counts */}
      <div className="px-4 py-1.5 border-b border-white/10 bg-[#24283B] flex flex-col gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {FILTER_CHIPS.map((chip) => {
            const active = serverFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setServerFilter(chip.id)}
                className={`px-2 py-0.5 rounded-full text-[9.5px] font-mono border whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-white text-swiggy-charcoal border-white font-bold'
                    : 'bg-white/5 text-white/65 border-white/15 hover:bg-white/10'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-[10px] font-mono text-white/50">
          <div className="flex items-center gap-1.5">
            <span className="text-cyan-300">[AI] {aiCount}</span>
            <span>·</span>
            <span className="text-emerald-300">[MCP] {mcpCount}{liveMcpCount > 0 ? ` (${liveMcpCount} live)` : ''}</span>
            <span>·</span>
            <span className="text-violet-300">[LOCAL] {localCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearLogs}
              className="flex items-center gap-1 hover:text-white transition-colors"
              title="Clear log entries"
            >
              <Trash2 className="w-3 h-3" /> Clear
            </button>
            <button
              onClick={resetDemoState}
              className="flex items-center gap-1 hover:text-swiggy-orange transition-colors"
              title="Reset entire prototype state"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable JSON Tool Log Feed */}
      <div className="flex-1 min-h-0 overflow-y-auto inspector-scroll p-3 space-y-2 bg-[#1A1D2B]">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 text-white/40">
            <TerminalSquare className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-[12px] font-medium">No tool calls match this filter yet.</p>
            <p className="text-[10.5px] mt-1">
              Click any Storyboard scene above to inspect live [MCP] & [PULSE-LOCAL] JSON payloads.
            </p>
          </div>
        ) : (
          filteredLogs.map((entry, idx) => (
            <LogEntryCard key={entry.id} entry={entry} defaultExpanded={idx === 0} />
          ))
        )}
      </div>

      {/* Footer note */}
      <div className="px-4 py-1.5 bg-[#1E2232] border-t border-white/10 text-[9.5px] font-mono text-white/45 flex items-center justify-between shrink-0">
        <span>BroadcastChannel Sync: LIVE</span>
        <span>Swiggy Pulse v2.0</span>
      </div>
    </aside>
  );
}
