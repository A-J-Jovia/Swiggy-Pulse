import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { getValidAccessToken, refreshAccessToken } from './oauth.js';

const FOOD_MCP_URL = process.env.SWIGGY_FOOD_MCP_URL || 'https://mcp.swiggy.com/food';

export interface McpToolEnvelope<T = any> {
  tool: string;
  endpoint: string;
  latencyMs: number;
  isError: boolean;
  data: T;
  rawText?: string;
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

async function runWithToken<T = any>(
  toolName: string,
  args: Record<string, any>,
  accessToken: string
): Promise<McpToolEnvelope<T>> {
  const t0 = Date.now();
  const transport = new StreamableHTTPClientTransport(new URL(FOOD_MCP_URL), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  });

  const client = new Client({
    name: 'swiggy-pulse-campusos-bridge',
    version: '1.0.0'
  });

  try {
    await client.connect(transport);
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
      rawText: parsed.rawText
    };
  } finally {
    await client.close().catch(() => {});
  }
}

export async function callSwiggyFoodTool<T = any>(
  toolName: string,
  args: Record<string, any> = {}
): Promise<McpToolEnvelope<T>> {
  // Hard safety guard: never allow placing real paid orders from demo server
  if (toolName === 'place_food_order') {
    throw new Error('place_food_order is intentionally disabled on the live MCP demo bridge.');
  }

  let token = await getValidAccessToken();
  if (!token) {
    const err = new Error('Not authenticated with Swiggy MCP. Connect via OAuth first.') as any;
    err.status = 401;
    throw err;
  }

  try {
    return await runWithToken<T>(toolName, args, token);
  } catch (err: any) {
    const status = err?.status ?? err?.code;
    if (status === 401 || status === -32001) {
      // Attempt single refresh + retry with a fresh transport
      try {
        const refreshed = await refreshAccessToken();
        return await runWithToken<T>(toolName, args, refreshed.accessToken);
      } catch {
        const authErr = new Error('Swiggy MCP session expired. Please reconnect via OAuth.') as any;
        authErr.status = 401;
        throw authErr;
      }
    }
    throw err;
  }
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
