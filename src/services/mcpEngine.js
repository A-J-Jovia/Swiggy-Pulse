import {
  RESTAURANTS,
  MENU_ITEMS,
  FLASH_STASH_BAGS,
  INSTAMART_PRODUCTS,
  DINEOUT_RESTAURANTS,
  SCENES_EVENTS
} from '../data/menuCatalog';
import {
  resolveActiveGate,
  checkPodDetour,
  parseCopilotPrompt,
  normalizeFoodQuery
} from './pulseContextEngine';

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

function createLogEntry({ layer, server, tool, request, response, latencyMs, status = 'SIMULATED', note = '' }) {
  return {
    id: makeLogId(),
    timestamp: nowTimeString(),
    layer, // 'SWIGGY-MCP-LIVE' | 'MCP' | 'PULSE-LOCAL' | 'AI-GEMINI' | 'AI-FALLBACK'
    server,
    endpoint: MCP_ENDPOINTS[server] || 'local://pulse',
    tool,
    status,
    latencyMs:
      latencyMs ??
      (layer === 'MCP' || layer === 'SWIGGY-MCP-LIVE'
        ? 68 + Math.floor(Math.random() * 140)
        : 4 + Math.floor(Math.random() * 14)),
    note,
    request,
    response
  };
}

// Enrich real Swiggy dishes with CampusOS Dorm-Ready & Gravy Guard tags
function enrichWithCampusTags(dish) {
  const text = `${dish.name || ''} ${dish.description || ''}`.toLowerCase();
  const isGravy = /gravy|curry|masala|dal|kadhai|makhani|korma|butter paneer|chole|rajma/.test(text);
  const isZeroUtensil = /roll|wrap|puff|sandwich|burger|bun|croissant|coffee|chai|shake|idli|sattu|cooler|biscuit|muffin/.test(text);
  const isLowGi = /coffee|egg|paneer|chicken|protein|dal|chole|idli|sattu|salad|yogurt|oat/.test(text);

  const tags = new Set(dish.dormReadyTags || ['single-sitting']);
  if (isZeroUtensil) tags.add('zero-utensil');
  if (isLowGi) tags.add('low-gi');

  return {
    ...dish,
    dormReadyTags: Array.from(tags),
    requiresGravyGuard: Boolean(dish.requiresGravyGuard || isGravy),
    gravyWarning:
      dish.gravyWarning ||
      (isGravy
        ? 'Rich gravy detected — add a spill-proof bowl & spoon kit for dorm eating.'
        : undefined)
  };
}

async function fetchBridgeJson(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs || 6500);
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err?.message || 'MCP bridge offline', data: {} };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkMcpHealth() {
  const res = await fetchBridgeJson('/api/mcp/health', { timeoutMs: 2500 });
  if (!res.ok) {
    return {
      bridgeOnline: false,
      authenticated: false,
      mode: 'FALLBACK_MOCK',
      endpoint: MCP_ENDPOINTS['swiggy-food'],
      expiresAt: null
    };
  }
  return {
    bridgeOnline: true,
    authenticated: Boolean(res.data?.authenticated),
    mode: res.data?.authenticated ? 'LIVE_MCP' : 'FALLBACK_MOCK',
    endpoint: res.data?.endpoint || MCP_ENDPOINTS['swiggy-food'],
    expiresAt: res.data?.expiresAt || null
  };
}

export async function checkAuthStatus() {
  const res = await fetchBridgeJson('/api/auth/status', { timeoutMs: 2500 });
  if (!res.ok) {
    return { authenticated: false, mode: 'FALLBACK_MOCK', bridgeOnline: false };
  }
  return {
    bridgeOnline: true,
    authenticated: Boolean(res.data?.authenticated),
    mode: res.data?.authenticated ? 'LIVE_MCP' : 'FALLBACK_MOCK',
    expiresAt: res.data?.expiresAt || null,
    scope: res.data?.scope || null
  };
}

export async function logoutSwiggyMcp() {
  await fetchBridgeJson('/api/auth/logout', { method: 'POST', timeoutMs: 3000 });
  return { authenticated: false, mode: 'FALLBACK_MOCK' };
}

