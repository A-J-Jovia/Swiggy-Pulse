import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { clearTokenSession, getValidAccessToken, refreshAccessToken } from './oauth.js';

const FOOD_MCP_URL = process.env.SWIGGY_FOOD_MCP_URL || 'https://mcp.swiggy.com/food';
const CACHE_TTL_MS = 300_000; // 5 minutes
const MIN_REQUEST_GAP_MS = 450; // Sequential spacing between live upstream calls
const RETRY_429_DELAY_MS = 1500; // Backoff retry on HTTP 429

const CACHEABLE_TOOLS = new Set([
  'get_addresses',
  'search_restaurants',
  'search_menu',
  'get_food_orders'
]);

export interface McpToolEnvelope<T = any> {
  tool: string;
  endpoint: string;
  latencyMs: number;
  isError: boolean;
  data: T;
  rawText?: string;
  cached?: boolean;
}

interface CacheEntry {
  expiresAt: number;
  envelope: McpToolEnvelope<any>;
}

// Reusable authenticated MCP Client session
let activeClient: Client | null = null;
let activeTransport: StreamableHTTPClientTransport | null = null;
let activeToken: string | null = null;

// In-memory 5-minute response cache
const responseCache = new Map<string, CacheEntry>();

// Sequential request queue with minimum gap between upstream calls
let requestQueue: Promise<any> = Promise.resolve();
let lastUpstreamCallAt = 0;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function stableCacheKey(toolName: string, args: Record<string, any>) {
  const sortedEntries = Object.keys(args || {})
    .sort()
    .reduce<Record<string, any>>((acc, key) => {
      if (args[key] !== undefined) acc[key] = args[key];
      return acc;
    }, {});
  return `${toolName}:${JSON.stringify(sortedEntries)}`;
}

export async function resetMcpClient() {
  responseCache.clear();
  const clientToClose = activeClient;
  activeClient = null;
  activeTransport = null;
  activeToken = null;
  if (clientToClose) {
    await clientToClose.close().catch(() => {});
  }
}

function parseEnvelope<T = any>(result: any): { data: T; isError: boolean; rawText?: string } {
  const isError = Boolean(result?.isError);
  const firstText = Array.isArray(result?.content)
    ? result.content.find((c: any) => c?.type === 'text')?.text
    : undefined;

  // Per Swiggy docs: prefer structuredContent first
  if (result?.structuredContent && Object.keys(result.structuredContent).length > 0) {
    const sc = result.structuredContent;
    const payload = sc?.data !== undefined ? sc.data : sc;
    return { data: payload as T, isError, rawText: firstText };
  }

  // Fallback: parse content[0].text as JSON envelope if present
  if (typeof firstText === 'string' && firstText.trim()) {
    try {
      const parsed = JSON.parse(firstText);
      const payload = parsed?.data !== undefined ? parsed.data : parsed;
      return {
        data: payload as T,
        isError: isError || parsed?.success === false,
        rawText: firstText
      };
    } catch {
      return {
        data: { message: firstText } as T,
        isError,
        rawText: firstText
      };
    }
  }

  return { data: {} as T, isError };
}

function createAuthenticatedFetch(accessToken: string): typeof fetch {
  return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const headers = new Headers(init?.headers || undefined);
    // Always explicitly inject Authorization + Streamable HTTP Accept header
    headers.set('Authorization', `Bearer ${accessToken}`);
    headers.set('Accept', 'application/json, text/event-stream');
    if (init?.body && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    const res = await fetch(input, {
      ...init,
      headers
    });

    if (!res.ok) {
      const bodyText = await res.text().catch(() => '');
      const snippet = bodyText.replace(/\s+/g, ' ').trim().slice(0, 200);
      const method = (init?.method || 'GET').toUpperCase();
      console.error(
        `[swiggy-mcp-bridge] ${method} ${String(input)} -> HTTP ${res.status}: ${snippet || res.statusText}`
      );
      const httpErr = new Error(
        `HTTP ${res.status}: ${snippet || res.statusText || 'Request failed'}`
      ) as Error & { status?: number };
      httpErr.status = res.status;
      throw httpErr;
    }

    return res;
  };
}

async function getReusableClient(accessToken: string): Promise<Client> {
  if (activeClient && activeToken === accessToken) {
    return activeClient;
  }

  // Close stale session if token changed or previous client was cleared
  if (activeClient) {
    await activeClient.close().catch(() => {});
    activeClient = null;
    activeTransport = null;
    activeToken = null;
  }

  const transport = new StreamableHTTPClientTransport(new URL(FOOD_MCP_URL), {
    fetch: createAuthenticatedFetch(accessToken),
    requestInit: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json, text/event-stream'
      }
    }
  });

  const client = new Client({
    name: 'swiggy-pulse-campusos-bridge',
    version: '1.0.0'
  });

  await client.connect(transport);
  activeClient = client;
  activeTransport = transport;
  activeToken = accessToken;
  return client;
}

