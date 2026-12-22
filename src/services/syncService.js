const CHANNEL_NAME = 'swiggy_pulse_sync_v1';
const STORAGE_KEY = 'swiggy_pulse_state_v2';

let channel = null;

function getChannel() {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

export function loadPersistedState() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function persistState(partial) {
  if (typeof window === 'undefined') return;
  try {
    const current = loadPersistedState() || {};
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        ...current,
        ...partial,
        _updatedAt: Date.now()
      })
    );
  } catch {
    // Ignore storage quota issues during demo
  }
}

export function broadcastEvent(type, payload) {
  const ch = getChannel();
  const message = { type, payload, ts: Date.now() };
  if (ch) {
    try {
      ch.postMessage(message);
    } catch {
      // ignore closed channel
    }
  }
}

export function subscribeToSync(handler) {
  const ch = getChannel();
  const onChannelMsg = (e) => {
    if (e?.data?.type) {
      handler(e.data);
    }
  };
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        handler({ type: 'STORAGE_HYDRATE', payload: parsed, ts: Date.now() });
      } catch {
        // ignore invalid JSON
      }
    }
  };

  if (ch) ch.addEventListener('message', onChannelMsg);
  if (typeof window !== 'undefined') window.addEventListener('storage', onStorage);

  return () => {
    if (ch) ch.removeEventListener('message', onChannelMsg);
    if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage);
  };
}

export function clearPersistedState() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
