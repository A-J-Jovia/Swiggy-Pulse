import React, { useEffect, useState } from 'react';
import { Star, Calendar, Ticket, CheckCircle2, MapPin } from 'lucide-react';
import { DINEOUT_RESTAURANTS, SCENES_EVENTS } from '../data/menuCatalog';
import { usePulse } from '../context/PulseContext';
import { mcpEngine } from '../services/mcpEngine';
import FoodImage from '../components/common/FoodImage';

export default function DineoutScenesView() {
  const { bookDineoutTable, tableBookings, appendLogs, rsvpEventIds, toggleSceneRsvp } = usePulse();
  const [selectedSlots, setSelectedSlots] = useState({});

  useEffect(() => {
    appendLogs(
      mcpEngine.searchDineout({ groupSize: 4, budget: 'student' }),
      mcpEngine.discoverEvents({ maxPrice: 199 })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5 pb-6">
      {/* Dineout Header */}
      <div className="space-y-1">
        <h2 className="font-display font-extrabold text-[16px] text-swiggy-charcoal">
          Swiggy Dineout · Group Treats
        </h2>
        <p className="text-[11px] text-swiggy-slate">
          Post-exam tables for 4+ students with verified campus discounts.
        </p>
      </div>

      {/* Confirmed Bookings */}
      {tableBookings.length > 0 && (
        <div className="space-y-1.5">
          {tableBookings.map((b) => (
            <div
              key={b.id}
              className="rounded-xl bg-swiggy-green/10 border border-swiggy-green/35 px-3 py-2 flex items-center justify-between text-[11px]"
            >
              <div>
                <div className="font-display font-bold text-swiggy-charcoal flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-swiggy-green" />
                  {b.venueName} · {b.slot}
                </div>
                <div className="text-[9.5px] text-swiggy-green font-mono">{b.id} · {b.offer}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dineout Venues */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {DINEOUT_RESTAURANTS.map((venue) => {
          const pickedSlot = selectedSlots[venue.id] || venue.slots[1];
          return (
            <div
              key={venue.id}
              className="rounded-2xl border border-swiggy-charcoal/10 bg-swiggy-white shadow-swiggy-card overflow-hidden"
            >
              <div className="relative h-32 overflow-hidden">
                <FoodImage src={venue.imageUrl} alt={venue.name} className="w-full h-full" />
                <div
                  className="absolute inset-0 p-3 flex flex-col justify-between text-white"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(27,30,36,0.92) 0%, rgba(27,30,36,0.28) 60%, transparent 100%)'
                  }}
                >
                  <span className="self-start px-1.5 py-0.5 rounded bg-black/40 backdrop-blur-sm text-[9px] font-bold uppercase tracking-wide">
                    {venue.studentBadge}
                  </span>
                  <div>
                    <h3 className="font-display font-extrabold text-[14.5px] leading-tight">{venue.name}</h3>
                    <p className="text-[10px] text-white/85 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {venue.area}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-3 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-swiggy-green">{venue.offer}</span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-swiggy-charcoal">
                    <Star className="w-3 h-3 text-swiggy-green fill-swiggy-green" /> {venue.rating} · {venue.costForGroup}
                  </span>
                </div>

                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {venue.slots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setSelectedSlots((prev) => ({ ...prev, [venue.id]: slot }))}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold border whitespace-nowrap transition-colors ${
                        pickedSlot === slot
                          ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal'
                          : 'bg-swiggy-surface text-swiggy-charcoal border-transparent'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => bookDineoutTable(venue, pickedSlot)}
                  className="w-full py-2 rounded-xl bg-swiggy-orange hover:bg-[#e57012] text-white font-display font-extrabold text-[11.5px] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Calendar className="w-3.5 h-3.5" /> Book Table for 4 · {pickedSlot}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Swiggy Scenes Events */}
      <section className="space-y-2 pt-2 border-t border-swiggy-surface">
        <div>
          <h3 className="font-display font-extrabold text-[15px] text-swiggy-charcoal flex items-center gap-1.5">
            <Ticket className="w-4 h-4 text-swiggy-orange" />
            Swiggy Scenes · Post-Exam Events
          </h3>
          <p className="text-[10.5px] text-swiggy-slate">
            Surfaced via <code className="font-mono text-swiggy-charcoal">swiggy-scenes: discover_events</code>
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SCENES_EVENTS.map((ev) => (
            <div
              key={ev.id}
              className="rounded-2xl border border-swiggy-charcoal/10 bg-swiggy-white shadow-swiggy-card hover:shadow-swiggy-float transition-shadow overflow-hidden"
            >
              <div className="relative h-28 overflow-hidden">
                <FoodImage src={ev.imageUrl} alt={ev.title} className="w-full h-full" />
                <div
                  className="absolute inset-0 p-3 flex flex-col justify-between text-white"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(27,30,36,0.92) 0%, rgba(27,30,36,0.25) 60%, transparent 100%)'
                  }}
                >
                  <span className="self-start px-1.5 py-0.5 rounded bg-black/40 backdrop-blur-sm text-[9px] font-bold uppercase">
                    {ev.tag}
                  </span>
                  <div className="font-display font-extrabold text-[13px] leading-tight">{ev.title}</div>
                </div>
              </div>
              <div className="p-2.5 space-y-2">
                <div className="text-[10.5px] text-swiggy-slate">
                  <div>{ev.venue}</div>
                  <div className="font-semibold text-swiggy-charcoal">{ev.dateLabel} · {ev.spotsLeft} spots left</div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal tabular-nums">
                    ₹{ev.price}
                  </span>
                  <button
                    onClick={() => toggleSceneRsvp(ev)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                      rsvpEventIds.includes(ev.id)
                        ? 'bg-swiggy-green text-white hover:bg-[#4e9738]'
                        : 'bg-swiggy-charcoal text-white hover:bg-swiggy-orange'
                    }`}
                  >
                    {rsvpEventIds.includes(ev.id) ? 'Going ✓' : 'Interested'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
