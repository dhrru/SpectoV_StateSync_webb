import React, { useState } from 'react';

export default function SessionPanel({ onNew, onJoin, deviceId }) {
  const [joinId, setJoinId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNew = async () => {
    setLoading(true);
    await onNew();
    setLoading(false);
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!joinId.trim()) return;
    setLoading(true);
    await onJoin(joinId.trim().toUpperCase());
    setLoading(false);
  };

  return (
    <div className="session-panel">
      <div className="session-card">
        <div className="logo">
          <span className="logo-icon">⟳</span>
          <h1>StateSync Web</h1>
          <p className="tagline">Websites That Resume Themselves</p>
        </div>

        <div className="device-badge">
          <span className="dot green"></span>
          Your Device: <strong>{deviceId}</strong>
        </div>

        <div className="session-actions">
          <button className="btn btn-primary" onClick={handleNew} disabled={loading}>
            {loading ? 'Creating...' : '+ New Session'}
          </button>

          <div className="divider"><span>or join existing</span></div>

          <form onSubmit={handleJoin} className="join-form">
            <input
              type="text"
              placeholder="Enter Session ID (e.g. A1B2C3D4)"
              value={joinId}
              onChange={e => setJoinId(e.target.value)}
              maxLength={8}
              className="session-input"
            />
            <button type="submit" className="btn btn-secondary" disabled={loading || !joinId.trim()}>
              Join
            </button>
          </form>
        </div>

        <div className="features">
          <div className="feature"><span>📱</span> Cross-device sync</div>
          <div className="feature"><span>📡</span> Offline support</div>
          <div className="feature"><span>⚡</span> Real-time updates</div>
          <div className="feature"><span>🔀</span> Conflict resolution</div>
        </div>
      </div>
    </div>
  );
}
