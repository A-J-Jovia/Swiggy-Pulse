import crypto from 'node:crypto';

const SWIGGY_MCP_BASE = process.env.SWIGGY_MCP_BASE || 'https://mcp.swiggy.com';
const SERVER_PORT = Number(process.env.PORT || 4000);
const REDIRECT_URI =
  process.env.SWIGGY_REDIRECT_URI || `http://localhost:${SERVER_PORT}/auth/callback`;
const SCOPES = 'mcp:tools mcp:resources mcp:prompts';

interface TokenSession {
  accessToken: string;
  refreshToken: string | null;
  tokenType: string;
  scope: string;
  expiresAt: number; // epoch ms
}

interface PendingPkce {
  codeVerifier: string;
  state: string;
  redirectUri: string;
  createdAt: number;
}

// Kept strictly in memory (never written in plaintext to disk per Swiggy auth guidelines)
let registeredClientId: string | null = process.env.SWIGGY_CLIENT_ID || null;
let pendingPkce: PendingPkce | null = null;
let tokenSession: TokenSession | null = null;

function cleanExpiredPending() {
  if (pendingPkce && Date.now() - pendingPkce.createdAt > 10 * 60 * 1000) {
    pendingPkce = null;
  }
}

export async function ensureClientId(redirectUri = REDIRECT_URI): Promise<string> {
  if (registeredClientId) return registeredClientId;

  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_name: 'Swiggy Pulse CampusOS Demo Bridge',
      redirect_uris: [redirectUri],
      grant_types: ['authorization_code', 'refresh_token'],
      response_types: ['code'],
      token_endpoint_auth_method: 'none',
      scope: SCOPES
    })
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Swiggy DCR failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as { client_id?: string };
  if (!data.client_id) {
    throw new Error('Swiggy DCR response missing client_id');
  }

  registeredClientId = data.client_id;
  return registeredClientId;
}

export async function buildAuthorizationUrl(): Promise<{
  url: string;
  redirectUri: string;
  state: string;
}> {
  const clientId = await ensureClientId(REDIRECT_URI);
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto
    .createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  const state = crypto.randomBytes(16).toString('base64url');

  pendingPkce = {
    codeVerifier,
    state,
    redirectUri: REDIRECT_URI,
    createdAt: Date.now()
  };

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
    state,
    scope: 'mcp:tools'
  });

  return {
    url: `${SWIGGY_MCP_BASE}/auth/authorize?${params.toString()}`,
    redirectUri: REDIRECT_URI,
    state
  };
}

export async function exchangeAuthorizationCode(code: string, state: string): Promise<TokenSession> {
  cleanExpiredPending();
  if (!pendingPkce) {
    throw new Error('No pending OAuth PKCE session found. Please restart login.');
  }
  if (!state || state !== pendingPkce.state) {
    throw new Error('OAuth state mismatch (CSRF validation failed).');
  }

  const { codeVerifier, redirectUri } = pendingPkce;
  pendingPkce = null;

  const body: Record<string, string> = {
    grant_type: 'authorization_code',
    code,
    code_verifier: codeVerifier,
    redirect_uri: redirectUri
  };
  if (registeredClientId) {
    body.client_id = registeredClientId;
  }

  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Token exchange failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
    expires_in?: number;
    scope?: string;
  };

  tokenSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || null,
    tokenType: data.token_type || 'Bearer',
    scope: data.scope || SCOPES,
    expiresAt: Date.now() + (Number(data.expires_in) || 432000) * 1000
  };

  return tokenSession;
}

export async function refreshAccessToken(): Promise<TokenSession> {
  if (!tokenSession?.refreshToken) {
    throw new Error('No refresh token available.');
  }

  const res = await fetch(`${SWIGGY_MCP_BASE}/auth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      refresh_token: tokenSession.refreshToken
    })
  });

  if (!res.ok) {
    tokenSession = null;
    const errText = await res.text().catch(() => '');
    throw new Error(`Token refresh failed (${res.status}): ${errText || res.statusText}`);
  }

  const data = (await res.json()) as {
    access_token: string;
    refresh_token?: string;
    token_type?: string;
    expires_in?: number;
    scope?: string;
  };

  tokenSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token || tokenSession.refreshToken,
    tokenType: data.token_type || 'Bearer',
    scope: data.scope || tokenSession.scope || SCOPES,
    expiresAt: Date.now() + (Number(data.expires_in) || 2592000) * 1000
  };

  return tokenSession;
}

export async function getValidAccessToken(): Promise<string | null> {
  if (!tokenSession) return null;
  // Proactively refresh if <= 60 seconds remain
  if (Date.now() >= tokenSession.expiresAt - 60_000) {
    if (!tokenSession.refreshToken) {
      tokenSession = null;
      return null;
    }
    try {
      await refreshAccessToken();
    } catch {
      return null;
    }
  }
  return tokenSession?.accessToken || null;
}

export function getAuthStatus() {
  const authenticated = Boolean(tokenSession && Date.now() < tokenSession.expiresAt);
  return {
    authenticated,
    mode: authenticated ? 'LIVE_MCP' : 'FALLBACK_MOCK',
    endpoint: `${SWIGGY_MCP_BASE}/food`,
    redirectUri: REDIRECT_URI,
    scope: tokenSession?.scope || null,
    expiresAt: tokenSession?.expiresAt || null,
    hasRefreshToken: Boolean(tokenSession?.refreshToken),
    clientIdConfigured: Boolean(registeredClientId)
  };
}

export function clearTokenSession() {
  tokenSession = null;
}

export async function revokeSession() {
  const token = tokenSession?.accessToken;
  tokenSession = null;
  pendingPkce = null;
  if (token) {
    await fetch(`${SWIGGY_MCP_BASE}/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    }).catch(() => {});
  }
}
