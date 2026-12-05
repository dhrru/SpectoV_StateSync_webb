import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initWS, sendState, disconnectWS, createSession, fetchSession } from './sync';
import { saveLocal, loadLocal, queueOfflineState, getOfflineQueue, clearOfflineQueue } from './storage';
import Dashboard from './components/Dashboard';
import SessionPanel from './components/SessionPanel';
import StatusBar from './components/StatusBar';
import ConflictModal from './components/ConflictModal';
import './App.css';

const DEVICE_KEY = 'statesync_device_id';
const SESSION_KEY = 'statesync_session_id';

function genDeviceId() {
  const id = 'DEV-' + Math.random().toString(36).slice(2, 7).toUpperCase();
  return id;
}

export default function App() {
  const [sessionId, setSessionId] = useState(null);
  const [deviceId] = useState(() => {
    let id = loadLocal(DEVICE_KEY);
    if (!id) { id = genDeviceId(); saveLocal(DEVICE_KEY, id); }
    return id;
  });
  const [connStatus, setConnStatus] = useState('offline');
  const [appState, setAppState] = useState(null);
  const [conflict, setConflict] = useState(null);
  const [connectedDevices, setConnectedDevices] = useState([]);
  const [notification, setNotification] = useState(null);
  const syncTimer = useRef(null);
  const pendingState = useRef(null);

  const notify = (msg, type = 'info') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  };

  const handleWSMessage = useCallback((msg) => {
    if (msg.type === 'STATE_INIT') {
      const offline = getOfflineQueue();
      const localBackup = loadLocal('statesync_last_state_' + loadLocal(SESSION_KEY));

      if (offline) {
        if (msg.state && msg.state._ts > offline._ts && msg.state._device !== offline._device) {
          setConflict({ remote: msg.state, local: offline });
        } else {
          sendState(offline);
          clearOfflineQueue();
          notify('Offline changes synced!', 'sync');
          setAppState(offline);
        }
      }else if (msg.state) {
        // Server has state — check if local backup is newer (refresh case)
        if (localBackup && localBackup._ts > msg.state._ts) {
          setAppState(localBackup);
          sendState(localBackup);
        } else {
          setAppState(msg.state);
        }
      } else if (localBackup) {
        // Server has no state but we have a local backup — restore it
        setAppState(localBackup);
        sendState(localBackup);
      }
      // if msg.state is null and no backup, appState stays as whatever was set by handleNewSession
    }
    if (msg.type === 'STATE_SYNC') {
      setAppState(prev => {
        // Only show conflict if a different device has a newer state AND we have local unsaved work
        const hasUnsaved = prev && Object.keys(prev.unsavedWork || {}).length > 0;
        if (hasUnsaved && prev._device !== msg.fromDevice && prev._ts > msg.state._ts) {
          setConflict({ remote: msg.state, local: prev });
          return prev;
        }
        return msg.state;
      });
    }
    if (msg.type === 'DEVICE_JOINED') {
      setConnectedDevices(d => [...new Set([...d, msg.deviceId])]);
      notify(`Device ${msg.deviceId} joined`, 'device');
    }
    if (msg.type === 'DEVICE_LEFT') {
      setConnectedDevices(d => d.filter(x => x !== msg.deviceId));
      notify(`Device ${msg.deviceId} disconnected`, 'device');
    }
  }, []);

  const handleStatusChange = useCallback((status) => {
    setConnStatus(status);
    // offline flush is now handled inside STATE_INIT after JOIN is confirmed
  }, []);

  const joinSession = useCallback(async (sid) => {
    setSessionId(sid);
    saveLocal(SESSION_KEY, sid);
    initWS(sid, deviceId, handleWSMessage, handleStatusChange);
  }, [deviceId, handleWSMessage, handleStatusChange]);

  // Auto-rejoin last session
  useEffect(() => {
    const lastSession = loadLocal(SESSION_KEY);
    if (lastSession) joinSession(lastSession);
    return () => disconnectWS();
  }, [joinSession]);

  // Debounced state sync — also save to localStorage immediately as refresh backup
  const updateState = useCallback((patch) => {
    setAppState(prev => {
      const next = { ...prev, ...patch, _ts: Date.now(), _device: deviceId };
      pendingState.current = next;
      // Save to localStorage immediately so refresh can restore it
      saveLocal('statesync_last_state_' + loadLocal(SESSION_KEY), next);
      clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        const sent = sendState(pendingState.current);
        if (!sent) queueOfflineState(pendingState.current);
      }, 400);
      return next;
    });
  }, [deviceId]);

  const handleConflictResolve = (choice) => {
    const resolved = choice === 'local' ? conflict.local : conflict.remote;
    const final = { ...resolved, _ts: Date.now(), conflictResolved: true };
    setAppState(final);
    sendState(final);
    setConflict(null);
    notify('Conflict resolved', 'sync');
  };

  const handleNewSession = async () => {
    const { sessionId: sid } = await createSession();
    const initial = {
      workflowStage: 'planning',
      dashboardTitle: 'My Dashboard',
      widgets: [],
      selectedWidget: null,
      scrollY: 0,
      zoom: 100,
      notes: '',
      unsavedWork: {},
      _ts: Date.now(),
      _device: deviceId
    };
    saveLocal('statesync_last_state_' + sid, initial);
    setAppState(initial);
    await joinSession(sid);
    sendState(initial);
    notify(`Session ${sid} created!`, 'sync');
  };

  const handleJoinExisting = async (sid) => {
    const data = await fetchSession(sid);
    if (!data) { notify('Session not found', 'error'); return; }
    await joinSession(sid);
  };

  if (!sessionId) {
    return (
      <div className="app-root">
        <SessionPanel onNew={handleNewSession} onJoin={handleJoinExisting} deviceId={deviceId} />
      </div>
    );
  }

  return (
    <div className="app-root">
      <StatusBar
        status={connStatus}
        sessionId={sessionId}
        deviceId={deviceId}
        devices={connectedDevices}
        appState={appState}
      />
      {notification && (
        <div className={`notification notification--${notification.type}`}>{notification.msg}</div>
      )}
      {conflict && (
        <ConflictModal
          local={conflict.local}
          remote={conflict.remote}
          onResolve={handleConflictResolve}
        />
      )}
      <Dashboard state={appState} onUpdate={updateState} deviceId={deviceId} />
    </div>
  );
}