function buildSimulatedRestaurantsLog({ query = '', pincode = '600127', dormReady = true, fallbackReason = '' }) {
  const q = normalizeFoodQuery(query);
  const results = RESTAURANTS.filter((r) => {
    if (!q) return true;
    const hay = normalizeFoodQuery(`${r.name} ${r.cuisine} ${r.featuredTag} ${r.specialityName || ''}`);
    return hay.includes(q);
  });
  const logEntry = createLogEntry({
    layer: 'MCP',
    server: 'swiggy-food',
    tool: 'search_restaurants',
    status: 'SIMULATED',
    note: fallbackReason
      ? `Fallback (VIT Chennai catalog) — ${fallbackReason}`
      : 'Simulated fallback (VIT Chennai catalog) — connect Swiggy OAuth for live MCP',
    request: { query, pincode, filters: { campus_verified: true, dorm_ready: dormReady } },
    response: {
      count: results.length,
      restaurants: results.map((r) => ({ id: r.id, name: r.name, eta_mins: r.etaMins, rating: r.rating })),
      ...(fallbackReason ? { upstream_error: fallbackReason } : {})
    }
  });
  return { source: 'SIMULATED', restaurants: results, logEntry };
}

function buildSimulatedMenuLog({ query = '', maxPrice = null, tag = null, includeFlashStash = true, fallbackReason = '' }) {
  const q = normalizeFoodQuery(query);
  const matchedMenu = MENU_ITEMS.filter((item) => {
    const hay = normalizeFoodQuery(`${item.name} ${item.category} ${item.description} ${item.restaurantName}`);
    const matchesQ = !q || hay.includes(q);
    const matchesPrice = maxPrice == null || item.price <= maxPrice;
    const matchesTag = !tag || item.dormReadyTags.includes(tag);
    return matchesQ && matchesPrice && matchesTag;
  });
  const matchedStash = includeFlashStash
    ? FLASH_STASH_BAGS.filter((b) => maxPrice == null || b.price <= maxPrice)
    : [];

  const logEntry = createLogEntry({
    layer: 'MCP',
    server: 'swiggy-food',
    tool: 'search_menu',
    status: 'SIMULATED',
    note: fallbackReason
      ? `Fallback menu (${matchedMenu.length} dishes) — ${fallbackReason}`
      : `Simulated fallback: ${matchedMenu.length} dishes & ${matchedStash.length} Flash-Stash bags`,
    request: { query, max_price_inr: maxPrice, dorm_ready_tag: tag, include_flash_stash: includeFlashStash },
    response: {
      total_items: matchedMenu.length + matchedStash.length,
      top_matches: [...matchedStash.slice(0, 2), ...matchedMenu.slice(0, 3)].map((i) => ({
        id: i.id,
        name: i.name,
        price_inr: i.price,
        requires_gravy_guard: Boolean(i.requiresGravyGuard)
      })),
      ...(fallbackReason ? { upstream_error: fallbackReason } : {})
    }
  });
  return { source: 'SIMULATED', items: matchedMenu, stashBags: matchedStash, logEntry };
}

