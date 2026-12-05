const isProd = process.env.NODE_ENV === 'production';
const WS_URL = isProd
  ? `ws://${window.location.host}`
  : `ws://localhost:3001`;
const API_URL = isProd ? '' : 'http://localhost:3001';

let ws = null;
let reconnectTimer = null;
let sessionId = null;
let deviceId = null;
let onMessageCb = null;
let onStatusCb = null;
let joinAcked = false; // track whether server has confirmed JOIN

export function initWS(sid, did, onMessage, onStatus) {
  sessionId = sid;
  deviceId = did;
  onMessageCb = onMessage;
  onStatusCb = onStatus;
  connect();
}

function connect() {
  if (ws && ws.readyState === WebSocket.OPEN) return;
  joinAcked = false;
  ws = new WebSocket(WS_URL);

  ws.onopen = () => {
    ws.send(JSON.stringify({ type: 'JOIN', sessionId, deviceId }));
    // status + offline flush happen only after server acks JOIN (see onmessage)
  };

  ws.onmessage = (e) => {
    let msg;
    try { msg = JSON.parse(e.data); } catch { return; }

    // Server sends STATE_INIT as the JOIN ack — safe to flush offline queue now
    if (msg.type === 'STATE_INIT' && !joinAcked) {
      joinAcked = true;
      onStatusCb?.('online');
    }

    onMessageCb?.(msg);
  };

  ws.onclose = () => {
    joinAcked = false;
    onStatusCb?.('offline');
    reconnectTimer = setTimeout(connect, 3000);
  };

  ws.onerror = () => {
    joinAcked = false;
    onStatusCb?.('offline');
    ws.close();
  };
}

export function sendState(state) {
  if (ws?.readyState === WebSocket.OPEN && joinAcked) {
    ws.send(JSON.stringify({ type: 'STATE_UPDATE', state, deviceId }));
    return true;
  }
  return false;
}

export function disconnectWS() {
  clearTimeout(reconnectTimer);
  ws?.close();
}

export async function createSession() {
  const r = await fetch(`${API_URL}/api/session`, { method: 'POST' });
  return r.json();
}

export async function fetchSession(id) {
  const r = await fetch(`${API_URL}/api/session/${id}`);
  if (!r.ok) return null;
  return r.json();
}

export async function pushState(id, state) {
  await fetch(`${API_URL}/api/session/${id}/state`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ state })
  });
}
