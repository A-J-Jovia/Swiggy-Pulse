import React, { useMemo, useState } from 'react';
import {
  Star,
  Camera,
  MapPin,
  Flame,
  Train,
  FlaskConical,
  Moon,
  ChevronRight,
  X
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { CONTEXT_MODES } from '../data/campusConfig';
import { normalizeFoodQuery } from '../services/pulseContextEngine';
import SwiggyAddButton, { FssaiBadge } from '../components/common/SwiggyAddButton';
import FoodImage from '../components/common/FoodImage';
import { RestaurantGridSkeleton, DishGridSkeleton } from '../components/common/SwiggyLoader';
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

function DormReadyDishRow({ item, onOpenRestaurant }) {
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

        {item.restaurantName && (
          <button
            type="button"
            onClick={() => onOpenRestaurant?.(item.restaurantId)}
            className="text-[11px] font-medium text-swiggy-slate hover:text-swiggy-orange truncate flex items-center gap-1 max-w-full transition-colors"
          >
            <span className="truncate">By {item.restaurantName}</span>
            <ChevronRight className="w-3 h-3 shrink-0" />
          </button>
        )}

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
    restaurants,
    searchQuery,
    setSearchQuery,
    isHydrating
  } = usePulse();

  const normalizedSearch = normalizeFoodQuery(searchQuery);

  const displayedRestaurants = useMemo(() => {
    const source = restaurants || [];
    if (!normalizedSearch) return source;
    return source.filter((r) => {
      const restText = normalizeFoodQuery(
        `${r.name} ${r.cuisine} ${r.area || ''} ${r.specialityName || ''}`
      );
      if (restText.includes(normalizedSearch)) return true;
      return catalog.menuItems.some(
        (m) =>
          m.restaurantId === r.id &&
          normalizeFoodQuery(`${m.name} ${m.category} ${m.description}`).includes(normalizedSearch)
      );
    });
  }, [restaurants, normalizedSearch, catalog.menuItems]);

  const filteredMenu = useMemo(() => {
    return catalog.menuItems.filter((item) => {
      if (dormFilter === 'veg' && !item.isVeg) return false;
      if (dormFilter !== 'all' && dormFilter !== 'veg' && !item.dormReadyTags.includes(dormFilter)) {
        return false;
      }
      if (!normalizedSearch) return true;
      const hay = normalizeFoodQuery(
        `${item.name} ${item.restaurantName} ${item.category} ${item.description}`
      );
      return hay.includes(normalizedSearch);
    });
  }, [catalog.menuItems, dormFilter, normalizedSearch]);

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

      {/* Active Search Chip */}
      {searchQuery.trim() && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#FFF7F0] border border-[#FC8019]/30 text-[12px]">
          <span className="text-[#282C3F]">
            Results for <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong>{' '}
            <span className="text-[#686B78]">
              ({displayedRestaurants.length} kitchens · {filteredMenu.length} dishes)
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#FC8019]/30 text-[#FC8019] text-[10.5px] font-bold hover:bg-[#FC8019] hover:text-white transition-colors"
          >
            <X className="w-3 h-3" /> Clear
          </button>
        </div>
      )}

      {/* Mode-specific inline panel (only when Transit or Lab/Curfew selected) */}
      {contextMode === 'transit' && <TransitInterceptMap />}

      {contextMode === 'lab' && (
        <div className="rounded-2xl bg-gradient-to-r from-[#FFF8F2] to-[#FFFFFF] border border-[#FC8019]/35 text-[#282C3F] p-4 shadow-swiggy-card flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#60B246] text-white text-[9.5px] font-bold uppercase">
              <Camera className="w-3 h-3" /> Zero-OTP Photo Drop
            </div>
            <h3 className="font-display font-extrabold text-[15px] mt-1 text-[#282C3F]">
              Phone-Free Lab &amp; Curfew Mode
            </h3>
            <p className="text-[11px] text-[#686B78] mt-0.5">
              Rider deposits sealed bag at <strong className="text-[#282C3F]">{activeGate.shortName}</strong> desk with GPS + UTC photo proof.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveSheet({ type: 'photo-drop' })}
              className="px-3.5 py-2 rounded-xl bg-[#FC8019] hover:bg-[#e67012] text-white font-display font-extrabold text-[11.5px] flex items-center gap-1.5"
            >
              <Camera className="w-3.5 h-3.5" />
              {photoDropProof ? 'View Stamped Proof' : 'Simulate Drop'}
            </button>
            <button
              onClick={() => setActiveSheet({ type: 'gate-map' })}
              className="px-3 py-2 rounded-xl bg-[#F2F2F5] hover:bg-[#E5E6EC] text-[#282C3F] text-[11px] font-bold flex items-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-[#FC8019]" /> Gates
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
        {isHydrating ? (
          <RestaurantGridSkeleton count={6} />
        ) : (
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
        )}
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

        {isHydrating ? (
          <DishGridSkeleton count={4} />
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
          {filteredMenu.map((item) => (
            <DormReadyDishRow
              key={item.id}
              item={item}
              onOpenRestaurant={(restaurantId) => {
                const target = displayedRestaurants.find((r) => r.id === restaurantId);
                if (target) openRestaurantMenu(target);
              }}
            />
          ))}
        </div>
        )}
      </section>
    </div>
  );
}
