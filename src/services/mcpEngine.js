import {
  RESTAURANTS,
  MENU_ITEMS,
  FLASH_STASH_BAGS,
  INSTAMART_PRODUCTS,
  DINEOUT_RESTAURANTS,
  SCENES_EVENTS
} from '../data/menuCatalog';
import { resolveActiveGate, checkPodDetour, parseCopilotPrompt } from './pulseContextEngine';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY?.trim() || '';
const HAS_LIVE_GEMINI_KEY =
  Boolean(GEMINI_API_KEY) &&
  !/your_.*key|placeholder|example/i.test(GEMINI_API_KEY) &&
  GEMINI_API_KEY.length >= 16;

export const RUNTIME_AI_STATUS = {
  geminiConfigured: HAS_LIVE_GEMINI_KEY,
  model: 'gemini-2.5-flash'
};

const MCP_ENDPOINTS = {
  'swiggy-food': 'https://mcp.swiggy.com/food',
  'swiggy-instamart': 'https://mcp.swiggy.com/im',
  'swiggy-dineout': 'https://mcp.swiggy.com/dineout',
  'swiggy-scenes': 'https://swiggy.com (confirm endpoint)',
  'pulse-local': 'local://swiggy-pulse/context-engine',
  'pulse-ai': 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash'
};

