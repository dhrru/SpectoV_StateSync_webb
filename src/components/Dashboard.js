import React, { useState } from 'react';

const WIDGET_TYPES = [
  { type: 'chart', label: '📊 Chart', color: '#4f8ef7' },
  { type: 'table', label: '📋 Table', color: '#34c97e' },
  { type: 'metric', label: '📈 Metric', color: '#f7a94f' },
  { type: 'text', label: '📝 Text', color: '#a78bfa' },
  { type: 'image', label: '🖼️ Image', color: '#f472b6' },
];

const STAGES = ['planning', 'designing', 'editing', 'reviewing', 'publishing'];

export default function Dashboard({ state, onUpdate, deviceId }) {
  const [dragOver, setDragOver] = useState(false);

  if (!state) return <div className="dashboard-loading">Loading state...</div>;

  const addWidget = (type) => {
    const widget = {
      id: Date.now().toString(),
      type,
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Widget`,
      x: Math.floor(Math.random() * 3),
      y: state.widgets.length,
      content: getDefaultContent(type),
      createdBy: deviceId,
      createdAt: Date.now()
    };
    onUpdate({
      widgets: [...state.widgets, widget],
      selectedWidget: widget.id,
      unsavedWork: { ...state.unsavedWork, lastAdded: widget.id }
    });
  };

  const removeWidget = (id) => {
    onUpdate({
      widgets: state.widgets.filter(w => w.id !== id),
      selectedWidget: state.selectedWidget === id ? null : state.selectedWidget
    });
  };

  const selectWidget = (id) => {
    onUpdate({ selectedWidget: id });
  };

  const updateWidgetTitle = (id, title) => {
    onUpdate({
      widgets: state.widgets.map(w => w.id === id ? { ...w, title } : w),
      unsavedWork: { ...state.unsavedWork, editingWidget: id }
    });
  };

  const setStage = (stage) => onUpdate({ workflowStage: stage });
  const setTitle = (t) => onUpdate({ dashboardTitle: t, unsavedWork: { ...state.unsavedWork, titleEditing: true } });
  const setNotes = (n) => onUpdate({ notes: n, unsavedWork: { ...state.unsavedWork, notes: n } });
  const setZoom = (z) => onUpdate({ zoom: z });

  const selectedW = state.widgets.find(w => w.id === state.selectedWidget);

  return (
    <div className="dashboard" style={{ zoom: `${state.zoom || 100}%` }}>
      {/* Toolbar */}
      <div className="toolbar">
        <div className="toolbar-left">
          <input
            className="dashboard-title-input"
            value={state.dashboardTitle || ''}
            onChange={e => setTitle(e.target.value)}
            placeholder="Dashboard Title"
          />
          <div className="stage-selector">
            {STAGES.map(s => (
              <button
                key={s}
                className={`stage-btn ${state.workflowStage === s ? 'active' : ''}`}
                onClick={() => setStage(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div className="toolbar-right">
          <label className="zoom-label">Zoom:</label>
          <input
            type="range" min="60" max="150" value={state.zoom || 100}
            onChange={e => setZoom(Number(e.target.value))}
            className="zoom-slider"
          />
          <span className="zoom-val">{state.zoom || 100}%</span>
        </div>
      </div>

      <div className="dashboard-body">
        {/* Widget Palette */}
        <div className="palette">
          <div className="palette-title">Add Widget</div>
          {WIDGET_TYPES.map(wt => (
            <button
              key={wt.type}
              className="palette-btn"
              style={{ borderLeft: `4px solid ${wt.color}` }}
              onClick={() => addWidget(wt.type)}
            >
              {wt.label}
            </button>
          ))}
          <div className="palette-title" style={{ marginTop: 20 }}>Notes</div>
          <textarea
            className="notes-area"
            placeholder="Quick notes..."
            value={state.notes || ''}
            onChange={e => setNotes(e.target.value)}
          />
        </div>

        {/* Canvas */}
        <div
          className={`canvas ${dragOver ? 'drag-over' : ''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={() => setDragOver(false)}
        >
          {state.widgets.length === 0 && (
            <div className="canvas-empty">
              <div className="empty-icon">📊</div>
              <p>Add widgets from the palette to start designing</p>
              <small>Your work auto-saves and syncs across devices</small>
            </div>
          )}
          <div className="widget-grid">
            {state.widgets.map(widget => (
              <WidgetCard
                key={widget.id}
                widget={widget}
                selected={state.selectedWidget === widget.id}
                onSelect={() => selectWidget(widget.id)}
                onRemove={() => removeWidget(widget.id)}
                onTitleChange={(t) => updateWidgetTitle(widget.id, t)}
                deviceId={deviceId}
              />
            ))}
          </div>
        </div>

        {/* Inspector */}
        <div className="inspector">
          <div className="inspector-title">Inspector</div>
          {selectedW ? (
            <div className="inspector-content">
              <div className="inspector-field">
                <label>Widget Type</label>
                <span className="inspector-val">{selectedW.type}</span>
              </div>
              <div className="inspector-field">
                <label>Title</label>
                <input
                  className="inspector-input"
                  value={selectedW.title}
                  onChange={e => updateWidgetTitle(selectedW.id, e.target.value)}
                />
              </div>
              <div className="inspector-field">
                <label>Created By</label>
                <span className="inspector-val device-tag">{selectedW.createdBy}</span>
              </div>
              <div className="inspector-field">
                <label>Created At</label>
                <span className="inspector-val">{new Date(selectedW.createdAt).toLocaleTimeString()}</span>
              </div>
              <div className="inspector-field">
                <label>Widget ID</label>
                <span className="inspector-val mono">{selectedW.id}</span>
              </div>
            </div>
          ) : (
            <div className="inspector-empty">Select a widget to inspect</div>
          )}

          <div className="state-snapshot">
            <div className="inspector-title">State Snapshot</div>
            <div className="snapshot-item"><span>Stage</span><strong>{state.workflowStage}</strong></div>
            <div className="snapshot-item"><span>Widgets</span><strong>{state.widgets.length}</strong></div>
            <div className="snapshot-item"><span>Device</span><strong>{state._device || '—'}</strong></div>
            <div className="snapshot-item"><span>Unsaved</span><strong>{Object.keys(state.unsavedWork || {}).length > 0 ? 'Yes' : 'No'}</strong></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WidgetCard({ widget, selected, onSelect, onRemove, onTitleChange, deviceId }) {
  const wt = WIDGET_TYPES.find(w => w.type === widget.type);
  const color = wt?.color || '#888';
  const isOwn = widget.createdBy === deviceId;

  return (
    <div
      className={`widget-card ${selected ? 'selected' : ''}`}
      style={{ borderTop: `3px solid ${color}` }}
      onClick={onSelect}
    >
      <div className="widget-header">
        <input
          className="widget-title-input"
          value={widget.title}
          onChange={e => { e.stopPropagation(); onTitleChange(e.target.value); }}
          onClick={e => e.stopPropagation()}
        />
        <button className="widget-remove" onClick={e => { e.stopPropagation(); onRemove(); }}>✕</button>
      </div>
      <div className="widget-body">
        <WidgetPreview type={widget.type} color={color} />
      </div>
      <div className="widget-footer">
        <span className={`owner-tag ${isOwn ? 'own' : 'other'}`}>
          {isOwn ? '👤 You' : `📱 ${widget.createdBy}`}
        </span>
      </div>
    </div>
  );
}

function WidgetPreview({ type, color }) {
  if (type === 'chart') return (
    <svg viewBox="0 0 100 60" className="widget-preview-svg">
      {[20, 40, 30, 55, 45, 60, 35].map((h, i) => (
        <rect key={i} x={i * 14 + 2} y={60 - h} width={10} height={h} fill={color} opacity={0.7} rx={2} />
      ))}
    </svg>
  );
  if (type === 'table') return (
    <div className="preview-table">
      {[['Name', 'Value', 'Status'], ['Item A', '42', '✓'], ['Item B', '87', '✓'], ['Item C', '13', '⚠']].map((row, i) => (
        <div key={i} className={`preview-row ${i === 0 ? 'header' : ''}`}>
          {row.map((cell, j) => <span key={j}>{cell}</span>)}
        </div>
      ))}
    </div>
  );
  if (type === 'metric') return (
    <div className="preview-metric" style={{ color }}>
      <div className="metric-value">2,847</div>
      <div className="metric-label">Total Users</div>
      <div className="metric-change">↑ 12.4%</div>
    </div>
  );
  if (type === 'text') return (
    <div className="preview-text">
      <div className="text-line" style={{ width: '90%', background: color + '44' }}></div>
      <div className="text-line" style={{ width: '75%', background: color + '44' }}></div>
      <div className="text-line" style={{ width: '85%', background: color + '44' }}></div>
    </div>
  );
  if (type === 'image') return (
    <div className="preview-image" style={{ background: color + '22', border: `2px dashed ${color}` }}>
      🖼️ Image Placeholder
    </div>
  );
  return null;
}

function getDefaultContent(type) {
  const defaults = {
    chart: { data: [20, 40, 30, 55, 45, 60, 35] },
    table: { rows: 3, cols: 3 },
    metric: { value: 0, label: 'Metric' },
    text: { body: 'Enter text here...' },
    image: { src: '' }
  };
  return defaults[type] || {};
}
