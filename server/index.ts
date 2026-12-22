import 'dotenv/config';
import express, { Request, Response } from 'express';
import cors from 'cors';
import {
  buildAuthorizationUrl,
  exchangeAuthorizationCode,
  getAuthStatus,
  revokeSession
} from './oauth.js';
import { callSwiggyFoodTool, resetMcpClient, resolveDefaultAddressId } from './mcpClient.js';

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const app = express();
app.use(
  cors({
    origin: [FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true
  })
);
app.use(express.json());

function sendToolError(res: Response, err: any, toolName: string) {
  const status = err?.status === 401 ? 401 : 502;
  res.status(status).json({
    ok: false,
    tool: toolName,
    error: err?.message || `Failed to call ${toolName}`,
    mode: status === 401 ? 'FALLBACK_MOCK' : 'ERROR'
  });
}

// Health check so frontend immediately knows if Express MCP bridge is up & authenticated
app.get('/api/mcp/health', (_req: Request, res: Response) => {
  const auth = getAuthStatus();
  res.json({
    ok: true,
    bridge: 'online',
    server: 'swiggy-food-mcp-bridge',
    port: PORT,
    ...auth,
    safetyLock: 'place_food_order disabled on live endpoint'
  });
});

// Auth status
app.get('/api/auth/status', (_req: Request, res: Response) => {
  res.json(getAuthStatus());
});

// Start OAuth 2.1 PKCE + DCR login flow
app.get('/api/auth/login', async (req: Request, res: Response) => {
  try {
    const { url } = await buildAuthorizationUrl();
    if (req.query.format === 'json') {
      res.json({ ok: true, authUrl: url });
      return;
    }
    res.redirect(url);
  } catch (err: any) {
    res.status(500).json({
      ok: false,
      error: err?.message || 'Unable to start Swiggy OAuth 2.1 PKCE flow'
    });
  }
});

// OAuth callback receiver
app.get('/auth/callback', async (req: Request, res: Response) => {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const errorParam = typeof req.query.error === 'string' ? req.query.error : '';

  if (errorParam) {
    res.status(400).send(
      `<html><body style="font-family:sans-serif;padding:24px;background:#1E2232;color:#fff;">
        <h2 style="color:#FC8019;">Swiggy OAuth Cancelled</h2>
        <p>${errorParam}</p>
        <a href="${FRONTEND_URL}" style="color:#60B246;">Return to Swiggy Pulse</a>
      </body></html>`
    );
    return;
  }

  if (!code) {
    res.status(400).send('Missing authorization code.');
    return;
  }

  try {
    await exchangeAuthorizationCode(code, state);
    res.send(
      `<html><head><title>Swiggy MCP Connected</title></head>
      <body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#1E2232;color:#fff;">
        <div style="text-align:center;max-width:420px;padding:28px;border-radius:16px;background:#282C3F;border:1px solid rgba(255,255,255,0.12);">
          <div style="font-size:32px;margin-bottom:8px;">✓</div>
          <h2 style="margin:0 0 8px;color:#60B246;">Swiggy Food MCP Connected</h2>
          <p style="margin:0 0 18px;color:#CBD5E1;font-size:14px;">OAuth 2.1 PKCE token exchanged in memory. Returning to Swiggy Pulse…</p>
          <a href="${FRONTEND_URL}?swiggy_auth=success" style="display:inline-block;padding:10px 18px;border-radius:10px;background:#FC8019;color:#fff;text-decoration:none;font-weight:700;">Open Swiggy Pulse</a>
        </div>
        <script>
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage({ type: 'SWIGGY_MCP_AUTH_SUCCESS' }, '*');
            setTimeout(() => window.close(), 700);
          } else {
            setTimeout(() => { window.location.href = '${FRONTEND_URL}?swiggy_auth=success'; }, 900);
          }
        </script>
      </body></html>`
    );
  } catch (err: any) {
    res.status(400).send(
      `<html><body style="font-family:sans-serif;padding:24px;background:#1E2232;color:#fff;">
        <h2 style="color:#FC8019;">OAuth Token Exchange Failed</h2>
        <p>${err?.message || 'Unknown error'}</p>
        <a href="${FRONTEND_URL}" style="color:#60B246;">Return to Swiggy Pulse</a>
      </body></html>`
    );
  }
});

// Logout / revoke session
app.post('/api/auth/logout', async (_req: Request, res: Response) => {
  await resetMcpClient();
  await revokeSession();
  res.json({ ok: true, ...getAuthStatus() });
});

// GET /api/mcp/addresses -> get_addresses
app.get('/api/mcp/addresses', async (_req: Request, res: Response) => {
  try {
    const result = await callSwiggyFoodTool('get_addresses', { page: 1, pageSize: 10 });
    res.json({ ok: true, ...result });
  } catch (err: any) {
    sendToolError(res, err, 'get_addresses');
  }
});

// GET /api/mcp/restaurants?addressId=...&query=... -> search_restaurants
app.get('/api/mcp/restaurants', async (req: Request, res: Response) => {
  try {
    const queryRaw = typeof req.query.query === 'string' ? req.query.query.trim() : '';
    const query = queryRaw || 'cafe bakery'; // Swiggy requires non-empty query
    const addressId = await resolveDefaultAddressId(
      typeof req.query.addressId === 'string' ? req.query.addressId : undefined
    );
    const args: Record<string, any> = { query };
    if (addressId) args.addressId = addressId;

    const result = await callSwiggyFoodTool('search_restaurants', args);
    res.json({ ok: true, addressId, query, ...result });
  } catch (err: any) {
    sendToolError(res, err, 'search_restaurants');
  }
});

// GET /api/mcp/menu?addressId=...&restaurantId=... -> get_restaurant_menu
app.get('/api/mcp/menu', async (req: Request, res: Response) => {
  try {
    const restaurantId = typeof req.query.restaurantId === 'string' ? req.query.restaurantId.trim() : '';
    if (!restaurantId) {
      res.status(400).json({ ok: false, error: 'restaurantId query param is required' });
      return;
    }
    const addressId = await resolveDefaultAddressId(
      typeof req.query.addressId === 'string' ? req.query.addressId : undefined
    );
    const args: Record<string, any> = { restaurantId, page: 1, pageSize: 5 };
    if (addressId) args.addressId = addressId;

    const result = await callSwiggyFoodTool('get_restaurant_menu', args);
    res.json({ ok: true, addressId, restaurantId, ...result });
  } catch (err: any) {
    sendToolError(res, err, 'get_restaurant_menu');
  }
});

// GET /api/mcp/search-menu?query=...&addressId=... -> search_menu
app.get('/api/mcp/search-menu', async (req: Request, res: Response) => {
  try {
    const queryRaw = typeof req.query.query === 'string' ? req.query.query.trim() : '';
    const query = queryRaw || 'roll coffee'; // Swiggy requires non-empty query
    const addressId = await resolveDefaultAddressId(
      typeof req.query.addressId === 'string' ? req.query.addressId : undefined
    );
    const args: Record<string, any> = { query };
    if (addressId) args.addressId = addressId;
    if (req.query.vegFilter === '1') args.vegFilter = 1;

    const result = await callSwiggyFoodTool('search_menu', args);
    res.json({ ok: true, addressId, query, ...result });
  } catch (err: any) {
    sendToolError(res, err, 'search_menu');
  }
});

// GET /api/mcp/orders?addressId=... -> get_food_orders (used for Taste Memory enrichment)
app.get('/api/mcp/orders', async (req: Request, res: Response) => {
  try {
    const addressId = await resolveDefaultAddressId(
      typeof req.query.addressId === 'string' ? req.query.addressId : undefined
    );
    if (!addressId) {
      res.status(400).json({ ok: false, error: 'No saved Swiggy addressId found for get_food_orders' });
      return;
    }
    const orderCount = Math.min(15, Math.max(1, Number(req.query.orderCount || 10)));
    const result = await callSwiggyFoodTool('get_food_orders', {
      addressId,
      activeOnly: false,
      orderCount
    });
    res.json({ ok: true, addressId, ...result });
  } catch (err: any) {
    sendToolError(res, err, 'get_food_orders');
  }
});

// POST /api/mcp/cart -> update_food_cart + get_food_cart (NEVER calls place_food_order)
app.post('/api/mcp/cart', async (req: Request, res: Response) => {
  try {
    const { restaurantId, restaurantName, cartItems, addressId: rawAddressId, cutleryOptIn } =
      req.body || {};

    if (!restaurantId || !Array.isArray(cartItems)) {
      res.status(400).json({
        ok: false,
        error: 'restaurantId and cartItems[] are required'
      });
      return;
    }

    const addressId = await resolveDefaultAddressId(rawAddressId);
    const updateArgs: Record<string, any> = {
      restaurantId: String(restaurantId),
      cartItems
    };
    if (addressId) updateArgs.addressId = addressId;
    if (restaurantName) updateArgs.restaurantName = String(restaurantName);
    if (typeof cutleryOptIn === 'boolean') updateArgs.cutleryOptIn = cutleryOptIn;

    const updateRes = await callSwiggyFoodTool('update_food_cart', updateArgs);

    let cartRes = null;
    if (addressId) {
      cartRes = await callSwiggyFoodTool('get_food_cart', {
        addressId,
        ...(restaurantName ? { restaurantName: String(restaurantName) } : {})
      });
    }

    res.json({
      ok: true,
      endpoint: updateRes.endpoint,
      latencyMs: updateRes.latencyMs + (cartRes?.latencyMs || 0),
      updateResult: updateRes.data,
      cart: cartRes?.data || updateRes.data,
      safetyNote: 'place_food_order is disabled on live MCP demo bridge'
    });
  } catch (err: any) {
    sendToolError(res, err, 'update_food_cart');
  }
});

app.listen(PORT, () => {
  console.log(`[swiggy-mcp-bridge] Running on http://localhost:${PORT}`);
  console.log(`[swiggy-mcp-bridge] Target MCP endpoint: https://mcp.swiggy.com/food`);
  console.log(`[swiggy-mcp-bridge] OAuth callback: http://localhost:${PORT}/auth/callback`);
  console.log(`[swiggy-mcp-bridge] Safety: place_food_order is DISABLED on live endpoint`);
});
