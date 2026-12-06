const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const db = require('./db');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../client/build')));

// Track connected clients: sessionId -> Set of WebSocket connections
const sessionClients = new Map();

function broadcast(sessionId, message, excludeWs = null) {
  const clients = sessionClients.get(sessionId);
  if (!clients) return;
  const data = JSON.stringify(message);
  clients.forEach(ws => {
    if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(data);
    }
  });
}

wss.on('connection', (ws) => {
  let currentSession = null;
  let deviceId = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === 'JOIN') {
      currentSession = msg.sessionId;
      deviceId = msg.deviceId;
      if (!sessionClients.has(currentSession)) {
        sessionClients.set(currentSession, new Set());
      }
      sessionClients.get(currentSession).add(ws);

      // Send current state to newly joined device
      const state = db.getState(currentSession);
      ws.send(JSON.stringify({ type: 'STATE_INIT', state, deviceId }));

      // Notify others
      broadcast(currentSession, { type: 'DEVICE_JOINED', deviceId }, ws);
    }

    if (msg.type === 'STATE_UPDATE') {
      const existing = db.getState(currentSession);
      const resolved = resolveConflict(existing, msg.state, msg.deviceId);
      db.saveState(currentSession, resolved);
      broadcast(currentSession, { type: 'STATE_SYNC', state: resolved, fromDevice: deviceId }, ws);
    }

    if (msg.type === 'PING') {
      ws.send(JSON.stringify({ type: 'PONG' }));
    }
  });

  ws.on('close', () => {
    if (currentSession && sessionClients.has(currentSession)) {
      sessionClients.get(currentSession).delete(ws);
      broadcast(currentSession, { type: 'DEVICE_LEFT', deviceId });
    }
  });
});

function resolveConflict(existing, incoming, deviceId) {
  if (!existing) return { ...incoming, lastDevice: deviceId, resolvedAt: Date.now() };

  // If same device is updating, trust incoming completely — it has the full latest state
  // This handles deletes correctly: incoming.widgets is the source of truth
  if (existing.lastDevice === deviceId || !existing.lastDevice) {
    return { ...incoming, lastDevice: deviceId, resolvedAt: Date.now() };
  }

  // Different devices — merge carefully
  const resolved = {
    ...existing,
    ...incoming,
    lastDevice: deviceId,
    resolvedAt: Date.now(),
    conflictResolved: true
  };

  // For widgets: incoming is the full authoritative list from this device
  // Only add widgets from existing that are NOT present in incoming (added by other device)
  const incomingIds = new Set((incoming.widgets || []).map(w => w.id));
  const otherDeviceWidgets = (existing.widgets || []).filter(w =>
    w.createdBy !== deviceId && !incomingIds.has(w.id)
  );
  resolved.widgets = [...(incoming.widgets || []), ...otherDeviceWidgets];

  resolved.unsavedWork = { ...(existing.unsavedWork || {}), ...(incoming.unsavedWork || {}) };

  const stages = ['idle', 'planning', 'designing', 'editing', 'reviewing', 'publishing'];
  const existIdx = stages.indexOf(existing.workflowStage || 'idle');
  const incomIdx = stages.indexOf(incoming.workflowStage || 'idle');
  resolved.workflowStage = incomIdx >= existIdx ? incoming.workflowStage : existing.workflowStage;

  return resolved;
}

// REST API
app.post('/api/session', (req, res) => {
  const sessionId = uuidv4().slice(0, 8).toUpperCase();
  db.createSession(sessionId);
  res.json({ sessionId });
});

app.get('/api/session/:id', (req, res) => {
  const state = db.getState(req.params.id);
  if (!state) return res.status(404).json({ error: 'Session not found' });
  res.json({ state });
});

app.post('/api/session/:id/state', (req, res) => {
  db.saveState(req.params.id, req.body.state);
  res.json({ ok: true });
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`StateSync server running on http://localhost:${PORT}`));

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ Port ${PORT} is already in use.`);
    console.error(`   Run this to free it: npx kill-port ${PORT}\n`);
  } else {
    console.error(err);
  }
  process.exit(1);
});
