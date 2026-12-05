const STORAGE_KEY = 'statesync_offline_queue';

export function saveLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function loadLocal(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

export function removeLocal(key) {
  try { localStorage.removeItem(key); } catch {}
}

export function queueOfflineState(state) {
  saveLocal(STORAGE_KEY, state);
}

export function getOfflineQueue() {
  return loadLocal(STORAGE_KEY);
}

export function clearOfflineQueue() {
  removeLocal(STORAGE_KEY);
}
