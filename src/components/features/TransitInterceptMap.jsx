import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Train, Clock, CheckCircle2, Navigation } from 'lucide-react';
import { TRANSIT_STOPS } from '../../data/transitStops';
import { usePulse } from '../../context/PulseContext';
import { fetchTransitRoute } from '../../services/geoService';
import { mcpEngine } from '../../services/mcpEngine';
import SwiggyAddButton, { FssaiBadge } from '../common/SwiggyAddButton';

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
    setOsrmStatus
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

  const holdDispatchMins = Math.max(0, stop.etaMinutesFromNow - stop.kitchenPrepMins - routeMeta.durationMins);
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
        <div className="px-3 py-2.5 bg-gradient-to-r from-[#282C3F] to-[#3A405A] text-white flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 font-display font-extrabold text-[13px]">
              <Train className="w-4 h-4 text-swiggy-orange" />
              Day-Scholar Transit Intercept
            </div>
            <p className="text-[10px] text-white/75">4:30–7:00 PM window · hold dispatch till exit</p>
          </div>
          <span className="px-2 py-0.5 rounded bg-swiggy-green text-white text-[9px] font-bold uppercase">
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
                <span className="text-xl">{item.emoji}</span>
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
