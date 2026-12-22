import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Clock, MapPin } from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import { usePulse } from '../../context/PulseContext';
import { CAMPUS_GATES, CAMPUS_INFO, DEMO_CLOCK_PRESETS } from '../../data/campusConfig';

function makeActiveGateIcon() {
  return L.divIcon({
    className: '',
    html: '<div class="pulse-pin-wrap"><span class="pulse-pin-ring" style="background:rgba(252,128,25,0.48)"></span><span class="pulse-pin-dot" style="background:#FC8019"></span></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
}

export default function GateMapSheet({ onClose }) {
  const { activeGate, clockPresetId, setDemoClock } = usePulse();
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  useEffect(() => {
    if (!mapElRef.current || mapRef.current) return;
    const map = L.map(mapElRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView(CAMPUS_INFO.center, 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18 }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    // Crucial inside slide-up bottom sheets: invalidate size after animation finishes
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 360);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(mapElRef.current);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    if (!group || !mapRef.current) return;
    group.clearLayers();

    CAMPUS_GATES.forEach((gate) => {
      const isCurrent = gate.id === activeGate.id;
      L.polygon(gate.polygon, {
        color: isCurrent ? '#60B246' : '#686B78',
        weight: isCurrent ? 3 : 1.5,
        fillColor: isCurrent ? '#60B246' : '#282C3F',
        fillOpacity: isCurrent ? 0.34 : 0.08
      }).addTo(group);

      if (isCurrent) {
        L.marker(gate.coords, { icon: makeActiveGateIcon() })
          .bindTooltip(`${gate.shortName} (ACTIVE)`, {
            permanent: true,
            direction: 'top',
            offset: [0, -10]
          })
          .addTo(group);
      } else {
        L.circleMarker(gate.coords, {
          radius: 5,
          color: '#FFFFFF',
          weight: 2,
          fillColor: '#686B78',
          fillOpacity: 0.9
        })
          .bindTooltip(gate.shortName, {
            permanent: true,
            direction: 'top',
            offset: [0, -8]
          })
          .addTo(group);
      }
    });

    mapRef.current.invalidateSize();
    mapRef.current.panTo(activeGate.coords, { animate: true });
  }, [activeGate]);

  return (
    <BottomSheet
      title="Time-Shifted Gate Routing"
      subtitle={`VIT Chennai (${CAMPUS_INFO.gpsLabel}) · clock-aware OSM polygons`}
      onClose={onClose}
    >
      <div className="space-y-3">
        <div
          ref={mapElRef}
          className="w-full h-[204px] rounded-2xl overflow-hidden border border-swiggy-charcoal/10 bg-[#E8ECF2]"
        />

        <div className="space-y-1.5">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-swiggy-slate flex items-center gap-1">
            <Clock className="w-3 h-3 text-swiggy-orange" /> Test Campus Clock
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DEMO_CLOCK_PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => setDemoClock(p.id)}
                className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors ${
                  clockPresetId === p.id
                    ? 'bg-swiggy-orange text-white border-swiggy-orange'
                    : 'bg-swiggy-surface text-swiggy-charcoal border-transparent'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          {CAMPUS_GATES.map((g) => {
            const isCurrent = g.id === activeGate.id;
            return (
              <div
                key={g.id}
                className={`p-2.5 rounded-xl border ${
                  isCurrent ? 'border-swiggy-green bg-swiggy-green/5' : 'border-swiggy-surface bg-swiggy-white'
                }`}
              >
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-display font-bold text-swiggy-charcoal flex items-center gap-1">
                    <MapPin className={`w-3.5 h-3.5 ${isCurrent ? 'text-swiggy-green' : 'text-swiggy-slate'}`} />
                    {g.name}
                  </span>
                  <span className="text-[9.5px] font-mono text-swiggy-slate">{g.activeRange}</span>
                </div>
                <p className="text-[10px] text-swiggy-slate mt-0.5 leading-snug">{g.instructions}</p>
              </div>
            );
          })}
        </div>
      </div>
    </BottomSheet>
  );
}
