import React from 'react';

export default function ConflictModal({ local, remote, onResolve }) {
  const fmt = (ts) => ts ? new Date(ts).toLocaleString() : 'Unknown';

  return (
    <div className="modal-overlay">
      <div className="modal conflict-modal">
        <h2>⚠️ Conflict Detected</h2>
        <p>Changes were made on multiple devices. Choose which version to keep:</p>

        <div className="conflict-options">
          <div className="conflict-option" onClick={() => onResolve('local')}>
            <div className="conflict-header local">
              <span>💻 This Device</span>
              <small>{fmt(local?._ts)}</small>
            </div>
            <div className="conflict-detail">
              <div><b>Stage:</b> {local?.workflowStage}</div>
              <div><b>Title:</b> {local?.dashboardTitle}</div>
              <div><b>Widgets:</b> {local?.widgets?.length || 0}</div>
              <div><b>Notes:</b> {local?.notes?.slice(0, 60) || '—'}</div>
            </div>
            <button className="btn btn-local">Keep This Version</button>
          </div>

          <div className="conflict-divider">VS</div>

          <div className="conflict-option" onClick={() => onResolve('remote')}>
            <div className="conflict-header remote">
              <span>📱 Other Device ({remote?.lastDevice})</span>
              <small>{fmt(remote?._ts)}</small>
            </div>
            <div className="conflict-detail">
              <div><b>Stage:</b> {remote?.workflowStage}</div>
              <div><b>Title:</b> {remote?.dashboardTitle}</div>
              <div><b>Widgets:</b> {remote?.widgets?.length || 0}</div>
              <div><b>Notes:</b> {remote?.notes?.slice(0, 60) || '—'}</div>
            </div>
            <button className="btn btn-remote">Keep This Version</button>
          </div>
        </div>
      </div>
    </div>
  );
}
