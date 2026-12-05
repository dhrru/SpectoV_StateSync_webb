import React from 'react';

const STAGES = ['idle', 'planning', 'designing', 'editing', 'reviewing', 'publishing'];

export default function StatusBar({ status, sessionId, deviceId, devices, appState }) {
  const stageIdx = STAGES.indexOf(appState?.workflowStage || 'idle');

  const copySession = () => {
    navigator.clipboard?.writeText(sessionId);
  };

  return (
    <div className="status-bar">
      <div className="status-left">
        <span className={`conn-dot ${status}`}></span>
        <span className="conn-label">{status === 'online' ? 'Live' : 'Offline'}</span>
        <span className="session-id" onClick={copySession} title="Click to copy">
          Session: <strong>{sessionId}</strong>
        </span>
        <span className="device-id">| {deviceId}</span>
      </div>

      <div className="workflow-stages">
        {STAGES.filter(s => s !== 'idle').map((stage, i) => (
          <div
            key={stage}
            className={`stage ${i < stageIdx ? 'done' : ''} ${i === stageIdx - 1 ? 'active' : ''}`}
          >
            <span className="stage-dot"></span>
            <span className="stage-label">{stage}</span>
          </div>
        ))}
      </div>

      <div className="status-right">
        {devices.length > 0 && (
          <span className="devices-badge">
            📱 {devices.length + 1} device{devices.length > 0 ? 's' : ''}
          </span>
        )}
        {appState?._ts && (
          <span className="last-sync">
            Synced {new Date(appState._ts).toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  );
}
