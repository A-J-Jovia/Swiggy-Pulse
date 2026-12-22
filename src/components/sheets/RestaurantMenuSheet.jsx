import React, { useState, useMemo, useEffect } from 'react';
import {
  Star,
  Clock,
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  Plus,
  MessageSquarePlus,
  Sparkles,
  Check
} from 'lucide-react';
import BottomSheet from '../layout/BottomSheet';
import FoodImage from '../common/FoodImage';
import SwiggyAddButton, { FssaiBadge } from '../common/SwiggyAddButton';
import { usePulse } from '../../context/PulseContext';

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

function DishMenuRow({ item }) {
  const [expanded, setExpanded] = useState(false);
  const desc = item.description || '';
  const isLong = desc.length > 72;

  return (
    <div className="py-3 border-b border-swiggy-surface last:border-b-0 flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center gap-1.5">
          <FssaiBadge isVeg={item.isVeg} />
          {item.isBestseller && (
            <span className="text-[10px] font-bold text-[#E85D04] tracking-tight">Bestseller</span>
          )}
        </div>

        <h4 className="font-display font-bold text-[13.5px] text-swiggy-charcoal leading-snug">
          {item.name}
        </h4>

        <div className="flex items-center gap-2 text-[11.5px] tabular-nums flex-wrap">
          <span className="font-display font-extrabold text-swiggy-charcoal">₹{item.price}</span>
          {item.originalPrice && (
            <span className="text-swiggy-slate line-through text-[10.5px]">₹{item.originalPrice}</span>
          )}
          <span className="inline-flex items-center gap-0.5 text-swiggy-green font-bold text-[10.5px]">
            <Star className="w-2.5 h-2.5 fill-swiggy-green" /> {item.rating || 4.5}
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
          <p className="text-[11px] text-swiggy-slate leading-snug">
            {expanded || !isLong ? desc : `${desc.slice(0, 70)}... `}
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

export default function RestaurantMenuSheet({ restaurant, onClose }) {
  const {
    catalog,
    campusReviews,
    restaurantStats,
    submitDishRating,
    addToCart,
    mcpAuth
  } = usePulse();

  const [vegOnly, setVegOnly] = useState(false);
  const [dormOnly, setDormOnly] = useState(false);
  const [ratingFormOpen, setRatingFormOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [liveItems, setLiveItems] = useState([]);

  // Attempt live Swiggy MCP get_restaurant_menu merge when authenticated
  useEffect(() => {
    if (!restaurant?.id || !mcpAuth?.authenticated) {
      setLiveItems([]);
      return;
    }
    let active = true;
    fetch(`/api/mcp/menu?restaurantId=${encodeURIComponent(restaurant.id)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json?.ok) return;
        const raw = json?.data?.items || json?.data?.categories?.flatMap((c) => c.items || []) || [];
        const normalized = raw.slice(0, 6).map((it, i) => ({
          id: String(it.menu_item_id || it.id || `live-menu-${i}`),
          menu_item_id: it.menu_item_id,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          name: it.name || 'Dish',
          description: it.description || 'Fetched live from Swiggy Food MCP.',
          price: Number(it.price || 99),
          isVeg: Boolean(it.isVeg ?? true),
          rating: Number(it.rating || 4.4),
          dormReadyTags: ['single-sitting', 'zero-utensil'],
          requiresGravyGuard: false,
          isLiveMcp: true
        }));
        setLiveItems(normalized);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [restaurant?.id, restaurant?.name, mcpAuth?.authenticated]);

  const baseDishes = useMemo(() => {
    const local = catalog.menuItems.filter((m) => m.restaurantId === restaurant?.id);
    const seen = new Set(local.map((d) => d.id));
    return [...local, ...liveItems.filter((l) => !seen.has(l.id))];
  }, [catalog.menuItems, restaurant?.id, liveItems]);

  const [selectedDishId, setSelectedDishId] = useState(() => baseDishes[0]?.id || '');
  const [stars, setStars] = useState(0);
  const [verdict, setVerdict] = useState('loved'); // 'loved' | 'meh'
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (baseDishes.length && !baseDishes.some((d) => d.id === selectedDishId)) {
      setSelectedDishId(baseDishes[0].id);
    }
  }, [baseDishes, selectedDishId]);

  if (!restaurant) return null;

  const filteredDishes = baseDishes.filter((d) => {
    if (vegOnly && !d.isVeg) return false;
    if (dormOnly && !d.dormReadyTags?.includes('zero-utensil')) return false;
    return true;
  });

  const mostBought = filteredDishes.filter(
    (d) => d.isBestseller || d.id === restaurant.specialityDishId
  );
  const mostBoughtIds = new Set(mostBought.map((d) => d.id));
  const fullMenuRest = filteredDishes.filter((d) => !mostBoughtIds.has(d.id));

  const reviews = campusReviews[restaurant.id] || [];
  const liveReorderPct = restaurantStats[restaurant.id]?.reorderPct ?? restaurant.reorderPct ?? 92;
  const liveSpeciality = restaurantStats[restaurant.id]?.specialityName ?? restaurant.specialityName;
  const selectedDish = baseDishes.find((d) => d.id === selectedDishId) || baseDishes[0];

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!selectedDish || stars === 0) return;
    submitDishRating({
      restaurantId: restaurant.id,
      dish: selectedDish,
      rating: stars,
      verdict,
      comment
    });
    setComment('');
    setStars(0);
    setRatingFormOpen(false);
    setDropdownOpen(false);
  };

  return (
    <BottomSheet
      title={restaurant.name}
      subtitle={`${restaurant.cuisine} · ${restaurant.etaMins}–${restaurant.etaMins + 5} mins`}
      onClose={onClose}
      maxHeight="max-h-[92vh]"
    >
      <div className="space-y-4 pb-2">
        {/* Restaurant Hero Strip */}
        <div className="relative rounded-2xl overflow-hidden h-[126px]">
          <FoodImage
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="w-full h-full"
          />
          <div
            className="absolute inset-0 flex flex-col justify-end p-3.5 text-white"
            style={{
              background:
                'linear-gradient(to top, rgba(27,30,36,0.92) 0%, rgba(27,30,36,0.4) 60%, transparent 100%)'
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-display font-extrabold text-[16px] leading-tight">
                  {restaurant.offerText}
                </div>
                <div className="text-[11px] text-white/85 mt-0.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-swiggy-green">
                    <Star className="w-2.5 h-2.5 fill-white text-white" />
                  </span>
                  <span className="font-bold">{restaurant.rating}</span>
                  <span>({restaurant.ratingsCount})</span>
                  <span>·</span>
                  <Clock className="w-3 h-3" />
                  <span>{restaurant.etaMins}–{restaurant.etaMins + 5} mins</span>
                </div>
              </div>
              <span className="px-2 py-1 rounded-lg bg-white/15 backdrop-blur-sm text-[10px] font-bold">
                {liveReorderPct}% reorder
              </span>
            </div>
          </div>
        </div>

        {/* Campus Speciality Highlight */}
        <div className="rounded-xl bg-[#FFF6EE] border border-swiggy-orange/25 px-3 py-2 flex items-center gap-2 text-[11px]">
          <Sparkles className="w-3.5 h-3.5 text-swiggy-orange shrink-0" />
          <span className="text-swiggy-charcoal leading-snug">
            <strong>Campus Speciality:</strong> {liveSpeciality} ·{' '}
            <span className="text-swiggy-green font-bold tabular-nums">{liveReorderPct}% reorder</span>
          </span>
        </div>

        {/* What's Good Here · Verified Campus Reviews */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-extrabold text-[13.5px] text-swiggy-charcoal flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-swiggy-green" />
              What&apos;s Good Here · Verified Campus Reviews
            </h3>
            <button
              type="button"
              onClick={() => setRatingFormOpen(!ratingFormOpen)}
              className="px-2.5 py-1 rounded-lg bg-swiggy-orange/10 hover:bg-swiggy-orange text-swiggy-orange hover:text-white text-[10.5px] font-bold flex items-center gap-1 transition-colors shrink-0"
            >
              <MessageSquarePlus className="w-3 h-3" />
              + Rate a Dish
            </button>
          </div>

          {/* Interactive Custom Swiggy Rating Panel (NO native <select>) */}
          {ratingFormOpen && (
            <form
              onSubmit={handleSubmitReview}
              className="rounded-2xl border border-swiggy-orange/35 bg-[#FFFAF6] p-3 space-y-3"
            >
              <div className="text-[11px] font-display font-bold text-swiggy-charcoal">
                Rate a dish &amp; update Campus Taste Memory
              </div>

              {/* Custom Swiggy Dish Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-swiggy-charcoal/15 flex items-center justify-between gap-2 text-left hover:border-swiggy-orange transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {selectedDish && <FssaiBadge isVeg={selectedDish.isVeg} />}
                    <span className="text-[12px] font-semibold text-swiggy-charcoal truncate">
                      {selectedDish?.name || 'Choose a dish'}
                    </span>
                    {selectedDish && (
                      <span className="text-[11px] font-bold text-swiggy-slate tabular-nums shrink-0">
                        ₹{selectedDish.price}
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-swiggy-slate shrink-0 transition-transform ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute left-0 right-0 mt-1 rounded-xl bg-white border border-swiggy-charcoal/15 shadow-swiggy-float z-30 max-h-[190px] overflow-y-auto inspector-scroll p-1">
                    {baseDishes.map((d) => {
                      const active = d.id === selectedDishId;
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setSelectedDishId(d.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-left transition-colors ${
                            active
                              ? 'bg-[#FFF3EC] text-swiggy-charcoal font-bold'
                              : 'hover:bg-swiggy-surface text-swiggy-charcoal'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <FssaiBadge isVeg={d.isVeg} />
                            <span className="text-[11.5px] truncate">{d.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] font-semibold text-swiggy-slate tabular-nums">
                              ₹{d.price}
                            </span>
                            {active && <Check className="w-3.5 h-3.5 text-swiggy-orange" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Real Interactive 1–5 Star Selector + Independent Loved / Meh Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setStars(n)}
                      className="p-0.5 transition-transform hover:scale-110"
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          n <= stars
                            ? 'text-swiggy-orange fill-swiggy-orange'
                            : 'text-swiggy-charcoal/25'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-[10.5px] font-mono text-swiggy-slate tabular-nums">
                    {stars > 0 ? `${stars}.0` : 'Tap ★'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setVerdict('loved')}
                    className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                      verdict === 'loved'
                        ? 'bg-swiggy-green text-white border-swiggy-green'
                        : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/15'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" /> Loved it
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerdict('meh')}
                    className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-bold flex items-center gap-1 transition-colors ${
                      verdict === 'meh'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/15'
                    }`}
                  >
                    <ThumbsDown className="w-3 h-3" /> Meh
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Optional 1-line verdict (e.g. crisp, no spill in pod)"
                className="w-full px-3 py-2 rounded-xl bg-white border border-swiggy-charcoal/15 text-[11.5px] text-swiggy-charcoal placeholder:text-swiggy-slate focus:outline-none focus:border-swiggy-orange"
              />

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={stars === 0}
                  className="flex-1 py-2 rounded-xl bg-swiggy-orange hover:bg-[#e57012] disabled:opacity-45 text-white font-display font-extrabold text-[11.5px] transition-colors"
                >
                  Submit Rating &amp; Update Taste Memory
                </button>
                <button
                  type="button"
                  onClick={() => setRatingFormOpen(false)}
                  className="px-3 py-2 rounded-xl bg-swiggy-surface text-swiggy-charcoal text-[11px] font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Review Cards */}
          <div className="space-y-2">
            {reviews.slice(0, 4).map((rev) => {
              const linkedDish = baseDishes.find((d) => d.id === rev.dishId);
              return (
                <div
                  key={rev.id}
                  className="rounded-xl border border-swiggy-charcoal/8 bg-swiggy-surface/50 p-2.5 flex items-start justify-between gap-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap text-[10.5px]">
                      <span className="font-bold text-swiggy-charcoal">{rev.reviewer}</span>
                      <span className="text-swiggy-slate">·</span>
                      <span className="inline-flex items-center gap-0.5 text-swiggy-green font-bold tabular-nums">
                        <Star className="w-2.5 h-2.5 fill-swiggy-green" /> {Number(rev.rating).toFixed(1)}
                      </span>
                      <span className="text-swiggy-slate">·</span>
                      <span className="font-semibold text-swiggy-charcoal truncate">{rev.dishName}</span>
                    </div>
                    <p className="text-[10.5px] text-swiggy-slate mt-0.5 leading-snug">{rev.comment}</p>
                  </div>
                  {linkedDish && (
                    <button
                      type="button"
                      onClick={() => addToCart(linkedDish, { source: 'food' })}
                      className="px-2 py-1 rounded-lg bg-white border border-swiggy-green/50 text-swiggy-green hover:bg-swiggy-green hover:text-white text-[9.5px] font-extrabold flex items-center gap-0.5 shrink-0 transition-colors"
                    >
                      <Plus className="w-2.5 h-2.5" /> ADD
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Veg / Dorm-Ready Filters */}
        <div className="flex items-center gap-2 pt-1 border-t border-swiggy-surface">
          <button
            type="button"
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
              vegOnly
                ? 'bg-[#0F8A65] text-white border-[#0F8A65]'
                : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/15'
            }`}
          >
            Veg Only
          </button>
          <button
            type="button"
            onClick={() => setDormOnly(!dormOnly)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
              dormOnly
                ? 'bg-swiggy-charcoal text-white border-swiggy-charcoal'
                : 'bg-white text-swiggy-charcoal border-swiggy-charcoal/15'
            }`}
          >
            No-Plate / Dorm-Ready
          </button>
        </div>

        {/* Most Bought Here */}
        {mostBought.length > 0 && (
          <section>
            <h3 className="font-display font-extrabold text-[14px] text-swiggy-charcoal pb-1 border-b border-swiggy-surface">
              Most Bought Here ({mostBought.length})
            </h3>
            {mostBought.map((item) => (
              <DishMenuRow key={item.id} item={item} />
            ))}
          </section>
        )}

        {/* Full Menu (zero duplicates from Most Bought Here) */}
        {fullMenuRest.length > 0 && (
          <section>
            <h3 className="font-display font-extrabold text-[14px] text-swiggy-charcoal pb-1 border-b border-swiggy-surface">
              Full Menu ({fullMenuRest.length})
            </h3>
            {fullMenuRest.map((item) => (
              <DishMenuRow key={item.id} item={item} />
            ))}
          </section>
        )}

        {filteredDishes.length === 0 && (
          <p className="text-[12px] text-swiggy-slate text-center py-4">
            No dishes match these filters.
          </p>
        )}
      </div>
    </BottomSheet>
  );
}