async function executeUpstreamCall<T = any>(
  toolName: string,
  args: Record<string, any>,
  accessToken: string
): Promise<McpToolEnvelope<T>> {
  const t0 = Date.now();
  const client = await getReusableClient(accessToken);
  const result = await client.callTool({
    name: toolName,
    arguments: args
  });
  const parsed = parseEnvelope<T>(result);
  return {
    tool: toolName,
    endpoint: FOOD_MCP_URL,
    latencyMs: Date.now() - t0,
    isError: parsed.isError,
    data: parsed.data,
    rawText: parsed.rawText,
    cached: false
  };
}

function enqueue<T>(fn: () => Promise<T>): Promise<T> {
  const run = async (): Promise<T> => {
    const elapsed = Date.now() - lastUpstreamCallAt;
    if (elapsed < MIN_REQUEST_GAP_MS) {
      await sleep(MIN_REQUEST_GAP_MS - elapsed);
    }
    try {
      return await fn();
    } finally {
      lastUpstreamCallAt = Date.now();
    }
  };

  const next = requestQueue.then(run, run);
  requestQueue = next.catch(() => {});
  return next;
}

function isRateLimitError(err: any): boolean {
  const status = err?.status ?? err?.code;
  if (status === 429) return true;
  return typeof err?.message === 'string' && /429|too many requests/i.test(err.message);
}

function isAuthError(err: any): boolean {
  const status = err?.status ?? err?.code;
  return status === 401 || status === 403 || status === -32001;
}

export async function callSwiggyFoodTool<T = any>(
  toolName: string,
  args: Record<string, any> = {}
): Promise<McpToolEnvelope<T>> {
  // Hard safety guard: never allow placing real paid orders from demo server
  if (toolName === 'place_food_order') {
    throw new Error('place_food_order is intentionally disabled on the live MCP demo bridge.');
  }

  const canCache = CACHEABLE_TOOLS.has(toolName);
  const cacheKey = canCache ? stableCacheKey(toolName, args) : '';

  // Serve immediately from 5-min cache without touching queue or rate limits
  if (canCache) {
    const hit = responseCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      return {
        ...(hit.envelope as McpToolEnvelope<T>),
        latencyMs: 1,
        cached: true
      };
    }
    if (hit) responseCache.delete(cacheKey);
  }

  const token = await getValidAccessToken();
  if (!token) {
    const err = new Error('Not authenticated with Swiggy MCP. Connect via OAuth first.') as Error & {
      status?: number;
    };
    err.status = 401;
    throw err;
  }

  return enqueue(async () => {
    // Re-check cache after waiting in queue (deduplicates concurrent reload bursts)
    if (canCache) {
      const hit = responseCache.get(cacheKey);
      if (hit && Date.now() < hit.expiresAt) {
        return {
          ...(hit.envelope as McpToolEnvelope<T>),
          latencyMs: 1,
          cached: true
        };
      }
    }

    const attempt = async (tok: string): Promise<McpToolEnvelope<T>> => {
      try {
        return await executeUpstreamCall<T>(toolName, args, tok);
      } catch (err: any) {
        if (isRateLimitError(err)) {
          console.warn(
            `[swiggy-mcp-bridge] HTTP 429 on ${toolName} — waiting ${RETRY_429_DELAY_MS}ms before single retry`
          );
          await sleep(RETRY_429_DELAY_MS);
          return await executeUpstreamCall<T>(toolName, args, tok);
        }
        // Reset broken reusable client session before bubbling non-429 transport errors
        if (activeClient) {
          await activeClient.close().catch(() => {});
          activeClient = null;
          activeTransport = null;
          activeToken = null;
        }
        throw err;
      }
    };

    try {
      const result = await attempt(token);
      if (canCache && !result.isError) {
        responseCache.set(cacheKey, {
          expiresAt: Date.now() + CACHE_TTL_MS,
          envelope: result
        });
      }
      return result;
    } catch (err: any) {
      if (isAuthError(err)) {
        try {
          const refreshed = await refreshAccessToken();
          const retryResult = await attempt(refreshed.accessToken);
          if (canCache && !retryResult.isError) {
            responseCache.set(cacheKey, {
              expiresAt: Date.now() + CACHE_TTL_MS,
              envelope: retryResult
            });
          }
          return retryResult;
        } catch (refreshErr: any) {
          await resetMcpClient();
          clearTokenSession();
          const reason = err?.message || refreshErr?.message || 'session expired';
          const authErr = new Error(
            `Swiggy MCP auth failed (${reason}) — session cleared, please reconnect via OAuth.`
          ) as Error & { status?: number };
          authErr.status = 401;
          throw authErr;
        }
      }
      throw err;
    }
  });
}

export async function resolveDefaultAddressId(explicitId?: string): Promise<string | undefined> {
  if (explicitId && explicitId.trim()) return explicitId.trim();
  const res = await callSwiggyFoodTool<any>('get_addresses', { page: 1, pageSize: 10 });
  const d = res.data || {};
  return (
    d?.resolution?.defaultAddressId ||
    d?.addresses?.[0]?.id ||
    d?.addresses?.[0]?.addressId ||
    undefined
  );
}
