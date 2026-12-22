import React, { useMemo } from 'react';
import {
  Star,
  ShieldAlert,
  Camera,
  MapPin,
  Sparkles,
  Flame,
  Train,
  FlaskConical,
  Moon
} from 'lucide-react';
import { usePulse } from '../context/PulseContext';
import { CONTEXT_MODES } from '../data/campusConfig';
import { RESTAURANTS } from '../data/menuCatalog';
import SwiggyAddButton, { FssaiBadge } from '../components/common/SwiggyAddButton';
import CampusCopilotBar from '../components/features/CampusCopilotBar';
import MessSkipCard from '../components/features/MessSkipCard';
import FlashStashCarousel from '../components/features/FlashStashCarousel';
import FocusPodBanner from '../components/features/FocusPodBanner';
import DormReadyChips from '../components/features/DormReadyChips';
import TransitInterceptMap from '../components/features/TransitInterceptMap';
import MessGapCopilot from '../components/features/MessGapCopilot';

const MODE_ICONS = {
  hostel: Moon,
  transit: Train,
  lab: FlaskConical
};

export default function HomeView() {
  const {
    contextMode,
    setContextMode,
    dormFilter,
    catalog,
    activeGate,
    setActiveSheet,
    photoDropProof,
    loadFlagshipDemoCart
  } = usePulse();

  const filteredMenu = useMemo(() => {
    return catalog.menuItems.filter((item) => {
      if (dormFilter === 'all') return true;
      if (dormFilter === 'veg') return item.isVeg;
      return item.dormReadyTags.includes(dormFilter);
    });
  }, [catalog.menuItems, dormFilter]);

  return (
    <div className="space-y-5 pb-6">
      {/* Top Row: Context Mode Switcher + Campus Copilot Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
        <div className="lg:col-span-5 p-1 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/10 shadow-swiggy-card grid grid-cols-3 gap-1">
          {CONTEXT_MODES.map((m) => {
            const Icon = MODE_ICONS[m.id] || Moon;
            const active = contextMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setContextMode(m.id)}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-display font-bold flex items-center justify-center gap-1.5 transition-all ${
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
        <div className="lg:col-span-7">
          <CampusCopilotBar />
        </div>
      </div>

      {/* Flagship Demo Hero Strip (full-width Swiggy web promo banner) */}
      {contextMode === 'hostel' && (
        <button
          onClick={loadFlagshipDemoCart}
          className="w-full rounded-2xl bg-gradient-to-r from-[#FC8019] via-[#F56A0D] to-[#E85D04] p-4 md:p-5 text-white text-left flex items-center justify-between gap-4 shadow-swiggy-card hover:shadow-swiggy-float active:scale-[0.995] transition-all"
        >
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> 9:35 PM Exam-Week Flagship Flow
            </div>
            <div className="font-display font-extrabold text-[17px] md:text-[21px] mt-1.5 leading-tight">
              ₹79 Flash-Stash − ₹30 Mess-Skip = ₹49 Net Checkout
            </div>
            <p className="text-[11.5px] md:text-[12.5px] text-white/90 mt-1">
              Click to load the Bakery Mystery Box into the 3/4 Block A Focus-Pod with ₹0 delivery & Wallet-Lock pre-auth.
            </p>
          </div>
          <div className="text-4xl md:text-5xl shrink-0 drop-shadow-sm">🥐</div>
        </button>
      )}

      {/* TRANSIT MODE: Leaflet OSRM Map */}
      {contextMode === 'transit' && <TransitInterceptMap />}

      {/* LAB / CURFEW MODE: Photo Drop Banner */}
      {contextMode === 'lab' && (
        <div className="rounded-2xl bg-gradient-to-br from-[#282C3F] to-[#1D2030] text-white p-3.5 shadow-swiggy-card space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-swiggy-green text-white text-[9px] font-bold uppercase">
                <Camera className="w-2.5 h-2.5" /> Zero-OTP Photo Drop
              </div>
              <h3 className="font-display font-extrabold text-[14px] mt-1">
                Phone-Free Lab & Curfew Mode
              </h3>
              <p className="text-[10.5px] text-white/75 mt-0.5 leading-snug">
                Rider deposits sealed bag at <strong>{activeGate.shortName}</strong> desk and uploads a GPS + timestamp watermarked photo.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveSheet({ type: 'photo-drop' })}
              className="flex-1 py-2 rounded-xl bg-swiggy-orange hover:bg-[#e67012] font-display font-extrabold text-[11.5px] flex items-center justify-center gap-1"
            >
              <Camera className="w-3.5 h-3.5" />
              {photoDropProof ? 'View Stamped Proof' : 'Configure & Simulate Drop'}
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

      {/* Mess-Skip Credit Loop + Focus-Pod (2-col on desktop) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 items-stretch">
        <MessSkipCard />
        <FocusPodBanner />
      </div>

      {/* 9:30 PM Flash-Stash Grid/Carousel */}
      <FlashStashCarousel />

      {/* Mess-Gap Copilot (Food + Instamart + Scenes) */}
      <MessGapCopilot />

      {/* Campus-Verified Kitchens Multi-Column Grid */}
      <section className="space-y-2.5">
        <h3 className="font-display font-extrabold text-[16px] text-swiggy-charcoal">
          Campus-Verified Kitchens
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-3">
          {RESTAURANTS.map((rest) => (
            <div
              key={rest.id}
              className="rounded-2xl border border-swiggy-charcoal/8 bg-swiggy-white shadow-swiggy-card hover:shadow-swiggy-float hover:-translate-y-0.5 transition-all overflow-hidden"
            >
              <div className={`h-24 bg-gradient-to-br ${rest.accentGradient} p-2.5 flex flex-col justify-between`}>
                <span className="self-start px-2 py-0.5 rounded bg-black/30 backdrop-blur-sm text-white text-[9px] font-bold uppercase tracking-wide">
                  {rest.featuredTag}
                </span>
                <div className="flex items-end justify-between">
                  <span className="font-display font-extrabold text-[10px] text-white leading-tight drop-shadow-sm">
                    {rest.offerText}
                  </span>
                  <span className="text-3xl">{rest.badgeEmoji}</span>
                </div>
              </div>
              <div className="p-2.5">
                <div className="font-display font-bold text-[12.5px] text-swiggy-charcoal truncate">{rest.name}</div>
                <div className="flex items-center gap-1 text-[10.5px] text-swiggy-charcoal font-bold mt-0.5 tabular-nums">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-swiggy-green text-white">
                    <Star className="w-2.5 h-2.5 fill-white" />
                  </span>
                  <span>{rest.rating}</span>
                  <span className="text-swiggy-slate font-semibold">• {rest.etaMins}–{rest.etaMins + 5} mins</span>
                </div>
                <div className="text-[10.5px] text-swiggy-slate truncate mt-0.5">{rest.cuisine}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dorm-Ready Menu Multi-Column Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display font-extrabold text-[16px] text-swiggy-charcoal flex items-center gap-1.5">
            Dorm-Ready Menu
            <Flame className="w-4 h-4 text-swiggy-orange" />
          </h3>
          <span className="text-[11px] text-swiggy-slate font-medium">{filteredMenu.length} picks</span>
        </div>

        <DormReadyChips />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredMenu.map((item) => (
            <div
              key={item.id}
              className="p-3.5 rounded-2xl bg-swiggy-white border border-swiggy-charcoal/8 shadow-swiggy-card hover:shadow-swiggy-float transition-shadow flex items-start justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <FssaiBadge isVeg={item.isVeg} />
                  {item.requiresGravyGuard && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-swiggy-orange/10 text-swiggy-orange text-[9px] font-bold">
                      <ShieldAlert className="w-2.5 h-2.5" /> Gravy Guard
                    </span>
                  )}
                  {item.dormReadyTags.includes('zero-utensil') && (
                    <span className="px-1.5 py-0.5 rounded bg-swiggy-green/10 text-swiggy-green text-[9px] font-bold">
                      Zero-Utensil
                    </span>
                  )}
                </div>

                <h4 className="font-display font-bold text-[13px] text-swiggy-charcoal leading-snug">
                  {item.name}
                </h4>

                <div className="flex items-center gap-1.5 text-[11px] tabular-nums flex-wrap">
                  <span className="font-display font-extrabold text-swiggy-charcoal">₹{item.price}</span>
                  {item.originalPrice && (
                    <span className="text-swiggy-slate line-through text-[10px]">₹{item.originalPrice}</span>
                  )}
                  <span className="text-swiggy-slate">·</span>
                  <span className="inline-flex items-center gap-0.5 text-swiggy-green font-bold text-[10.5px]">
                    <Star className="w-2.5 h-2.5 fill-swiggy-green" /> {item.rating}
                  </span>
                  <span className="text-swiggy-charcoal/80 text-[10px] font-semibold">
                    • {item.prepMins + 8}–{item.prepMins + 13} mins
                  </span>
                </div>

                <p className="text-[10.5px] text-swiggy-slate leading-snug line-clamp-2">
                  {item.description}
                </p>
              </div>

              <div className="flex flex-col items-center shrink-0 w-[96px]">
                <div
                  className={`w-[96px] h-[84px] rounded-2xl bg-gradient-to-br ${item.bgClass} flex items-center justify-center border border-swiggy-charcoal/6 shadow-sm`}
                >
                  <span className="text-4xl drop-shadow-sm">{item.emoji}</span>
                </div>
                <SwiggyAddButton item={item} source="food" className="-mt-3.5" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
