import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  DEMO_CLOCK_PRESETS,
  PILOT_THRESHOLDS,
  CAMPUS_INFO
} from '../data/campusConfig';
import {
  FLASH_STASH_BAGS,
  MENU_ITEMS,
  INSTAMART_PRODUCTS,
  INITIAL_CAMPUS_REVIEWS,
  RESTAURANTS
} from '../data/menuCatalog';
import { INITIAL_PODS } from '../data/activePods';
import { DEFAULT_USER_PROFILE } from '../data/userProfile';
import { TRANSIT_STOPS } from '../data/transitStops';
import { mcpEngine, checkMcpHealth, logoutSwiggyMcp } from '../services/mcpEngine';
import {
  resolveActiveGate,
  calculateCartPricing,
  rankTasteMemorySwitch
} from '../services/pulseContextEngine';
import {
  loadPersistedState,
  persistState,
  broadcastEvent,
  subscribeToSync,
  clearPersistedState
} from '../services/syncService';

const PulseContext = createContext(null);

export function PulseProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [activeTab, setActiveTab] = useState('home'); // home | instamart | dineout | pods
  const [contextMode, setContextMode] = useState(persisted?.contextMode || 'hostel'); // hostel | transit | lab
  const [clockPresetId, setClockPresetId] = useState(persisted?.clockPresetId || 'exam');
  const [activeSheet, setActiveSheet] = useState(null); // null | { type, payload }
  const [inspectorOpen, setInspectorOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  const [user, setUser] = useState(() => ({
    ...DEFAULT_USER_PROFILE,
    ...(persisted?.user || {})
  }));

  const [pods, setPods] = useState(() => persisted?.pods || INITIAL_PODS);
  const [selectedPodId, setSelectedPodId] = useState(persisted?.selectedPodId || 'pod-block-a');
  const [flashStashBags, setFlashStashBags] = useState(() => persisted?.flashStashBags || FLASH_STASH_BAGS);
  const [cart, setCart] = useState(() => persisted?.cart || []);
  const [orders, setOrders] = useState(() => persisted?.orders || []);
  const [tableBookings, setTableBookings] = useState(() => persisted?.tableBookings || []);
  const [rsvpEventIds, setRsvpEventIds] = useState(() => persisted?.rsvpEventIds || []);
  const [campusReviews, setCampusReviews] = useState(() => persisted?.campusReviews || INITIAL_CAMPUS_REVIEWS);
  const [restaurantStats, setRestaurantStats] = useState(() => persisted?.restaurantStats || {});
  const [paymentRail, setPaymentRail] = useState(persisted?.paymentRail || 'wallet-lock'); // wallet-lock | card-hold | upi-pod-lock
  const [simulateNoRealSwitch, setSimulateNoRealSwitch] = useState(false);
  const [simulatePriceChange, setSimulatePriceChange] = useState(false);
  const [selectedStopId, setSelectedStopId] = useState(TRANSIT_STOPS[0].id);
  const [transitArmed, setTransitArmed] = useState(false);

  const [dormFilter, setDormFilter] = useState('all'); // all | zero-utensil | single-sitting | low-gi | veg
  const [copilotResult, setCopilotResult] = useState(null);
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [osrmStatus, setOsrmStatus] = useState('live-ready'); // live-ready | osrm-live | deterministic-fallback
  const [toast, setToast] = useState(null);
  const [photoDropProof, setPhotoDropProof] = useState(null);
  const [offlineQueued, setOfflineQueued] = useState(false);

  const [activeSceneId, setActiveSceneId] = useState(null);
  const [mcpAuth, setMcpAuth] = useState({
    bridgeOnline: false,
    authenticated: false,
    mode: 'FALLBACK_MOCK',
    endpoint: 'https://mcp.swiggy.com/food',
    expiresAt: null
  });
  const [liveRestaurants, setLiveRestaurants] = useState(null);
  const [liveMenuItems, setLiveMenuItems] = useState(null);

  const [mcpLogs, setMcpLogs] = useState(() => [
    mcpEngine.gateGeofenceResolve({ time24: '21:35', hour: 21 })
  ]);

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, tone = 'dark') => {
    setToast({ message, tone, id: Date.now() });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  const appendLogs = useCallback((...entries) => {
    const valid = entries.filter(Boolean);
    if (!valid.length) return;
    setMcpLogs((prev) => [...valid.reverse(), ...prev].slice(0, 60));
  }, []);

  // Refresh Express MCP bridge health & OAuth status, then run live/fallback catalog + orders sync
  const hydrateMcpCatalog = useCallback(async () => {
    const health = await checkMcpHealth();
    setMcpAuth(health);

    const [restRes, menuRes] = await Promise.all([
      mcpEngine.searchRestaurants({ query: '', pincode: CAMPUS_INFO.pincode }),
      mcpEngine.searchMenu({ query: '', includeFlashStash: true })
    ]);

    appendLogs(restRes?.logEntry, menuRes?.logEntry);

    if (restRes?.source === 'LIVE' && Array.isArray(restRes.restaurants) && restRes.restaurants.length > 0) {
      setLiveRestaurants(restRes.restaurants);
    } else {
      setLiveRestaurants(null);
    }
    if (menuRes?.source === 'LIVE' && Array.isArray(menuRes.items) && menuRes.items.length > 0) {
      setLiveMenuItems(menuRes.items);
    } else {
      setLiveMenuItems(null);
    }

    if (health.authenticated) {
      const ordersRes = await mcpEngine.syncFoodOrders({ orderCount: 10 });
      appendLogs(ordersRes?.logEntry);
      if (ordersRes?.source === 'LIVE' && Array.isArray(ordersRes.tasteDishes) && ordersRes.tasteDishes.length > 0) {
        setUser((prev) => ({ ...prev, tasteMemoryDishes: ordersRes.tasteDishes }));
      }
    }
  }, [appendLogs]);

  const connectSwiggyOAuth = useCallback(() => {
    const popup = window.open(
      '/api/auth/login',
      'swiggy_mcp_oauth',
      'width=480,height=680,menubar=no,toolbar=no,status=no'
    );
    if (!popup) {
      window.location.href = '/api/auth/login';
    }
  }, []);

  const disconnectSwiggyMcp = useCallback(async () => {
    await logoutSwiggyMcp();
    setMcpAuth((prev) => ({ ...prev, authenticated: false, mode: 'FALLBACK_MOCK', expiresAt: null }));
    setLiveRestaurants(null);
    setLiveMenuItems(null);
    showToast('Disconnected Swiggy Food MCP — using local VIT Chennai fallback', 'dark');
  }, [showToast]);

  // Initial MCP health + catalog hydration + OAuth popup/redirect completion listener
  useEffect(() => {
    hydrateMcpCatalog();

    const params = new URLSearchParams(window.location.search);
    if (params.get('swiggy_auth') === 'success') {
      showToast('Connected to live Swiggy Food MCP!', 'green');
      window.history.replaceState({}, '', window.location.pathname);
    }

    const onMessage = (e) => {
      if (e?.data?.type === 'SWIGGY_MCP_AUTH_SUCCESS') {
        showToast('Swiggy OAuth complete — syncing live restaurants & orders!', 'green');
        hydrateMcpCatalog();
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clockPreset = useMemo(
    () => DEMO_CLOCK_PRESETS.find((p) => p.id === clockPresetId) || DEMO_CLOCK_PRESETS[2],
    [clockPresetId]
  );

  const activeGate = useMemo(() => resolveActiveGate(clockPreset.hour), [clockPreset.hour]);
  const isFlashStashWindow = clockPreset.hour >= 21 || clockPreset.hour < 1;

  const selectedPod = useMemo(
    () => pods.find((p) => p.id === selectedPodId) || null,
    [pods, selectedPodId]
  );

  const pricing = useMemo(
    () =>
      calculateCartPricing({
        items: cart,
        selectedPod,
        messVoucherAmount: user.messVoucherAmount,
        myFeeLimit: user.myFeeLimit,
        walletBalance: user.swiggyMoneyBalance
      }),
    [cart, selectedPod, user.messVoucherAmount, user.myFeeLimit, user.swiggyMoneyBalance]
  );

  // Persist key shared demo slices
  useEffect(() => {
    persistState({
      contextMode,
      clockPresetId,
      user,
      pods,
      selectedPodId,
      flashStashBags,
      cart,
      orders,
      tableBookings,
      rsvpEventIds,
      campusReviews,
      restaurantStats,
      paymentRail
    });
  }, [contextMode, clockPresetId, user, pods, selectedPodId, flashStashBags, cart, orders, tableBookings, rsvpEventIds, campusReviews, restaurantStats, paymentRail]);

  // Cross-tab BroadcastChannel + localStorage live sync (Focus-Pods & Flash-Stash stock)
  useEffect(() => {
    return subscribeToSync((msg) => {
      if (msg.type === 'POD_UPDATED' && msg.payload?.pods) {
        setPods(msg.payload.pods);
        showToast('Live sync: Focus-Pod counter updated from another tab!', 'green');
      } else if (msg.type === 'STASH_STOCK_UPDATED' && msg.payload?.flashStashBags) {
        setFlashStashBags(msg.payload.flashStashBags);
        showToast('Live sync: Flash-Stash stock updated!', 'orange');
      } else if (msg.type === 'STORAGE_HYDRATE' && msg.payload) {
        if (msg.payload.pods) setPods(msg.payload.pods);
        if (msg.payload.flashStashBags) setFlashStashBags(msg.payload.flashStashBags);
      }
    });
  }, [showToast]);

  // Live ticking countdown for open Focus-Pods
  useEffect(() => {
    const id = setInterval(() => {
      setPods((prev) =>
        prev.map((p) => ({
          ...p,
          timeLeftSeconds: p.timeLeftSeconds > 0 ? p.timeLeftSeconds - 1 : 0
        }))
      );
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Clock change handler
  const setDemoClock = useCallback(
    (presetId) => {
      const preset = DEMO_CLOCK_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      setClockPresetId(presetId);
      if (preset.recommendedMode) {
        setContextMode(preset.recommendedMode);
      }
      const gateLog = mcpEngine.gateGeofenceResolve({ time24: preset.time24, hour: preset.hour });
      appendLogs(gateLog);
      showToast(`Demo clock set to ${preset.label} · Gate: ${resolveActiveGate(preset.hour).shortName}`, 'orange');
    },
    [appendLogs, showToast]
  );

  // Mess-Skip ₹30 voucher toggle
  const activateMessSkip = useCallback(
    (viaQr = true) => {
      setUser((prev) => ({
        ...prev,
        messDinnerSkipped: true,
        messVoucherAmount: PILOT_THRESHOLDS.messSkipRebate,
        messSkipClaimedAt: clockPreset.time24
      }));
      appendLogs(
        mcpEngine.messSkipRebate({
          messName: CAMPUS_INFO.messName,
          amount: PILOT_THRESHOLDS.messSkipRebate,
          hoursAhead: 4.5,
          active: true
        })
      );
      showToast(`₹${PILOT_THRESHOLDS.messSkipRebate} Mess-Skip wallet credit unlocked!`, 'green');
      if (viaQr) setActiveSheet(null);
    },
    [appendLogs, clockPreset.time24, showToast]
  );

  const toggleMessSkip = useCallback(() => {
    if (user.messDinnerSkipped) {
      setUser((prev) => ({
        ...prev,
        messDinnerSkipped: false,
        messVoucherAmount: 0,
        messSkipClaimedAt: null
      }));
      appendLogs(mcpEngine.messSkipRebate({ messName: CAMPUS_INFO.messName, active: false }));
      showToast('Mess-Skip voucher removed', 'dark');
    } else {
      activateMessSkip(false);
    }
  }, [activateMessSkip, appendLogs, showToast, user.messDinnerSkipped]);

  // Add/update cart item with automatic Gravy Guard interception
  const commitAddToCart = useCallback(
    (item, options = {}) => {
      const { source = 'food', skipStashDecrement = false } = options;

      let nextCountSnapshot = 0;
      let nextSubtotalSnapshot = 0;
      setCart((prev) => {
        const existing = prev.find((i) => i.id === item.id);
        const nextCart = existing
          ? prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
          : [...prev, { ...item, qty: 1, source }];

        nextSubtotalSnapshot = nextCart.reduce((s, e) => s + e.price * e.qty, 0);
        nextCountSnapshot = nextCart.reduce((s, e) => s + e.qty, 0);
        return nextCart;
      });

      if (source === 'instamart') {
        appendLogs(mcpEngine.updateInstamartCart({ product: item, qty: 1, podId: selectedPodId }));
      } else {
        mcpEngine
          .updateFoodCart({
            action: 'add',
            item,
            cartCount: nextCountSnapshot || 1,
            cartSubtotal: nextSubtotalSnapshot || item.price,
            podId: selectedPodId
          })
          .then((res) => appendLogs(res?.logEntry));
      }

      if (item.isFlashStash && !skipStashDecrement) {
        setFlashStashBags((prev) => {
          const updated = prev.map((b) =>
            b.id === item.id ? { ...b, stock: Math.max(0, b.stock - 1) } : b
          );
          broadcastEvent('STASH_STOCK_UPDATED', { flashStashBags: updated });
          return updated;
        });
      }
    },
    [appendLogs, selectedPodId]
  );

  const addToCart = useCallback(
    (item, options = {}) => {
      const hasGravyKit = cart.some((c) => c.isGravyKit);
      if (item.requiresGravyGuard && !hasGravyKit && !options.bypassGravyGuard) {
        setActiveSheet({ type: 'gravy-guard', payload: { item } });
        return;
      }
      commitAddToCart(item, options);
      showToast(`Added ${item.name} to cart`, 'green');
    },
    [cart, commitAddToCart, showToast]
  );

  const addGravyKitAndItem = useCallback(
    (item, includeKit) => {
      commitAddToCart(item, { source: 'food' });
      if (includeKit) {
        const kit = {
          id: 'addon-gravy-guard-kit',
          name: 'Gravy Guard Bowl & Spoon Kit',
          restaurantName: 'Swiggy Pulse Dorm Pack',
          price: PILOT_THRESHOLDS.gravyGuardKitPrice,
          isVeg: true,
          isGravyKit: true,
          dormReadyTags: ['single-sitting'],
          imageUrl:
            'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=400&q=80'
        };
        commitAddToCart(kit, { source: 'food' });
        showToast(`Added ${item.name} + Gravy Guard Kit`, 'green');
      } else {
        showToast(`Added ${item.name}`, 'dark');
      }
      setActiveSheet(null);
    },
    [commitAddToCart, showToast]
  );

  const decrementCartItem = useCallback(
    (itemId) => {
      const target = cart.find((i) => i.id === itemId);
      setCart((prev) => {
        const next = prev
          .map((i) => (i.id === itemId ? { ...i, qty: i.qty - 1 } : i))
          .filter((i) => i.qty > 0);
        if (target) {
          mcpEngine
            .updateFoodCart({
              action: 'remove',
              item: target,
              cartCount: next.reduce((s, e) => s + e.qty, 0),
              cartSubtotal: next.reduce((s, e) => s + e.price * e.qty, 0),
              podId: selectedPodId
            })
            .then((res) => appendLogs(res?.logEntry));
        }
        return next;
      });
    },
    [appendLogs, cart, selectedPodId]
  );

  const clearCart = useCallback(() => setCart([]), []);

  // Join / leave a Focus-Pod (broadcasts across browser tabs!)
  const joinPod = useCallback(
    (podId) => {
      const pod = pods.find((p) => p.id === podId);
      if (!pod) return;
      const detourLog = mcpEngine.podDetourCheck({ pod });
      appendLogs(detourLog);

      if (pod.extraDetourKm > pod.detourCapKm) {
        showToast(`Detour +${pod.extraDetourKm} km exceeds 1.0 km cap — forming separate group`, 'orange');
        return;
      }

      setSelectedPodId(podId);
      setPods((prev) => {
        const updated = prev.map((p) => {
          if (p.id !== podId) return p;
          const alreadyJoined = p.participants.some((u) => u.id === user.id);
          if (alreadyJoined || p.joinedCount >= p.maxCapacity) return p;
          const nextCount = p.joinedCount + 1;
          return {
            ...p,
            joinedCount: nextCount,
            status: nextCount >= p.targetCount ? 'unlocked' : p.status,
            isLocked: nextCount >= p.targetCount,
            participants: [
              ...p.participants,
              {
                id: user.id,
                name: `${user.name.split(' ')[0]} (You)`,
                item: cart[0]?.name || 'Study Fuel Combo',
                amount: Math.max(cart.reduce((s, i) => s + i.price * i.qty, 0), 79),
                confirmed: true
              }
            ]
          };
        });
        broadcastEvent('POD_UPDATED', { pods: updated });
        return updated;
      });

      showToast(`Joined ${pod.blockName} · synced live across tabs!`, 'green');
    },
    [appendLogs, cart, pods, showToast, user.id, user.name]
  );

  // One-click simulate another student joining (handy for solo video recording!)
  const simulatePeerJoinPod = useCallback(
    (podId = 'pod-block-a') => {
      const peerNames = ['Sneha (A-407)', 'Raghav (A-218)', 'Priya (A-301)', 'Tanmay (A-114)'];
      let joinedInfo = null;
      setPods((prev) => {
        const updated = prev.map((p) => {
          if (p.id !== podId || p.joinedCount >= p.maxCapacity) return p;
          const nextCount = p.joinedCount + 1;
          joinedInfo = { nextCount, targetCount: p.targetCount, blockName: p.blockName };
          const peer = peerNames[p.participants.length % peerNames.length];
          return {
            ...p,
            joinedCount: nextCount,
            status: nextCount >= p.targetCount ? 'unlocked' : p.status,
            isLocked: nextCount >= p.targetCount,
            participants: [
              ...p.participants,
              {
                id: `peer-${Date.now()}`,
                name: peer,
                item: 'Flash-Stash Bakery Box',
                amount: 79,
                confirmed: true
              }
            ]
          };
        });
        broadcastEvent('POD_UPDATED', { pods: updated });
        return updated;
      });
      appendLogs(
        mcpEngine.customLocalEvent({
          tool: 'pod_peer_confirmed',
          note: 'BroadcastChannel sync: neighbor confirmed order inside Focus-Pod',
          request: { pod_id: podId, confirmed: true },
          response: { pod_id: podId, synced_tabs: true, fee_recalculated: true }
        })
      );
      if (!joinedInfo) {
        showToast('Pod is already at full capacity', 'dark');
      } else if (joinedInfo.nextCount < joinedInfo.targetCount) {
        const remaining = joinedInfo.targetCount - joinedInfo.nextCount;
        showToast(
          `Peer joined (${joinedInfo.nextCount}/${joinedInfo.targetCount}) — ${remaining} more for ₹0 fee`,
          'orange'
        );
      } else {
        showToast('₹0 delivery unlocked!', 'green');
      }
    },
    [appendLogs, showToast]
  );

  // Submit 1-tap dish rating (updates Taste Memory, campus reviews & speciality reorder score)
  const submitDishRating = useCallback(
    ({ restaurantId, dish, rating = 5, verdict = 'loved', comment = '', orderId = null }) => {
      if (!dish) return;
      const safeRating = Math.min(5, Math.max(1, Number(rating) || 5));
      const cleanComment = (comment || '').trim();
      const targetRestId = restaurantId || dish.restaurantId || RESTAURANTS[0].id;

      // 1. Update personal Taste Memory
      setUser((prev) => {
        const list = [...(prev.tasteMemoryDishes || [])];
        const idx = list.findIndex((d) => d.itemId === dish.id);
        const deltaCount = verdict === 'loved' ? 1 : 0;
        if (idx >= 0) {
          list[idx] = {
            ...list[idx],
            ordersCount: list[idx].ordersCount + deltaCount,
            lastRating: safeRating,
            lastVerdict: verdict
          };
        } else {
          list.unshift({
            itemId: dish.id,
            name: dish.name,
            ordersCount: verdict === 'loved' ? 1 : 0,
            price: dish.price || 99,
            lastRating: safeRating,
            lastVerdict: verdict
          });
        }
        return {
          ...prev,
          tasteMemoryDishes: list.sort((a, b) => (b.ordersCount || 0) - (a.ordersCount || 0))
        };
      });

      // 2. Append to restaurant's What's Good Here verified campus reviews
      const newReview = {
        id: `rev-${Date.now().toString(36)}`,
        reviewer: `${user.name.split(' ')[0]} · Block A`,
        dishId: dish.id,
        dishName: dish.name,
        rating: safeRating,
        verdict,
        comment:
          cleanComment ||
          (verdict === 'loved'
            ? `Rated ${safeRating}/5 stars — would reorder in next pod.`
            : `Rated ${safeRating}/5 stars — flagged as Meh for Taste Memory.`)
      };
      setCampusReviews((prev) => ({
        ...prev,
        [targetRestId]: [newReview, ...(prev[targetRestId] || [])].slice(0, 8)
      }));

      // 3. Update restaurant Campus Speciality reorder % live
      setRestaurantStats((prev) => {
        const baseRest = RESTAURANTS.find((r) => r.id === targetRestId);
        const curPct = prev[targetRestId]?.reorderPct ?? baseRest?.reorderPct ?? 90;
        const nextPct =
          verdict === 'loved'
            ? Math.min(99, curPct + 1)
            : Math.max(70, curPct - 1);
        return {
          ...prev,
          [targetRestId]: {
            reorderPct: nextPct,
            specialityName:
              verdict === 'loved' && safeRating >= 4
                ? dish.name
                : prev[targetRestId]?.specialityName ?? baseRest?.specialityName
          }
        };
      });

      // 4. Mark order rated if submitted from PodsTrackerView
      if (orderId) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, rated: true, userRating: safeRating, userVerdict: verdict } : o
          )
        );
      }

      // 5. Log [PULSE-LOCAL] taste_memory_updated
      appendLogs(
        mcpEngine.customLocalEvent({
          tool: 'taste_memory_updated',
          note: `Rated "${dish.name}" ${safeRating}★ (${verdict === 'loved' ? 'Loved' : 'Meh'}) — updated Campus Speciality`,
          request: {
            restaurant_id: targetRestId,
            dish_id: dish.id,
            rating: safeRating,
            verdict,
            order_id: orderId
          },
          response: {
            taste_memory_updated: true,
            campus_review_added: true,
            reorder_score_recomputed: true
          }
        })
      );

      showToast(
        verdict === 'loved'
          ? `Saved ${safeRating}★ Loved review for ${dish.name}`
          : `Saved ${safeRating}★ feedback for ${dish.name}`,
        verdict === 'loved' ? 'green' : 'orange'
      );
    },
    [appendLogs, showToast, user.name]
  );

  // Flush QUEUED_OFFLINE orders cleanly when Dead-Zone / Offline mode is turned back OFF
  const setOfflineQueuedWithFlush = useCallback(
    (nextVal) => {
      setOfflineQueued(nextVal);
      if (!nextVal) {
        const queuedOrders = orders.filter((o) => o.status === 'QUEUED_OFFLINE');
        if (queuedOrders.length > 0) {
          setOrders((prev) =>
            prev.map((o) => (o.status === 'QUEUED_OFFLINE' ? { ...o, status: 'PREPARING' } : o))
          );
          appendLogs(
            mcpEngine.customLocalEvent({
              tool: 'offline_queue_synced',
              note: `Synced ${queuedOrders.length} offline queued order(s) to PREPARING`,
              request: { order_ids: queuedOrders.map((o) => o.id) },
              response: { synced_count: queuedOrders.length, new_status: 'PREPARING' }
            })
          );
          showToast(`Signal restored — ${queuedOrders.length} queued order(s) synced!`, 'green');
        } else {
          showToast('Dead-Zone mode OFF · online sync active', 'green');
        }
      } else {
        showToast('Dead-Zone mode ON · orders will queue offline', 'orange');
      }
    },
    [appendLogs, orders, showToast]
  );

  const openRestaurantMenu = useCallback((restaurant) => {
    setActiveSheet({ type: 'restaurant-menu', payload: { restaurant } });
  }, []);

  // Toggle RSVP for Swiggy Scenes events (persisted locally)
  const toggleSceneRsvp = useCallback(
    (ev) => {
      const exists = rsvpEventIds.includes(ev.id);
      const next = exists ? rsvpEventIds.filter((id) => id !== ev.id) : [...rsvpEventIds, ev.id];
      setRsvpEventIds(next);
      appendLogs(
        mcpEngine.customLocalEvent({
          tool: 'scenes_rsvp_updated',
          note: `${exists ? 'Removed RSVP for' : 'Marked Going to'} ${ev.title}`,
          request: { event_id: ev.id, title: ev.title, status: exists ? 'REMOVED' : 'GOING' },
          response: { event_id: ev.id, going: !exists, total_rsvps: next.length }
        })
      );
      showToast(exists ? `RSVP removed for ${ev.title}` : `Going to ${ev.title} ✓`, exists ? 'dark' : 'green');
    },
    [appendLogs, rsvpEventIds, showToast]
  );

  // Deadline Screen trigger
  const openDeadlineScreen = useCallback(() => {
    const blockAPod = pods.find((p) => p.id === 'pod-block-a') || pods[0];
    const match = rankTasteMemorySwitch(
      user.tasteMemoryDishes,
      blockAPod?.activeTripDishes || [],
      MENU_ITEMS,
      flashStashBags
    );
    appendLogs(mcpEngine.tasteMemoryRank({ match }));
    setActiveSheet({ type: 'deadline', payload: { match, pod: blockAPod } });
  }, [appendLogs, flashStashBags, pods, user.tasteMemoryDishes]);

  // Place order (with Wallet-Lock capture)
  const placeOrder = useCallback(
    ({ overrideFee = null, switchedItem = null } = {}) => {
      const finalItems = switchedItem
        ? [{ ...switchedItem, qty: 1, source: 'food' }]
        : cart;

      if (!finalItems.length) return;

      const orderId = `PLS-${Math.floor(100000 + Math.random() * 900000)}`;
      const finalSubtotal = finalItems.reduce((s, i) => s + i.price * i.qty, 0);
      const voucher = Math.min(user.messVoucherAmount, finalSubtotal);
      const deliveryFee = overrideFee != null ? overrideFee : pricing.baseDeliveryFee;
      const platformFee = deliveryFee === 0 ? 0 : overrideFee != null ? 0 : pricing.platformFee;
      const netPayable = Math.max(0, finalSubtotal - voucher + deliveryFee + platformFee);

      const handOffMode =
        contextMode === 'lab' || clockPreset.hour >= 22
          ? 'Lab-Desk Photo Drop'
          : contextMode === 'transit'
            ? 'Transit Intercept'
            : pricing.podUnlocked
              ? 'Pooled Hostel Gate Drop'
              : 'Direct Campus Gate';

      const newOrder = {
        id: orderId,
        createdAt: clockPreset.time24,
        items: finalItems,
        subtotal: finalSubtotal,
        voucherUsed: voucher,
        deliveryFee,
        platformFee,
        netPayable,
        authorizedMax: pricing.maxAuthAmount,
        gate: activeGate,
        handOffMode,
        podId: pricing.podUnlocked ? selectedPodId : null,
        status: offlineQueued ? 'QUEUED_OFFLINE' : 'PREPARING',
        proofUrl: photoDropProof?.dataUrl || null
      };

      const lockLog = mcpEngine.walletLock({
        phase: 'CAPTURE',
        maxAuthAmount: Math.max(pricing.maxAuthAmount, netPayable),
        capturedAmount: netPayable,
        balance: user.swiggyMoneyBalance
      });
      const orderLog = mcpEngine.placeFoodOrder({
        orderId,
        items: finalItems,
        netPayable,
        deliveryFee,
        gateName: activeGate.name,
        handOffMode,
        podId: newOrder.podId
      });

      appendLogs(lockLog, orderLog);

      setOrders((prev) => [newOrder, ...prev]);
      setUser((prev) => ({
        ...prev,
        swiggyMoneyBalance: Math.max(0, prev.swiggyMoneyBalance - netPayable),
        messVoucherAmount: voucher > 0 ? 0 : prev.messVoucherAmount,
        messDinnerSkipped: voucher > 0 ? false : prev.messDinnerSkipped
      }));
      setCart([]);
      setActiveSheet(null);
      setActiveTab('pods');
      showToast(
        offlineQueued
          ? `Zero-signal mode: Order ${orderId} queued offline`
          : `Order ${orderId} placed! Approved ₹${pricing.maxAuthAmount}, paid ₹${netPayable}`,
        'green'
      );
    },
    [
      activeGate,
      appendLogs,
      cart,
      clockPreset.hour,
      clockPreset.time24,
      contextMode,
      offlineQueued,
      photoDropProof,
      pricing.baseDeliveryFee,
      pricing.maxAuthAmount,
      pricing.platformFee,
      pricing.podUnlocked,
      selectedPodId,
      showToast,
      user.messVoucherAmount,
      user.swiggyMoneyBalance
    ]
  );

  // Dineout booking & Scenes discovery
  const bookDineoutTable = useCallback(
    (venue, slot) => {
      const log = mcpEngine.bookTable({ venue, slot, guests: 4 });
      appendLogs(log);
      setTableBookings((prev) => [
        {
          id: log.response.confirmation_code,
          venueName: venue.name,
          slot,
          offer: venue.offer,
          createdAt: clockPreset.time24
        },
        ...prev
      ]);
      showToast(`Table booked at ${venue.name} · ${slot}`, 'green');
    },
    [appendLogs, clockPreset.time24, showToast]
  );

  const runScenesDiscovery = useCallback(() => {
    appendLogs(mcpEngine.discoverEvents({ campusId: CAMPUS_INFO.id, maxPrice: 199 }));
    showToast('Swiggy Scenes synced 3 budget post-exam events', 'orange');
  }, [appendLogs, showToast]);

  // Campus Copilot natural-language chain (Gemini 2.5 Flash + zero-crash fallback)
  const runCopilot = useCallback(
    async (promptText) => {
      setCopilotLoading(true);
      try {
        const { intent, source, logEntry, pickedDish } = await mcpEngine.parseCopilotIntentWithGemini(
          promptText
        );

        const logs = [logEntry];

        if (intent.messSkipped) {
          setUser((prev) => ({
            ...prev,
            messDinnerSkipped: true,
            messVoucherAmount: PILOT_THRESHOLDS.messSkipRebate,
            messSkipClaimedAt: prev.messSkipClaimedAt || clockPreset.time24
          }));
          logs.push(
            mcpEngine.messSkipRebate({
              messName: CAMPUS_INFO.messName,
              amount: PILOT_THRESHOLDS.messSkipRebate,
              hoursAhead: 4.5,
              active: true
            })
          );
        }

        if (intent.mode === 'curfew') {
          setContextMode('lab');
          logs.push(mcpEngine.gateGeofenceResolve({ time24: clockPreset.time24, hour: clockPreset.hour }));
        } else if (intent.mode === 'transit') {
          setContextMode('transit');
        } else {
          setContextMode('hostel');
        }

        const allowedFilter = ['zero-utensil', 'single-sitting', 'low-gi'].includes(intent.dietaryTag)
          ? intent.dietaryTag
          : null;

        const menuRes = await mcpEngine.searchMenu({
          query: '',
          maxPrice: intent.maxBudget,
          tag: allowedFilter,
          includeFlashStash: true
        });
        logs.push(menuRes?.logEntry);

        if (intent.dietaryTag === 'low-gi' || intent.messSkipped) {
          logs.push(mcpEngine.searchProducts({ query: intent.dietaryTag === 'low-gi' ? 'ors' : 'yogurt' }));
        }

        if (pickedDish) {
          logs.push(
            mcpEngine.customLocalEvent({
              tool: 'copilot_dish_ranked',
              note: `Recommended ${pickedDish.name} (₹${pickedDish.price})`,
              request: { recommended_dish_id: pickedDish.id, max_budget: intent.maxBudget },
              response: { dish: pickedDish.name, price_inr: pickedDish.price, source }
            })
          );
        }

        appendLogs(...logs);
        if (allowedFilter) setDormFilter(allowedFilter);

        setCopilotResult({
          prompt: promptText,
          source,
          reasoning: intent.reasoning,
          pickedDish,
          summary: [
            intent.messSkipped ? '₹30 Mess-Skip applied' : null,
            intent.mode === 'curfew' ? 'Lab/Curfew Photo Drop' : intent.mode === 'transit' ? 'Transit Intercept' : 'Hostel Exam Mode',
            intent.maxBudget ? `≤ ₹${intent.maxBudget}` : null,
            allowedFilter ? allowedFilter : null
          ]
            .filter(Boolean)
            .join(' · ')
        });

        showToast(
          source === 'gemini'
            ? 'Gemini 2.5 Flash parsed your context!'
            : 'Campus Copilot orchestrated MCP tools locally!',
          source === 'gemini' ? 'green' : 'orange'
        );
      } finally {
        setCopilotLoading(false);
      }
    },
    [appendLogs, clockPreset.hour, clockPreset.time24, showToast]
  );

  // Instant Flagship 9:35 PM Demo Setup (₹79 Flash-Stash - ₹30 Mess Rebate + ₹0 Pod = ₹49)
  const loadFlagshipDemoCart = useCallback(() => {
    setClockPresetId('exam');
    setContextMode('hostel');
    setSelectedPodId('pod-block-a');
    const flagshipBag = flashStashBags.find((b) => b.isFlagship) || flashStashBags[0];

    setPods((prev) =>
      prev.map((p) =>
        p.id === 'pod-block-a' && p.joinedCount < 3 ? { ...p, joinedCount: 3 } : p
      )
    );
    setUser((prev) => ({
      ...prev,
      messDinnerSkipped: true,
      messVoucherAmount: 30,
      messSkipClaimedAt: '18:10'
    }));
    setCart([{ ...flagshipBag, isFlashStash: true, qty: 1, source: 'food' }]);

    mcpEngine
      .updateFoodCart({
        action: 'add',
        item: flagshipBag,
        cartCount: 1,
        cartSubtotal: flagshipBag.price,
        podId: 'pod-block-a'
      })
      .then((res) => appendLogs(res?.logEntry));

    appendLogs(
      mcpEngine.gateGeofenceResolve({ time24: '21:35', hour: 21 }),
      mcpEngine.messSkipRebate({ messName: CAMPUS_INFO.messName, amount: 30, active: true }),
      mcpEngine.walletLock({ phase: 'AUTHORIZE', maxAuthAmount: 89, balance: user.swiggyMoneyBalance })
    );

    setActiveSheet({ type: 'cart' });
    showToast('Flagship 9:35 PM demo loaded: ₹79 − ₹30 + ₹0 pod = ₹49!', 'green');
  }, [appendLogs, flashStashBags, showToast, user.swiggyMoneyBalance]);

  const clearLogs = useCallback(() => setMcpLogs([]), []);

  const resetDemoState = useCallback(() => {
    clearPersistedState();
    setUser(DEFAULT_USER_PROFILE);
    setPods(INITIAL_PODS);
    setFlashStashBags(FLASH_STASH_BAGS);
    setCart([]);
    setOrders([]);
    setTableBookings([]);
    setRsvpEventIds([]);
    setCampusReviews(INITIAL_CAMPUS_REVIEWS);
    setRestaurantStats({});
    setPaymentRail('wallet-lock');
    setSimulateNoRealSwitch(false);
    setSimulatePriceChange(false);
    setClockPresetId('exam');
    setContextMode('hostel');
    setDormFilter('all');
    setCopilotResult(null);
    setPhotoDropProof(null);
    setActiveSheet(null);
    setMcpLogs([mcpEngine.gateGeofenceResolve({ time24: '21:35', hour: 21 })]);
    showToast('Demo state reset cleanly', 'dark');
  }, [showToast]);

  // Guided 5-Scene Judge Demo Storyboard runner
  const runDemoScene = useCallback(
    (sceneNum) => {
      setActiveSceneId(sceneNum);
      if (sceneNum === 1) {
        setActiveTab('home');
        setActiveSheet({ type: 'id-verify' });
        showToast('Scene 1: Click "Load Sample College ID (VIT Chennai)"', 'orange');
      } else if (sceneNum === 2) {
        setActiveTab('home');
        loadFlagshipDemoCart();
      } else if (sceneNum === 3) {
        setActiveTab('home');
        setClockPresetId('exam');
        setContextMode('hostel');
        openDeadlineScreen();
      } else if (sceneNum === 4) {
        setActiveSheet(null);
        setActiveTab('home');
        setClockPresetId('commute');
        setContextMode('transit');
        setSelectedStopId(TRANSIT_STOPS[0].id);
        setTransitArmed(true);
        appendLogs(
          mcpEngine.gateGeofenceResolve({ time24: '17:30', hour: 17 }),
          mcpEngine.customLocalEvent({
            tool: 'transit_intercept_arm',
            note: `Live hold-dispatch countdown armed for ${TRANSIT_STOPS[0].name}`,
            request: {
              exit_stop: TRANSIT_STOPS[0].name,
              arrival_in_mins: TRANSIT_STOPS[0].etaMinutesFromNow,
              kitchen_prep_mins: TRANSIT_STOPS[0].kitchenPrepMins,
              rider_transit_mins: TRANSIT_STOPS[0].riderTransitMins
            },
            response: {
              status: 'DISPATCH_HELD',
              fire_kitchen_in_mins: Math.max(
                0,
                TRANSIT_STOPS[0].etaMinutesFromNow -
                  TRANSIT_STOPS[0].kitchenPrepMins -
                  TRANSIT_STOPS[0].riderTransitMins
              ),
              countdown_live: true
            }
          })
        );
        showToast('Scene 4: Transit Intercept armed · live timer running!', 'green');
      } else if (sceneNum === 5) {
        setActiveTab('home');
        setClockPresetId('curfew');
        setContextMode('lab');
        appendLogs(mcpEngine.gateGeofenceResolve({ time24: '22:30', hour: 22 }));
        setActiveSheet({ type: 'photo-drop' });
        showToast('Scene 5: 10:30 PM Curfew → Main Highway Gate Photo Drop', 'orange');
      }
    },
    [appendLogs, loadFlagshipDemoCart, openDeadlineScreen, showToast]
  );

  const value = {
    activeSceneId,
    runDemoScene,
    activeTab,
    setActiveTab,
    contextMode,
    setContextMode,
    clockPresetId,
    clockPreset,
    setDemoClock,
    activeGate,
    isFlashStashWindow,
    activeSheet,
    setActiveSheet,
    inspectorOpen,
    setInspectorOpen,
    user,
    setUser,
    pods,
    selectedPodId,
    setSelectedPodId,
    selectedPod,
    flashStashBags,
    cart,
    pricing,
    orders,
    tableBookings,
    rsvpEventIds,
    toggleSceneRsvp,
    paymentRail,
    setPaymentRail,
    simulateNoRealSwitch,
    setSimulateNoRealSwitch,
    simulatePriceChange,
    setSimulatePriceChange,
    selectedStopId,
    setSelectedStopId,
    transitArmed,
    setTransitArmed,
    dormFilter,
    setDormFilter,
    copilotResult,
    setCopilotResult,
    copilotLoading,
    osrmStatus,
    setOsrmStatus,
    toast,
    showToast,
    photoDropProof,
    setPhotoDropProof,
    offlineQueued,
    setOfflineQueued: setOfflineQueuedWithFlush,
    campusReviews,
    restaurantStats,
    submitDishRating,
    openRestaurantMenu,
    mcpAuth,
    connectSwiggyOAuth,
    disconnectSwiggyMcp,
    hydrateMcpCatalog,
    liveRestaurants,
    liveMenuItems,
    mcpLogs,
    appendLogs,
    clearLogs,
    addToCart,
    addGravyKitAndItem,
    decrementCartItem,
    clearCart,
    activateMessSkip,
    toggleMessSkip,
    joinPod,
    simulatePeerJoinPod,
    openDeadlineScreen,
    placeOrder,
    bookDineoutTable,
    runScenesDiscovery,
    runCopilot,
    loadFlagshipDemoCart,
    resetDemoState,
    catalog: {
      menuItems: MENU_ITEMS,
      instamartProducts: INSTAMART_PRODUCTS
    }
  };

  return <PulseContext.Provider value={value}>{children}</PulseContext.Provider>;
}

export function usePulse() {
  const ctx = useContext(PulseContext);
  if (!ctx) throw new Error('usePulse must be used inside PulseProvider');
  return ctx;
}
