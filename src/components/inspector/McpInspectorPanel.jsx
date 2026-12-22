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
  PlugZap,
  LogOut
} from 'lucide-react';
import { usePulse } from '../../context/PulseContext';
import { DEMO_CLOCK_PRESETS } from '../../data/campusConfig';
import { RUNTIME_AI_STATUS } from '../../services/mcpEngine';
import LogEntryCard from './LogEntryCard';

const FILTER_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'swiggy-food', label: 'Food' },
  { id: 'swiggy-instamart', label: 'Instamart' },
  { id: 'swiggy-dineout', label: 'Dineout' },
  { id: 'pulse-local', label: 'Local' }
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
    setSimulatePriceChange,
    replaySplashAndLogin
  } = usePulse();

  const [panelTab, setPanelTab] = useState('logs'); // 'logs' | 'controls'
  const [serverFilter, setServerFilter] = useState('all');

  const filteredLogs = useMemo(() => {
    if (serverFilter === 'all') return mcpLogs;
    return mcpLogs.filter((l) => l.server === serverFilter);
  }, [mcpLogs, serverFilter]);

  return (
    <aside className="flex flex-col h-full lg:h-screen w-full lg:w-[360px] bg-[#282C3F] text-white overflow-hidden border-l border-white/10 shadow-2xl">
      {/* Slim Fixed Header */}
      <div className="px-3.5 py-2.5 bg-[#1E2232] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-swiggy-orange/20 border border-swiggy-orange/40 flex items-center justify-center shrink-0">
            <TerminalSquare className="w-3.5 h-3.5 text-swiggy-orange" />
          </div>
          <span className="font-display font-extrabold text-[13px] truncate">
            Swiggy MCP Inspector
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {mcpAuth?.authenticated ? (
            <button
              onClick={disconnectSwiggyMcp}
              className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-mono font-bold flex items-center gap-1 hover:bg-red-500/20 hover:border-red-400/40 hover:text-red-200 transition-colors"
              title="Connected to https://mcp.swiggy.com/food — click to disconnect"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              LIVE
              <LogOut className="w-2.5 h-2.5 ml-0.5" />
            </button>
          ) : (
            <>
              <span className="px-1.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 text-[9.5px] font-mono font-bold">
                SIM
              </span>
              <button
                onClick={connectSwiggyOAuth}
                className="px-2 py-1 rounded-lg bg-swiggy-orange hover:bg-[#e57012] text-white text-[10px] font-bold flex items-center gap-1 transition-colors"
                title="Connect Swiggy OAuth 2.1 PKCE"
              >
                <PlugZap className="w-3 h-3" />
                Connect
              </button>
            </>
          )}
          <button
            onClick={() => setInspectorOpen(false)}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/75 transition-colors"
            title="Collapse Inspector"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2-Tab Switcher */}
      <div className="px-3 py-2 bg-[#1A1E2E] border-b border-white/10 grid grid-cols-2 gap-1.5 shrink-0">
        <button
          onClick={() => setPanelTab('logs')}
          className={`py-1.5 rounded-lg text-[11px] font-display font-bold transition-colors ${
            panelTab === 'logs'
              ? 'bg-swiggy-orange text-white shadow-sm'
              : 'bg-white/5 text-white/70 hover:bg-white/10'
          }`}
        >
          Live Logs ({mcpLogs.length})
        </button>
        <button
          onClick={() => setPanelTab('controls')}
          className={`py-1.5 rounded-lg text-[11px] font-display font-bold transition-colors ${
            panelTab === 'controls'
              ? 'bg-swiggy-orange text-white shadow-sm'
              : 'bg-white/5 text-white/70 hover:bg-white/10'
          }`}
        >
          Demo Controls
        </button>
      </div>

      {panelTab === 'logs' ? (
        <>
          {/* Slim 1-Row Quick-Scene Strip (36px tall) */}
          <div className="h-[38px] px-3 border-b border-white/10 bg-[#23273A] flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => runDemoScene(n)}
                className={`px-2 py-1 rounded-md text-[10px] font-mono font-bold transition-colors shrink-0 ${
                  activeSceneId === n
                    ? 'bg-swiggy-orange text-white'
                    : 'bg-white/10 text-white/80 hover:bg-white/20'
                }`}
                title={`Run Scene ${n}`}
              >
                S{n}
              </button>
            ))}
            <div className="w-px h-4 bg-white/15 mx-0.5 shrink-0" />
            <button
              onClick={openDeadlineScreen}
              className="px-2 py-1 rounded-md bg-swiggy-orange/20 hover:bg-swiggy-orange/35 text-swiggy-orange text-[10px] font-bold flex items-center gap-1 shrink-0"
              title="Open 2-Min Deadline Screen"
            >
              <AlarmClock className="w-3 h-3" />
              Deadline
            </button>
            <button
              onClick={() => simulatePeerJoinPod('pod-block-a')}
              className="px-2 py-1 rounded-md bg-sky-500/20 hover:bg-sky-500/35 text-sky-300 text-[10px] font-bold shrink-0"
              title="Simulate peer joining Block A pod"
            >
              +1 Peer
            </button>
          </div>

          {/* Clean Filter Row */}
          <div className="px-3 py-2 border-b border-white/10 bg-[#1F2335] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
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
            <button
              onClick={clearLogs}
              className="flex items-center gap-1 text-[10px] font-mono text-white/55 hover:text-white shrink-0"
              title="Clear log entries"
            >
              <Trash2 className="w-3 h-3" />
              Clear
            </button>
          </div>

          {/* Full Remaining Height (~75%) Dedicated to JSON-RPC Logs */}
          <div className="flex-1 min-h-0 overflow-y-auto inspector-scroll p-3 space-y-2 bg-[#1A1D2B]">
            {filteredLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-6 py-10 text-white/40">
                <TerminalSquare className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-[12px] font-medium">No tool calls match this filter yet.</p>
                <p className="text-[10.5px] mt-1">
                  Tap S1–S5 above or interact with the app to stream live MCP payloads.
                </p>
              </div>
            ) : (
              filteredLogs.map((entry, idx) => (
                <LogEntryCard key={entry.id} entry={entry} defaultExpanded={idx === 0} />
              ))
            )}
          </div>
        </>
      ) : (
        /* Demo Controls Tab */
        <div className="flex-1 min-h-0 overflow-y-auto inspector-scroll p-3.5 space-y-4 bg-[#1A1D2B]">
          {/* Full 5-Scene Storyboard */}
          <section className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-display font-extrabold uppercase tracking-wider text-white/80">
              <Clapperboard className="w-3.5 h-3.5 text-swiggy-orange" />
              5-Scene Video Storyboard
            </div>
            <div className="space-y-1.5">
              {STORYBOARD_SCENES.map((scene) => {
                const isActive = activeSceneId === scene.id;
                return (
                  <button
                    key={scene.id}
                    onClick={() => {
                      runDemoScene(scene.id);
                      setPanelTab('logs');
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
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
          </section>

          {/* Campus Clock 2x2 Selector */}
          <section className="space-y-1.5 pt-3 border-t border-white/10">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-white/75">
                <Clock className="w-3.5 h-3.5 text-swiggy-orange" />
                Campus Demo Clock
              </span>
              <span className="text-[10px] font-mono text-swiggy-orange">{activeGate.shortName}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_CLOCK_PRESETS.map((preset) => {
                const active = preset.id === clockPresetId;
                return (
                  <button
                    key={preset.id}
                    onClick={() => setDemoClock(preset.id)}
                    className={`px-2.5 py-2 rounded-lg text-left border transition-all text-[10.5px] ${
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
          </section>

          {/* Deadline & Offline Controls */}
          <section className="space-y-2.5 pt-3 border-t border-white/10">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-white/75">
              Edge-Case &amp; Judge Toggles
            </div>

            <div className="space-y-2 rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] font-mono text-white/85">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulateNoRealSwitch}
                  onChange={(e) => setSimulateNoRealSwitch(e.target.checked)}
                  className="accent-[#FC8019] rounded"
                />
                <span>No Real Switch (hides Deadline Option 2)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={simulatePriceChange}
                  onChange={(e) => setSimulatePriceChange(e.target.checked)}
                  className="accent-[#FC8019] rounded"
                />
                <span>Simulate Price Change (+₹8 on tap)</span>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={loadFlagshipDemoCart}
                className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl bg-swiggy-green/20 hover:bg-swiggy-green/30 border border-swiggy-green/40 text-swiggy-green text-[10.5px] font-bold transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5" /> ₹49 Flagship
              </button>
              <button
                onClick={() => setOfflineQueued(!offlineQueued)}
                className={`flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border text-[10.5px] font-bold transition-colors ${
                  offlineQueued
                    ? 'bg-red-500/25 border-red-400/50 text-red-200'
                    : 'bg-white/5 border-white/15 text-white/80 hover:bg-white/10'
                }`}
              >
                {offlineQueued ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
                {offlineQueued ? 'Offline ON' : 'Dead-Zone Mode'}
              </button>
            </div>
          </section>

          {/* Live API Status Matrix */}
          <section className="space-y-1.5 pt-3 border-t border-white/10">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-white/75">
              Live API Status Matrix
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[9.5px] font-mono">
              <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${mcpAuth?.bridgeOnline ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                <span className="truncate">{mcpAuth?.bridgeOnline ? 'Bridge :4000 UP' : 'Bridge :4000 OFF'}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${RUNTIME_AI_STATUS.geminiConfigured ? 'bg-swiggy-green' : 'bg-amber-400'}`} />
                <span className="truncate">{RUNTIME_AI_STATUS.geminiConfigured ? 'LIVE: Gemini 2.5' : 'LOCAL: Regex'}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${osrmStatus === 'osrm-live' ? 'bg-swiggy-green' : osrmStatus === 'deterministic-fallback' ? 'bg-amber-400' : 'bg-sky-400'}`} />
                <span className="truncate">
                  {osrmStatus === 'osrm-live' ? 'LIVE: OSRM' : osrmStatus === 'deterministic-fallback' ? 'LOCAL: OSRM' : 'READY: OSRM'}
                </span>
              </div>
              <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-swiggy-green shrink-0" />
                <span className="truncate">LIVE: Tesseract</span>
              </div>
            </div>
          </section>

          {/* Replay Splash & Reset Demo */}
          <div className="pt-3 border-t border-white/10 space-y-2">
            <button
              onClick={replaySplashAndLogin}
              className="w-full py-2 rounded-xl bg-swiggy-orange/20 hover:bg-swiggy-orange/35 border border-swiggy-orange/45 text-swiggy-orange text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Replay Splash &amp; Login
            </button>
            <button
              onClick={resetDemoState}
              className="w-full py-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/15 hover:border-red-400/40 text-white/80 hover:text-red-200 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo State
            </button>
          </div>
        </div>
      )}

      {/* Compact Footer */}
      <div className="px-3.5 py-1.5 bg-[#1E2232] border-t border-white/10 text-[9.5px] font-mono text-white/45 flex items-center justify-between shrink-0">
        <span>BroadcastChannel Sync: LIVE</span>
        <span>Swiggy Pulse v2.0</span>
      </div>
    </aside>
  );
}
