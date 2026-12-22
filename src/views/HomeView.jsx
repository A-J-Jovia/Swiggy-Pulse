import React, { useMemo, useState } from 'react';
import {
  Star,
  Camera,
  MapPin,
  Flame,
  Train,
  FlaskConical,
  Moon,
  ChevronRight
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { CONTEXT_MODES } from '../data/campusConfig';
import { RESTAURANTS } from '../data/menuCatalog';
import SwiggyAddButton, { FssaiBadge } from '../components/common/SwiggyAddButton';
import FoodImage from '../components/common/FoodImage';
import CampusCopilotBar from '../components/features/CampusCopilotBar';
import MessSkipCard from '../components/features/MessSkipCard';
import FlashStashCarousel from '../components/features/FlashStashCarousel';
import FocusPodBanner from '../components/features/FocusPodBanner';
import DormReadyChips from '../components/features/DormReadyChips';
import TransitInterceptMap from '../components/features/TransitInterceptMap';

const MODE_ICONS = {
  hostel: Moon,
  transit: Train,
  lab: FlaskConical
};

function formatDormMetadata(item) {
  if (item.requiresGravyGuard) return 'Gravy Guard Recommended';
  const labels = [];
  if (item.dormReadyTags?.includes('zero-utensil')) labels.push('No-Plate');
  labels.push('Spill-Safe');
  if (item.dormReadyTags?.includes('low-gi') || item.dormReadyTags?.includes('zero-utensil')) {
    labels.push('No-Microwave');
  }
  return labels.join(' · ');
}

function DormReadyDishRow({ item }) {
  const [expanded, setExpanded] = useState(false);
  const desc = item.description || '';
  const isLong = desc.length > 74;

  return (
    <div className="p-3.5 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/8 shadow-swiggy-card hover:shadow-swiggy-float transition-shadow flex items-start justify-between gap-3 h-full">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5 min-h-[16px]">
          <FssaiBadge isVeg={item.isVeg} />
          {item.isBestseller && (
            <span className="text-[10px] font-bold text-[#E85D04]">Bestseller</span>
          )}
        </div>

        <h4 className="font-display font-bold text-[13.5px] text-swiggy-charcoal leading-snug">
          {item.name}
        </h4>

        <div className="flex items-center gap-1.5 text-[11.5px] tabular-nums flex-wrap">
          <span className="font-display font-extrabold text-swiggy-charcoal">₹{item.price}</span>
          {item.originalPrice && (
            <span className="text-swiggy-slate line-through text-[10px]">₹{item.originalPrice}</span>
          )}
          <span className="text-swiggy-slate">·</span>
          <span className="inline-flex items-center gap-0.5 text-swiggy-green font-bold text-[10.5px]">
            <Star className="w-2.5 h-2.5 fill-swiggy-green" /> {item.rating}
          </span>
          <span className="text-swiggy-slate text-[10.5px] font-medium">
            · {item.prepMins + 8}–{item.prepMins + 13} mins
          </span>
        </div>

        <p
          className={`text-[10.5px] font-medium ${
            item.requiresGravyGuard ? 'text-[#C2410C]' : 'text-swiggy-slate'
          }`}
        >
          {formatDormMetadata(item)}
        </p>

        {desc && (
          <p className="text-[10.5px] text-swiggy-slate leading-snug">
            {expanded || !isLong ? desc : `${desc.slice(0, 72)}... `}
            {isLong && (
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="font-bold text-swiggy-charcoal hover:text-swiggy-orange ml-0.5"
              >
                {expanded ? 'less' : '...more'}
              </button>
            )}
          </p>
        )}
      </div>

      <div className="flex flex-col items-center shrink-0 w-[104px]">
        <FoodImage
          src={item.imageUrl}
          alt={item.name}
          className="w-[104px] h-[96px] rounded-2xl border border-swiggy-charcoal/8 shadow-sm"
        />
        <SwiggyAddButton item={item} source="food" className="-mt-3.5 relative z-10" />
      </div>
    </div>
  );
}

export default function HomeView() {
  const {
    contextMode,
    setContextMode,
    dormFilter,
    catalog,
    activeGate,
    setActiveSheet,
    photoDropProof,
    openRestaurantMenu,
    restaurantStats,
    liveRestaurants
  } = usePulse();

  const displayedRestaurants =
    liveRestaurants && liveRestaurants.length > 0 ? liveRestaurants : RESTAURANTS;

  const filteredMenu = useMemo(() => {
    return catalog.menuItems.filter((item) => {
      if (dormFilter === 'all') return true;
      if (dormFilter === 'veg') return item.isVeg;
      return item.dormReadyTags.includes(dormFilter);
    });
  }, [catalog.menuItems, dormFilter]);

  return (
    <div className="space-y-6 pb-8">
      {/* 1. Compact Top Utility Row: Pulse AI / Search left + 3-tab Context pill right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7">
          <CampusCopilotBar />
        </div>
        <div className="lg:col-span-5 p-1 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/10 shadow-swiggy-card grid grid-cols-3 gap-1">
          {CONTEXT_MODES.map((m) => {
            const Icon = MODE_ICONS[m.id] || Moon;
            const active = contextMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setContextMode(m.id)}
                className={`py-2.5 px-2 rounded-xl text-[11.5px] font-display font-bold flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-swiggy-orange text-white shadow-sm'
                    : 'text-swiggy-slate hover:text-swiggy-charcoal hover:bg-swiggy-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{m.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode-specific inline panel (only when Transit or Lab/Curfew selected) */}
      {contextMode === 'transit' && <TransitInterceptMap />}

      {contextMode === 'lab' && (
        <div className="rounded-2xl bg-swiggy-charcoal text-white p-4 shadow-swiggy-card flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-swiggy-green text-white text-[9.5px] font-bold uppercase">
              <Camera className="w-3 h-3" /> Zero-OTP Photo Drop
            </div>
            <h3 className="font-display font-extrabold text-[15px] mt-1">
              Phone-Free Lab &amp; Curfew Mode
            </h3>
            <p className="text-[11px] text-white/75 mt-0.5">
              Rider deposits sealed bag at <strong>{activeGate.shortName}</strong> desk with GPS + UTC photo proof.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveSheet({ type: 'photo-drop' })}
              className="px-3.5 py-2 rounded-xl bg-swiggy-orange hover:bg-[#e67012] font-display font-extrabold text-[11.5px] flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              {photoDropProof ? 'View Stamped Proof' : 'Simulate Drop'}
            </button>
            <button
              onClick={() => setActiveSheet({ type: 'gate-map' })}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5" /> Gates
            </button>
          </div>
        </div>
      )}

      {/* 2. Active Campus Strip (Single compact row — 2 equal-height cards, Pod appears ONCE) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        <FocusPodBanner />
        <MessSkipCard />
      </div>

      {/* 3. Top Restaurants Near VIT Chennai (600127) — Front & Center, 3-column Swiggy grid */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display font-extrabold text-[18px] text-swiggy-charcoal tracking-tight">
            Top Restaurants Near VIT Chennai (600127)
          </h2>
          <span className="text-[11px] text-swiggy-slate font-medium shrink-0">
            Tap any kitchen for menu &amp; reviews
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedRestaurants.map((rest) => {
            const liveSpeciality = restaurantStats[rest.id]?.specialityName ?? rest.specialityName;
            const liveReorderPct = restaurantStats[rest.id]?.reorderPct ?? rest.reorderPct ?? 92;
            return (
              <button
                key={rest.id}
                type="button"
                onClick={() => openRestaurantMenu(rest)}
                className="text-left rounded-2xl border border-swiggy-charcoal/8 bg-swiggy-white shadow-swiggy-card hover:shadow-swiggy-float hover:-translate-y-0.5 transition-all overflow-hidden flex flex-col group"
              >
                <div className="relative h-[140px] w-full overflow-hidden">
                  <FoodImage
                    src={rest.imageUrl}
                    alt={rest.name}
                    className="w-full h-full"
                    imgClassName="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div
                    className="absolute inset-0 flex flex-col justify-between p-3"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(27,30,36,0.92) 0%, rgba(27,30,36,0.22) 55%, transparent 100%)'
                    }}
                  >
                    <span className="self-start px-2 py-0.5 rounded-md bg-black/45 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-wide">
                      {rest.featuredTag}
                    </span>
                    <div className="font-display font-extrabold text-[15px] tracking-tight text-white uppercase leading-none drop-shadow-sm">
                      {rest.offerText}
                    </div>
                  </div>
                </div>

                <div className="p-3.5 flex-1 flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="font-display font-extrabold text-[14px] text-swiggy-charcoal truncate group-hover:text-swiggy-orange transition-colors">
                      {rest.name}
                    </div>
                    <ChevronRight className="w-4 h-4 text-swiggy-slate shrink-0 group-hover:text-swiggy-orange" />
                  </div>

                  <div className="flex items-center gap-1.5 text-[11.5px] text-swiggy-charcoal font-bold tabular-nums">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-swiggy-green text-white">
                      <Star className="w-2.5 h-2.5 fill-white" />
                    </span>
                    <span>{rest.rating}</span>
                    <span className="text-swiggy-slate font-semibold">
                      • {rest.etaMins}–{rest.etaMins + 4} mins
                    </span>
                  </div>

                  <div className="text-[11px] text-swiggy-slate truncate">{rest.cuisine}</div>

                  {liveSpeciality && (
                    <div className="mt-1.5 pt-1.5 border-t border-swiggy-surface text-[10.5px] leading-snug text-swiggy-charcoal">
                      <span className="font-bold text-swiggy-orange">Campus Speciality:</span>{' '}
                      <span className="font-semibold">{liveSpeciality}</span>{' '}
                      <span className="text-swiggy-green font-bold tabular-nums">
                        · {liveReorderPct}% reorder
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. 9:30 PM Flash-Stash (3 Clean Cards with Real Working Photos + Load ₹49 Flagship action) */}
      <FlashStashCarousel />

      {/* 5. Dorm-Ready Dishes Near VIT (Clean 2-column uniform dish cards) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-extrabold text-[18px] text-swiggy-charcoal tracking-tight flex items-center gap-1.5">
            Dorm-Ready Dishes Near VIT
            <Flame className="w-4 h-4 text-swiggy-orange" />
          </h2>
          <span className="text-[11px] text-swiggy-slate font-medium">{filteredMenu.length} picks</span>
        </div>

        <DormReadyChips />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
          {filteredMenu.map((item) => (
            <DormReadyDishRow key={item.id} item={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
