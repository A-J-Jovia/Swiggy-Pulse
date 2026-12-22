import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Train, Clock, CheckCircle2, Navigation, ShieldCheck, AlertTriangle, Camera } from 'lucide-react';
import { TRANSIT_STOPS } from '../../data/transitStops';
import { usePulse } from '../../context/PulseContext';
import { fetchTransitRoute } from '../../services/geoService';
import { mcpEngine } from '../../services/mcpEngine';
import SwiggyAddButton, { FssaiBadge } from '../common/SwiggyAddButton';
import FoodImage from '../common/FoodImage';

function makePulsingIcon(color = '#FC8019', ringColor = 'rgba(252,128,25,0.45)') {
  return L.divIcon({
    className: '',
    html: `<div class="pulse-pin-wrap"><span class="pulse-pin-ring" style="background:${ringColor}"></span><span class="pulse-pin-dot" style="background:${color}"></span></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
}

function formatHoldClock(totalSecs) {
  const m = Math.floor(totalSecs / 60);
  const s = totalSecs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function TransitInterceptMap() {
  const {
    selectedStopId,
    setSelectedStopId,
    transitArmed,
    setTransitArmed,
    appendLogs,
    showToast,
    catalog,
    setOsrmStatus,
    setActiveSheet
  } = usePulse();

  const stop = TRANSIT_STOPS.find((s) => s.id === selectedStopId) || TRANSIT_STOPS[0];
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [routeMeta, setRouteMeta] = useState({
    source: 'deterministic-fallback',
    durationMins: stop.riderTransitMins,
    distanceKm: 2.2
  });
  const [delayNotice, setDelayNotice] = useState(null);
  const [delayOffsetMins, setDelayOffsetMins] = useState(0);

  const holdDispatchMins = Math.max(
    0,
    stop.etaMinutesFromNow + delayOffsetMins - stop.kitchenPrepMins - routeMeta.durationMins
  );
  const [holdSecondsLeft, setHoldSecondsLeft] = useState(holdDispatchMins * 60);

  useEffect(() => {
    setHoldSecondsLeft(holdDispatchMins * 60);
  }, [holdDispatchMins, selectedStopId]);

  useEffect(() => {
    if (!transitArmed) return;
    const timer = setInterval(() => {
      setHoldSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [transitArmed]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView(stop.coords, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Ensure crisp tiles after mode switch/mount
    const t1 = setTimeout(() => map.invalidateSize(), 120);
    const t2 = setTimeout(() => map.invalidateSize(), 360);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapContainerRef.current);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    (async () => {
      const route = await fetchTransitRoute(stop);
      if (!active) return;
      setRouteMeta(route);
      setOsrmStatus?.(route.source);
      group.clearLayers();

      const line = L.polyline(route.polyline, {
        color: '#FC8019',
        weight: 4,
        dashArray: '8 6'
      }).addTo(group);

      // Pulsing Swiggy Orange rider/kitchen marker
      L.marker(stop.restaurantCoords, {
        icon: makePulsingIcon('#FC8019', 'rgba(252,128,25,0.45)')
      })
        .bindTooltip('Rider / Kitchen', { permanent: true, direction: 'top', offset: [0, -10] })
        .addTo(group);

      // Pulsing Instamart Green station exit marker
      L.marker(stop.coords, {
        icon: makePulsingIcon('#60B246', 'rgba(96,178,70,0.42)')
      })
        .bindTooltip(stop.name.split(' ')[0] + ' Exit', {
          permanent: true,
          direction: 'top',
          offset: [0, -10]
        })
        .addTo(group);

      map.invalidateSize();
      map.fitBounds(line.getBounds(), { padding: [30, 30] });
    })();

    return () => {
      active = false;
    };
  }, [stop]);

  const suggestedItems = catalog.menuItems.filter((i) => stop.suggestedItemIds.includes(i.id));

  const handleArmIntercept = () => {
    setTransitArmed(true);
    setHoldSecondsLeft(holdDispatchMins * 60);
    appendLogs(
      mcpEngine.customLocalEvent({
        tool: 'transit_intercept_arm',
        note: `Hold kitchen dispatch ${holdDispatchMins} min so order meets train exit`,
        request: {
          exit_stop: stop.name,
          arrival_in_mins: stop.etaMinutesFromNow,
          kitchen_prep_mins: stop.kitchenPrepMins,
          rider_transit_mins: routeMeta.durationMins,
          route_source: routeMeta.source
        },
        response: {
          status: 'DISPATCH_HELD',
          fire_kitchen_in_mins: holdDispatchMins,
          intercept_eta: `Matches arrival (${stop.etaMinutesFromNow} min)`
        }
      })
    );
    showToast(`Transit Intercept armed for ${stop.name}!`, 'green');
  };

  return (
    <div className="space-y-2.5">
      <div className="rounded-2xl bg-swiggy-white border border-swiggy-charcoal/10 shadow-swiggy-card overflow-hidden">
        <div className="px-3.5 py-3 bg-gradient-to-r from-[#FFF7F0] to-[#FFFFFF] border-b border-[#FC8019]/20 text-[#282C3F] flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 font-display font-extrabold text-[13.5px]">
              <Train className="w-4 h-4 text-[#FC8019]" />
              Day-Scholar Transit Intercept
            </div>
            <p className="text-[10.5px] text-[#686B78]">4:30–7:00 PM window · hold dispatch till exit</p>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#60B246]/15 text-[#60B246] border border-[#60B246]/30 text-[9px] font-bold uppercase">
            OSRM
          </span>
        </div>

        {/* Stop selector pills */}
        <div className="px-3 pt-2.5 flex gap-1.5 overflow-x-auto no-scrollbar">
          {TRANSIT_STOPS.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSelectedStopId(s.id);
                setTransitArmed(false);
              }}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold border whitespace-nowrap transition-colors shrink-0 ${
                s.id === selectedStopId
                  ? 'bg-swiggy-orange text-white border-swiggy-orange'
                  : 'bg-swiggy-surface text-swiggy-charcoal border-transparent'
              }`}
            >
              {s.name.split(' ')[0]} · {s.etaMinutesFromNow}m
            </button>
          ))}
        </div>

        {/* Leaflet map */}
        <div className="p-3">
          <div
            ref={mapContainerRef}
            className="w-full h-[200px] md:h-[270px] rounded-xl overflow-hidden border border-swiggy-charcoal/10 bg-[#E8ECF2]"
          />

          <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
            <div className="rounded-xl bg-swiggy-surface p-2">
              <div className="text-[9.5px] text-swiggy-slate">Your Arrival</div>
              <div className="font-display font-extrabold text-[13px] text-swiggy-charcoal tabular-nums">
                {stop.etaMinutesFromNow} min
              </div>
            </div>
            <div className="rounded-xl bg-swiggy-surface p-2">
              <div className="text-[9.5px] text-swiggy-slate">Prep + Rider</div>
              <div className="font-display font-extrabold text-[13px] text-swiggy-charcoal tabular-nums">
                {stop.kitchenPrepMins + routeMeta.durationMins} min
              </div>
            </div>
            <div className="rounded-xl bg-swiggy-orange/10 border border-swiggy-orange/30 p-2">
              <div className="text-[9.5px] text-swiggy-orange font-bold">Hold Dispatch</div>
              <div className="font-mono font-extrabold text-[13px] text-swiggy-orange tabular-nums">
                {transitArmed ? formatHoldClock(holdSecondsLeft) : `${holdDispatchMins} min`}
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] text-swiggy-slate">
            <span className="flex items-center gap-1">
              <Navigation className="w-3 h-3 text-swiggy-orange" />
              {routeMeta.distanceKm} km · {routeMeta.source === 'osrm-live' ? 'Live OSRM' : 'Cached Route'}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" /> {stop.type}
            </span>
          </div>

          <button
            onClick={handleArmIntercept}
            className={`mt-2.5 w-full py-2 rounded-xl font-display font-extrabold text-[12px] flex items-center justify-center gap-1.5 transition-colors ${
              transitArmed
                ? 'bg-swiggy-green text-white'
                : 'bg-swiggy-orange hover:bg-[#e57012] text-white'
            }`}
          >
            {transitArmed ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Holding Kitchen Dispatch · {formatHoldClock(holdSecondsLeft)}
              </>
            ) : (
              'Hold Dispatch to Match My Arrival'
            )}
          </button>

          {/* Campus Gate Two-Stage Guardrail Bar */}
          <div className="mt-3 rounded-xl bg-swiggy-surface/80 border border-swiggy-charcoal/10 p-2.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
              <span className="font-display font-extrabold text-swiggy-charcoal flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-swiggy-green" />
                Stage 1: T-35m Cutoff Locked · Stage 2: T-18m GPS Kitchen Check
              </span>
            </div>

            {delayNotice && (
              <div
                className={`rounded-lg px-2.5 py-1.5 text-[10px] font-semibold flex items-start gap-1.5 ${
                  delayNotice.tone === 'warn'
                    ? 'bg-amber-50 border border-amber-300 text-amber-900'
                    : 'bg-swiggy-green/10 border border-swiggy-green/30 text-swiggy-charcoal'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-swiggy-orange" />
                <span>{delayNotice.text}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDelayOffsetMins(8);
                  setTransitArmed(true);
                  const msg = '+8m traffic delay: kitchen fire shifted back 8 mins so food is not cooked early.';
                  setDelayNotice({ tone: 'ok', text: msg });
                  appendLogs(
                    mcpEngine.customLocalEvent({
                      tool: 'transit_delay_shifted',
                      note: msg,
                      request: { delay_mins: 8, stage: 'PRE_FIRE_T18' },
                      response: { kitchen_fire_shifted_mins: 8, auto_cancelled: false }
                    })
                  );
                  showToast('Kitchen fire shifted back +8 mins', 'green');
                }}
                className="px-2 py-1.5 rounded-lg bg-white border border-swiggy-charcoal/15 hover:border-swiggy-orange text-[10px] font-bold text-swiggy-charcoal transition-colors"
              >
                +8m Traffic Delay
              </button>

              <button
                type="button"
                onClick={() => {
                  setDelayOffsetMins(25);
                  setTransitArmed(false);
                  const msg = '+25m delay (>20m Rule): auto-shifted to next Pod or auto-cancelled at ₹0.';
                  setDelayNotice({ tone: 'warn', text: msg });
                  appendLogs(
                    mcpEngine.customLocalEvent({
                      tool: 'transit_delay_auto_shift',
                      status: 'WARN',
                      note: msg,
                      request: { delay_mins: 25, rule_threshold_mins: 20 },
                      response: { action: 'AUTO_SHIFT_OR_CANCEL', penalty_inr: 0 }
                    })
                  );
                  showToast('>20m delay rule triggered — auto-shift / ₹0 cancel', 'orange');
                }}
                className="px-2 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-50 text-[10px] font-bold text-amber-900 transition-colors"
              >
                +25m Delay (&gt;20m Rule)
              </button>

              <button
                type="button"
                onClick={() => {
                  const msg = 'Post-fire delay: zero-wait Gate Photo Drop triggered so rider leaves with 0s idle time.';
                  setDelayNotice({ tone: 'warn', text: msg });
                  appendLogs(
                    mcpEngine.customLocalEvent({
                      tool: 'transit_post_fire_photo_drop',
                      note: msg,
                      request: { stage: 'POST_FIRE', rider_idle_secs: 0 },
                      response: { fallback: 'GATE_PHOTO_DROP', sheet_opened: true }
                    })
                  );
                  setActiveSheet({ type: 'photo-drop' });
                }}
                className="px-2 py-1.5 rounded-lg bg-swiggy-charcoal hover:bg-swiggy-orange text-white text-[10px] font-bold flex items-center justify-center gap-1 transition-colors"
              >
                <Camera className="w-3 h-3" />
                Post-Fire → Photo Drop
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Commuter grab-and-go suggestions */}
      <div className="rounded-2xl bg-swiggy-white border border-swiggy-charcoal/10 p-3 shadow-swiggy-card space-y-2">
        <div className="text-[11.5px] font-display font-extrabold text-swiggy-charcoal">
          One-Hand Grab-and-Go Picks for {stop.name.split(' ')[0]}
        </div>
        <div className="space-y-2.5">
          {suggestedItems.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FoodImage src={item.imageUrl} alt={item.name} className="w-10 h-10 rounded-xl shrink-0" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <FssaiBadge isVeg={item.isVeg} />
                    <span className="text-[11.5px] font-bold text-swiggy-charcoal truncate">{item.name}</span>
                  </div>
                  <div className="text-[10px] text-swiggy-slate">
                    ₹{item.price} · {item.prepMins} min prep · Dorm-Ready
                  </div>
                </div>
              </div>
              <SwiggyAddButton item={item} source="food" className="min-w-[68px] h-[27px] text-[10.5px]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