function makeLogId() {
  return `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function nowTimeString() {
  const d = new Date();
  return d.toLocaleTimeString('en-IN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

function createLogEntry({ layer, server, tool, request, response, latencyMs, status = 'OK', note = '' }) {
  return {
    id: makeLogId(),
    timestamp: nowTimeString(),
    layer, // 'MCP' | 'PULSE-LOCAL'
    server,
    endpoint: MCP_ENDPOINTS[server] || 'local://pulse',
    tool,
    status,
    latencyMs: latencyMs ?? (layer === 'MCP' ? 68 + Math.floor(Math.random() * 140) : 4 + Math.floor(Math.random() * 14)),
    note,
    request,
    response
  };
}

export const mcpEngine = {
  // ---- swiggy-food ----
  searchRestaurants({ query = '', pincode = '600127', dormReady = true }) {
    const q = query.toLowerCase();
    const results = RESTAURANTS.filter(
      (r) =>
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.featuredTag.toLowerCase().includes(q)
    );
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-food',
      tool: 'search_restaurants',
      note: 'Campus-verified kitchens filtered for dorm & pod support',
      request: { query, pincode, filters: { campus_verified: true, dorm_ready: dormReady } },
      response: {
        count: results.length,
        restaurants: results.map((r) => ({ id: r.id, name: r.name, eta_mins: r.etaMins, rating: r.rating }))
      }
    });
  },

  searchMenu({ query = '', maxPrice = null, tag = null, includeFlashStash = true }) {
    const q = query.toLowerCase();
    const matchedMenu = MENU_ITEMS.filter((item) => {
      const matchesQ =
        !q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      const matchesPrice = maxPrice == null || item.price <= maxPrice;
      const matchesTag = !tag || item.dormReadyTags.includes(tag);
      return matchesQ && matchesPrice && matchesTag;
    });
    const matchedStash = includeFlashStash
      ? FLASH_STASH_BAGS.filter((b) => maxPrice == null || b.price <= maxPrice)
      : [];

    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-food',
      tool: 'search_menu',
      note: `Returned ${matchedMenu.length} dishes & ${matchedStash.length} Flash-Stash surplus bags`,
      request: { query, max_price_inr: maxPrice, dorm_ready_tag: tag, include_flash_stash: includeFlashStash },
      response: {
        total_items: matchedMenu.length + matchedStash.length,
        top_matches: [...matchedStash.slice(0, 2), ...matchedMenu.slice(0, 3)].map((i) => ({
          id: i.id,
          name: i.name,
          price_inr: i.price,
          requires_gravy_guard: Boolean(i.requiresGravyGuard)
        }))
      }
    });
  },

  updateFoodCart({ action = 'add', item, cartCount, cartSubtotal, podId = null }) {
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-food',
      tool: 'update_food_cart',
      note: `${action === 'remove' ? 'Removed' : 'Updated'} item in pooled Swiggy Food cart`,
      request: {
        action,
        item_id: item?.id,
        item_name: item?.name,
        price_inr: item?.price,
        pod_id: podId
      },
      response: {
        cart_count: cartCount,
        subtotal_inr: cartSubtotal,
        pod_attached: Boolean(podId),
        gravy_guard_flag: Boolean(item?.requiresGravyGuard)
      }
    });
  },

  placeFoodOrder({ orderId, items, netPayable, deliveryFee, gateName, handOffMode, podId }) {
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-food',
      tool: 'place_food_order',
      note: `Order ${orderId} dispatched via ${handOffMode}`,
      request: {
        order_id: orderId,
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        delivery_gate: gateName,
        hand_off_mode: handOffMode,
        pod_id: podId
      },
      response: {
        status: 'CONFIRMED',
        order_id: orderId,
        net_captured_inr: netPayable,
        delivery_fee_inr: deliveryFee,
        eta_mins: podId ? 18 : 24
      }
    });
  },

  // ---- swiggy-instamart ----
  searchProducts({ query = '', category = 'all' }) {
    const q = query.toLowerCase();
    const results = INSTAMART_PRODUCTS.filter(
      (p) =>
        (category === 'all' || p.category === category) &&
        (!q || p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q))
    );
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-instamart',
      tool: 'search_products',
      note: 'Low-GI study fuel & Mess-Gap add-ons (pooled inside Hostel Pod)',
      request: { query, category, campus_pool_eligible: true },
      response: {
        count: results.length,
        products: results.map((p) => ({ id: p.id, name: p.name, price_inr: p.price, tag: p.tag }))
      }
    });
  },

  updateInstamartCart({ product, qty, podId }) {
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-instamart',
      tool: 'update_cart',
      note: 'Combined Instamart item into same Focus-Pod (bypasses ₹199 min)',
      request: { sku_id: product.id, name: product.name, qty, pool_pod_id: podId },
      response: {
        status: 'POOLED',
        sku_price_inr: product.price,
        instamart_free_del_bypassed: Boolean(podId),
        pod_id: podId
      }
    });
  },

  // ---- swiggy-dineout ----
  searchDineout({ groupSize = 4, budget = 'student' }) {
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-dineout',
      tool: 'search_restaurants_dineout',
      note: 'Student-verified group treat tables near campus',
      request: { group_size: groupSize, budget_tier: budget, verified_student: true },
      response: {
        count: DINEOUT_RESTAURANTS.length,
        venues: DINEOUT_RESTAURANTS.map((d) => ({ id: d.id, name: d.name, offer: d.offer }))
      }
    });
  },

  bookTable({ venue, slot, guests = 4 }) {
    const confirmationCode = `DO-${Math.floor(10000 + Math.random() * 90000)}`;
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-dineout',
      tool: 'book_table',
      note: `Booked ${guests}-seat table at ${venue.name} (${slot})`,
      request: { restaurant_id: venue.id, slot, guests, student_offer: venue.offer },
      response: {
        status: 'BOOKED',
        confirmation_code: confirmationCode,
        venue: venue.name,
        slot,
        discount_locked: venue.offer
      }
    });
  },

  // ---- swiggy-scenes ----
  discoverEvents({ campusId = 'VIT-CHN-CAMPUS-01', maxPrice = 199 }) {
    const events = SCENES_EVENTS.filter((e) => e.price <= maxPrice);
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-scenes',
      tool: 'discover_events',
      note: 'Budget post-exam events near campus (confirm endpoint before final demo)',
      request: { campus_id: campusId, max_price_inr: maxPrice, vibe: 'post_exam_budget' },
      response: {
        count: events.length,
        events: events.map((e) => ({ id: e.id, title: e.title, price_inr: e.price, date: e.dateLabel }))
      }
    });
  },

  // ---- [PULSE-LOCAL] proprietary campus layer (outside Swiggy MCP) ----
  messSkipRebate({ messName, amount = 30, hoursAhead = 4.2, active = true }) {
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool: 'mess_skip_rebate',
      note: active
        ? `QR check-in accepted (${hoursAhead}h ahead ≥ 3h rule) → ₹${amount} Swiggy wallet voucher`
        : 'Mess-skip voucher cleared',
      request: { mess_name: messName, qr_verified: active, hours_before_dinner: hoursAhead },
      response: {
        voucher_issued: active,
        rebate_inr: active ? amount : 0,
        expires: 'Tonight 11:59 PM',
        waste_saved_portions: active ? 1 : 0
      }
    });
  },

  walletLock({ phase = 'AUTHORIZE', maxAuthAmount, capturedAmount = null, balance }) {
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool: 'wallet_lock',
      note:
        phase === 'CAPTURE'
          ? `Approved ₹${maxAuthAmount}, captured ₹${capturedAmount} (no refund delay)`
          : `Swiggy Money pre-auth lock placed (₹${maxAuthAmount})`,
      request: {
        phase,
        instrument: 'SWIGGY_MONEY_WALLET_LOCK',
        max_authorized_inr: maxAuthAmount,
        wallet_balance_inr: balance
      },
      response: {
        status: phase === 'CAPTURE' ? 'CAPTURED_LOWER_FEE' : 'LOCKED',
        captured_inr: capturedAmount ?? maxAuthAmount,
        released_inr: capturedAmount != null ? Math.max(0, maxAuthAmount - capturedAmount) : 0
      }
    });
  },

  podDetourCheck({ pod }) {
    const check = checkPodDetour(pod.extraDetourKm, pod.detourCapKm);
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool: 'pod_detour_check',
      status: check.allowed ? 'OK' : 'WARN',
      note: check.reason,
      request: { pod_id: pod.id, block: pod.blockName, extra_detour_km: pod.extraDetourKm, cap_km: pod.detourCapKm },
      response: check
    });
  },

  gateGeofenceResolve({ time24, hour }) {
    const gate = resolveActiveGate(hour);
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool: 'gate_geofence_resolve',
      note: `Clock ${time24} → switched pin to ${gate.shortName}`,
      request: { simulated_time: time24, campus_polygon_set: 'VIT_CHN_GATES_V2' },
      response: {
        active_gate_id: gate.id,
        gate_name: gate.name,
        window: gate.activeRange,
        hand_off_mode: gate.handOffType,
        coords: gate.coords
      }
    });
  },

  tasteMemoryRank({ match }) {
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool: 'taste_memory_rank',
      note: `Ranked "${match.item.name}" (#1 switch pick at ₹${match.fee})`,
      request: { active_trip_id: 'pod-block-a', history_window_days: 90 },
      response: {
        top_switch_dish: match.item.name,
        item_id: match.item.id,
        past_orders: match.ordersCount,
        pooled_trip_fee_inr: match.fee
      }
    });
  },

  customLocalEvent({ tool, note, request, response, status = 'OK' }) {
    return createLogEntry({
      layer: 'PULSE-LOCAL',
      server: 'pulse-local',
      tool,
      status,
      note,
      request,
      response
    });
  },

  // ---- Gemini 2.5 Flash Copilot Intent Parser (with zero-crash deterministic fallback) ----
  async parseCopilotIntentWithGemini(promptText) {
    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const validCatalog = [...FLASH_STASH_BAGS, ...MENU_ITEMS];
    const catalogIds = validCatalog.map((i) => ({ id: i.id, name: i.name, price: i.price }));

    const buildDeterministic = (reason) => {
      const parsed = parseCopilotPrompt(promptText);
      const mode = parsed.inLab ? 'curfew' : parsed.isCommute ? 'transit' : 'hostel';
      const dietaryTag = parsed.wantsCoffeeOrFuel
        ? 'low-gi'
        : parsed.wantsZeroUtensil
          ? 'zero-utensil'
          : 'single-sitting';

      const affordable = validCatalog.filter((item) =>
        parsed.maxBudget ? item.price <= parsed.maxBudget : true
      );
      const tagMatch = affordable.find((i) => (i.dormReadyTags || []).includes(dietaryTag));
      const picked = tagMatch || affordable[0] || FLASH_STASH_BAGS[0];

      const structured = {
        mode,
        maxBudget: parsed.maxBudget ?? 120,
        messSkipped: parsed.skippedMess,
        dietaryTag,
        recommendedDishId: picked.id,
        reasoning: `Matched locally (${reason}): ${mode} mode, ${dietaryTag} filter, recommended ${picked.name} (₹${picked.price}).`
      };

      const latencyMs = Math.max(
        2,
        Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)
      );

      const logEntry = createLogEntry({
        layer: 'AI-FALLBACK',
        server: 'pulse-ai',
        tool: 'deterministic_intent_parsed',
        status: 'FALLBACK',
        latencyMs,
        note: `Zero-crash local parser used (${reason})`,
        request: { prompt: promptText, engine: 'deterministic-regex-v2' },
        response: { ...structured, fallback_reason: reason }
      });

      return { intent: structured, source: 'fallback', logEntry, pickedDish: picked };
    };

    if (!HAS_LIVE_GEMINI_KEY) {
      return buildDeterministic('VITE_GEMINI_API_KEY missing or placeholder');
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    try {
      const systemPrompt = [
        'You are the Swiggy Pulse campus food intent parser for VIT Chennai.',
        'Extract strictly JSON with these exact keys:',
        '{ "mode": "hostel" | "transit" | "curfew", "maxBudget": number, "messSkipped": boolean, "dietaryTag": string, "recommendedDishId": string, "reasoning": string }',
        'Choose recommendedDishId strictly from this catalog:',
        JSON.stringify(catalogIds),
        'Rules: if user mentions lab/bench/library/curfew/after 10 PM => mode="curfew". If metro/train/bus/commute/exit => mode="transit". Otherwise mode="hostel". Keep reasoning concise (under 18 words).'
      ].join('\n');

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
        GEMINI_API_KEY
      )}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nStudent prompt: "${promptText}"` }]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1
          }
        })
      });

      if (!res.ok) {
        return buildDeterministic(`HTTP ${res.status} from Gemini endpoint`);
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = JSON.parse(rawText);

      const safeMode = ['hostel', 'transit', 'curfew'].includes(parsed?.mode) ? parsed.mode : 'hostel';
      const pickedDish =
        validCatalog.find((i) => i.id === parsed?.recommendedDishId) || FLASH_STASH_BAGS[0];

      const structured = {
        mode: safeMode,
        maxBudget: typeof parsed?.maxBudget === 'number' && parsed.maxBudget > 0 ? Math.round(parsed.maxBudget) : 120,
        messSkipped: Boolean(parsed?.messSkipped),
        dietaryTag: typeof parsed?.dietaryTag === 'string' && parsed.dietaryTag ? parsed.dietaryTag : 'zero-utensil',
        recommendedDishId: pickedDish.id,
        reasoning:
          typeof parsed?.reasoning === 'string' && parsed.reasoning.trim()
            ? parsed.reasoning.trim()
            : `Gemini selected ${pickedDish.name} for ${safeMode} mode.`
      };

      const latencyMs = Math.max(
        1,
        Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)
      );

      const logEntry = createLogEntry({
        layer: 'AI-GEMINI',
        server: 'pulse-ai',
        tool: 'intent_parsed',
        status: 'LIVE',
        latencyMs,
        note: structured.reasoning,
        request: {
          prompt: promptText,
          model: 'gemini-2.5-flash',
          response_mime_type: 'application/json',
          timeout_ms: 3500
        },
        response: structured
      });

      return { intent: structured, source: 'gemini', logEntry, pickedDish };
    } catch (err) {
      const reason =
        err?.name === 'AbortError'
          ? 'Gemini timeout (>3.5s)'
          : `Network/API error (${err?.message || 'offline'})`;
      return buildDeterministic(reason);
    } finally {
      clearTimeout(timeoutId);
    }
  }
};