function buildSimulatedCartLog({ action = 'add', item, cartCount, cartSubtotal, podId = null }) {
  const logEntry = createLogEntry({
    layer: 'MCP',
    server: 'swiggy-food',
    tool: 'update_food_cart',
    status: 'SIMULATED',
    note: `${action === 'remove' ? 'Removed' : 'Updated'} item in simulated Swiggy Food cart`,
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
  return { source: 'SIMULATED', cart: null, logEntry };
}

export const mcpEngine = {
  // ---- swiggy-food (ASYNC HYBRID: LIVE_MCP when OAuth connected, else SIMULATED fallback) ----
  async getAddresses() {
    const res = await fetchBridgeJson('/api/mcp/addresses');
    if (!res.ok || !res.data?.ok) {
      const errMsg = res.data?.error || res.error || `HTTP ${res.status || 'offline'}`;
      const logEntry = createLogEntry({
        layer: 'MCP',
        server: 'swiggy-food',
        tool: 'get_addresses',
        status: 'WARN',
        note: `Could not fetch saved Swiggy addresses — ${errMsg}`,
        request: { page: 1, pageSize: 10 },
        response: { upstream_error: errMsg }
      });
      return { source: 'SIMULATED', addressId: '', label: '', addresses: [], logEntry };
    }

    const d = res.data?.data || {};
    const addresses = Array.isArray(d.addresses) ? d.addresses : [];
    const defaultId =
      d?.resolution?.defaultAddressId ||
      addresses[0]?.id ||
      addresses[0]?.addressId ||
      '';
    const activeObj = addresses.find((a) => (a.id || a.addressId) === defaultId) || addresses[0];
    const label =
      activeObj?.annotation ||
      activeObj?.addressLine1 ||
      activeObj?.locality ||
      activeObj?.area ||
      (defaultId ? 'Saved Swiggy Address' : '');

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'get_addresses',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: `Fetched ${addresses.length} saved Swiggy address(es) · active: ${label || defaultId || 'none'}`,
      request: { page: 1, pageSize: 10 },
      response: { default_address_id: defaultId, count: addresses.length, label }
    });

    return { source: 'LIVE', addressId: defaultId, label, addresses, logEntry };
  },

  async getRestaurantMenu({ restaurantId, addressId = '', restaurantName = '' } = {}) {
    if (!restaurantId) return { source: 'SIMULATED', items: [], logEntry: null };
    const qs = new URLSearchParams({ restaurantId: String(restaurantId) });
    if (addressId) qs.set('addressId', addressId);

    const res = await fetchBridgeJson(`/api/mcp/menu?${qs.toString()}`);
    if (!res.ok || !res.data?.ok) {
      const errMsg = res.data?.error || res.error || `HTTP ${res.status || 'offline'}`;
      const logEntry = createLogEntry({
        layer: 'MCP',
        server: 'swiggy-food',
        tool: 'get_restaurant_menu',
        status: 'WARN',
        note: `Fallback menu for ${restaurantName || restaurantId} — ${errMsg}`,
        request: { restaurantId, addressId },
        response: { upstream_error: errMsg }
      });
      return { source: 'SIMULATED', items: [], logEntry };
    }

    const raw =
      res.data?.data?.items ||
      res.data?.data?.categories?.flatMap((c) => c.items || c.itemCards || []) ||
      [];
    const items = raw
      .slice(0, 16)
      .map((it, i) => {
        const name = it.name || it.card?.info?.name || 'Dish';
        const priceRaw = it.price ?? it.defaultPrice ?? it.card?.info?.price ?? 99;
        const price = priceRaw > 1000 ? Math.round(priceRaw / 100) : Number(priceRaw);
        return enrichWithCampusTags({
          id: String(it.menu_item_id || it.id || `live-menu-${restaurantId}-${i}`),
          menu_item_id: it.menu_item_id || it.id,
          restaurantId: String(restaurantId),
          restaurantName: restaurantName || 'Swiggy Kitchen',
          name,
          description: it.description || 'Fetched live via Swiggy Food MCP (get_restaurant_menu).',
          price: Number(price || 99),
          isVeg: Boolean(it.isVeg ?? true),
          rating: Number(it.rating || 4.3),
          prepMins: 14,
          category: 'Live Menu',
          imageUrl: it.imageUrl || MENU_ITEMS[i % MENU_ITEMS.length].imageUrl,
          isLiveMcp: true
        });
      });

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'get_restaurant_menu',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: `Live get_restaurant_menu returned ${items.length} dish(es) for ${restaurantName || restaurantId}`,
      request: { restaurantId, addressId: res.data.addressId || addressId },
      response: {
        count: items.length,
        sample: items.slice(0, 4).map((x) => ({ id: x.id, name: x.name, price_inr: x.price }))
      }
    });

    return { source: 'LIVE', items, logEntry };
  },

  async searchRestaurants({ query = '', pincode = '600127', dormReady = true, addressId = '' } = {}) {
    const auth = await checkAuthStatus();
    if (!auth.authenticated) {
      return buildSimulatedRestaurantsLog({ query, pincode, dormReady });
    }

    const q = query.trim() || 'food';
    const qs = new URLSearchParams({ query: q });
    if (addressId) qs.set('addressId', addressId);

    const res = await fetchBridgeJson(`/api/mcp/restaurants?${qs.toString()}`);
    if (!res.ok || !res.data?.ok) {
      const errMsg = res.data?.error || res.error || `HTTP ${res.status || 'offline'}`;
      return buildSimulatedRestaurantsLog({ query, pincode, dormReady, fallbackReason: errMsg });
    }

    const rawList = Array.isArray(res.data?.data?.restaurants)
      ? res.data.data.restaurants
      : Array.isArray(res.data?.data?.cards)
        ? res.data.data.cards
        : [];

    const mapped = rawList.slice(0, 9).map((r, idx) => ({
      id: String(r.id || r.restaurantId || `live-rest-${idx}`),
      name: r.name || 'Swiggy Partner Kitchen',
      cuisine: Array.isArray(r.cuisines) ? r.cuisines.join(' · ') : r.cuisine || 'Multi-cuisine',
      rating: Number(r.avgRating || r.rating || 4.3),
      ratingsCount: r.totalRatingsString || '1K+',
      etaMins: Number(r.sla?.deliveryTime || r.deliveryTime || 22),
      distanceKm: Number(r.sla?.lastMileTravel || 1.2),
      priceForOne: r.costForTwoMessage || '₹120',
      isCampusVerified: true,
      offerText: r.aggregatedDiscountInfoV3?.header || r.offerText || 'LIVE SWIGGY MCP',
      accentGradient: RESTAURANTS[idx % RESTAURANTS.length].accentGradient,
      featuredTag: 'Live Swiggy MCP',
      imageUrl: r.imageUrl || RESTAURANTS[idx % RESTAURANTS.length].imageUrl,
      isLiveMcp: true
    }));

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'search_restaurants',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: `Live Swiggy Food MCP returned ${mapped.length} restaurants`,
      request: { query: q, addressId: res.data.addressId || addressId || 'default' },
      response: {
        count: mapped.length,
        restaurants: mapped.slice(0, 5).map((r) => ({ id: r.id, name: r.name, rating: r.rating }))
      }
    });

    return { source: 'LIVE', restaurants: mapped, logEntry };
  },

  async searchMenu({ query = '', maxPrice = null, tag = null, includeFlashStash = true, addressId = '' } = {}) {
    const auth = await checkAuthStatus();
    if (!auth.authenticated) {
      return buildSimulatedMenuLog({ query, maxPrice, tag, includeFlashStash });
    }

    const q = query.trim() || 'biryani';
    const qs = new URLSearchParams({ query: q });
    if (addressId) qs.set('addressId', addressId);
    if (tag === 'veg') qs.set('vegFilter', '1');

    const res = await fetchBridgeJson(`/api/mcp/search-menu?${qs.toString()}`);
    if (!res.ok || !res.data?.ok) {
      const errMsg = res.data?.error || res.error || `HTTP ${res.status || 'offline'}`;
      return buildSimulatedMenuLog({ query, maxPrice, tag, includeFlashStash, fallbackReason: errMsg });
    }

    const rawItems = Array.isArray(res.data?.data?.items) ? res.data.data.items : [];
    const mapped = rawItems
      .slice(0, 12)
      .map((item, idx) =>
        enrichWithCampusTags({
          id: String(item.menu_item_id || item.id || `live-item-${idx}`),
          menu_item_id: item.menu_item_id,
          restaurantId: String(item.restaurant_id || ''),
          restaurantName: item.restaurant_name || 'Swiggy Kitchen',
          name: item.name || 'Dish',
          description: item.description || 'Fetched live via Swiggy Food MCP (search_menu).',
          price: Number(item.price || 99),
          originalPrice: item.price ? Math.round(Number(item.price) * 1.15) : 119,
          isVeg: Boolean(item.isVeg ?? true),
          rating: Number(item.rating || 4.3),
          prepMins: 12,
          category: 'Live Swiggy',
          imageUrl: item.imageUrl || MENU_ITEMS[idx % MENU_ITEMS.length].imageUrl,
          isLiveMcp: true
        })
      )
      .filter((item) => maxPrice == null || item.price <= maxPrice)
      .filter((item) => !tag || tag === 'veg' || item.dormReadyTags.includes(tag));

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'search_menu',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: `Live search_menu returned ${mapped.length} dishes merged with CampusOS tags`,
      request: { query: q, addressId: res.data.addressId || addressId || 'default', vegFilter: tag === 'veg' ? 1 : 0 },
      response: {
        total_items: mapped.length,
        top_matches: mapped.slice(0, 4).map((i) => ({
          id: i.id,
          name: i.name,
          price_inr: i.price,
          dorm_ready_tags: i.dormReadyTags,
          requires_gravy_guard: i.requiresGravyGuard
        }))
      }
    });

    return { source: 'LIVE', items: mapped, stashBags: FLASH_STASH_BAGS, logEntry };
  },

  async updateFoodCart({ action = 'add', item, cartCount, cartSubtotal, podId = null, addressId = '' } = {}) {
    const auth = await checkAuthStatus();
    if (!auth.authenticated || !item?.isLiveMcp || !item?.restaurantId) {
      return buildSimulatedCartLog({ action, item, cartCount, cartSubtotal, podId });
    }

    const res = await fetchBridgeJson('/api/mcp/cart', {
      method: 'POST',
      body: JSON.stringify({
        restaurantId: item.restaurantId,
        restaurantName: item.restaurantName,
        addressId: addressId || undefined,
        cartItems: [
          {
            menu_item_id: item.menu_item_id || item.id,
            quantity: action === 'remove' ? 0 : 1
          }
        ]
      })
    });

    if (!res.ok || !res.data?.ok) {
      return buildSimulatedCartLog({ action, item, cartCount, cartSubtotal, podId });
    }

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'update_food_cart + get_food_cart',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: 'Synced live Swiggy cart (place_food_order safely disabled on demo bridge)',
      request: {
        restaurantId: item.restaurantId,
        item_id: item.menu_item_id || item.id,
        action,
        pod_id: podId
      },
      response: {
        cart: res.data.cart,
        safety_note: res.data.safetyNote
      }
    });

    return { source: 'LIVE', cart: res.data.cart, logEntry };
  },

  async syncFoodOrders({ addressId = '', orderCount = 10 } = {}) {
    const auth = await checkAuthStatus();
    if (!auth.authenticated) {
      const logEntry = createLogEntry({
        layer: 'MCP',
        server: 'swiggy-food',
        tool: 'get_food_orders',
        status: 'SIMULATED',
        note: 'Simulated order history — connect Swiggy OAuth to enrich Taste Memory from real orders',
        request: { orderCount },
        response: { source: 'local_profile_seed', count: 4 }
      });
      return { source: 'SIMULATED', tasteDishes: null, logEntry };
    }

    const qs = new URLSearchParams({ orderCount: String(orderCount) });
    if (addressId) qs.set('addressId', addressId);

    const res = await fetchBridgeJson(`/api/mcp/orders?${qs.toString()}`);
    if (!res.ok || !res.data?.ok) {
      const logEntry = createLogEntry({
        layer: 'MCP',
        server: 'swiggy-food',
        tool: 'get_food_orders',
        status: 'SIMULATED',
        note: `Fallback after live order sync error: ${res.data?.error || res.error || 'unavailable'}`,
        request: { orderCount },
        response: { count: 0 }
      });
      return { source: 'SIMULATED', tasteDishes: null, logEntry };
    }

    const orders = Array.isArray(res.data?.data?.orders) ? res.data.data.orders : [];
    const dishCounts = new Map();
    orders.forEach((order) => {
      const items = order.items || order.order_items || [];
      items.forEach((it) => {
        const name = it.name || it.item_name;
        if (!name) return;
        const prev = dishCounts.get(name) || {
          itemId: String(it.menu_item_id || it.item_id || name.toLowerCase().replace(/\s+/g, '-')),
          name,
          ordersCount: 0,
          price: Number(it.price || it.final_price || 99)
        };
        prev.ordersCount += 1;
        dishCounts.set(name, prev);
      });
    });

    const tasteDishes = Array.from(dishCounts.values())
      .sort((a, b) => b.ordersCount - a.ordersCount)
      .slice(0, 6);

    const logEntry = createLogEntry({
      layer: 'SWIGGY-MCP-LIVE',
      server: 'swiggy-food',
      tool: 'get_food_orders',
      status: 'LIVE',
      latencyMs: res.data.latencyMs,
      note: `Synced ${orders.length} real Swiggy orders → enriched ${tasteDishes.length} Taste Memory dishes`,
      request: { addressId: res.data.addressId || addressId, orderCount },
      response: { orders_count: orders.length, taste_memory_picks: tasteDishes }
    });

    return { source: 'LIVE', tasteDishes, logEntry };
  },

  placeFoodOrder({ orderId, items, netPayable, deliveryFee, gateName, handOffMode, podId }) {
    return createLogEntry({
      layer: 'MCP',
      server: 'swiggy-food',
      tool: 'place_food_order',
      status: 'SIMULATED',
      note: `Order ${orderId} simulated locally (live place_food_order disabled for demo safety)`,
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
      status: 'SIMULATED',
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
      status: 'SIMULATED',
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
      status: 'SIMULATED',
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
      status: 'SIMULATED',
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
      status: 'SIMULATED',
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
      status: 'OK',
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
      status: 'OK',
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
      status: 'OK',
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
      status: 'OK',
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

      // Score catalog items by fuzzy keyword match + budget fit first
      const scored = validCatalog
        .map((item) => {
          const hay = normalizeFoodQuery(
            `${item.name} ${item.category || ''} ${item.description || ''} ${item.restaurantName || ''}`
          );
          let score = 0;
          parsed.keywords.forEach((kw) => {
            if (normalizeFoodQuery(item.name).includes(kw)) score += 10;
            else if (hay.includes(kw)) score += 5;
          });
          if (parsed.maxBudget != null) {
            if (item.price <= parsed.maxBudget) score += 4;
            else score -= 3;
          }
          if (parsed.wantsSurplus && item.isFlagship) score += 3;
          if (!parsed.keywords.length && (item.dormReadyTags || []).includes(dietaryTag)) score += 2;
          return { item, score };
        })
        .sort((a, b) => b.score - a.score || (b.item.rating || 0) - (a.item.rating || 0));

      const bestMatch = scored[0]?.score > 0 ? scored[0].item : null;
      const affordable = validCatalog.filter((item) =>
        parsed.maxBudget ? item.price <= parsed.maxBudget : true
      );
      const picked =
        bestMatch ||
        affordable.find((i) => (i.dormReadyTags || []).includes(dietaryTag)) ||
        affordable[0] ||
        MENU_ITEMS[0];

      const kwSummary = parsed.keywords.length
        ? `Matched "${parsed.keywords[0]}"`
        : `${mode} mode`;

      const structured = {
        mode,
        maxBudget: parsed.maxBudget ?? null,
        messSkipped: parsed.skippedMess,
        dietaryTag,
        keywords: parsed.keywords,
        recommendedDishId: picked.id,
        reasoning: `${kwSummary}: recommended ${picked.name} (₹${picked.price}) from ${picked.restaurantName || 'VIT Chennai partner'}.`
      };

      const latencyMs = Math.max(
        2,
        Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)
      );

      const logEntry = createLogEntry({
        layer: 'AI-FALLBACK',
        server: 'pulse-ai',
        tool: 'intent_parsed',
        status: 'OK',
        latencyMs,
        note: `PULSE AI parsed "${promptText.trim().slice(0, 48)}" → ${picked.name}`,
        request: { prompt: promptText, engine: 'pulse-ai-local' },
        response: { ...structured, ...(reason ? { note: reason } : {}) }
      });

      return { intent: structured, source: 'pulse', logEntry, pickedDish: picked };
    };

    if (!HAS_LIVE_GEMINI_KEY) {
      return buildDeterministic('');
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
