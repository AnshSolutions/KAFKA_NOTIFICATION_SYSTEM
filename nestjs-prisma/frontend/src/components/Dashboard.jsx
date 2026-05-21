import { useState } from 'react';
import { ActivityLog } from './ActivityLog.jsx';
import { FlowDiagram } from './FlowDiagram.jsx';
import { NotificationList } from './NotificationList.jsx';

export function Dashboard({
  notifications,
  activityLog,
  status,
  busy,
  activeStep,
  onSeed,
  onRefresh,
  onLogout,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="screen">
      <header className="topbar">
        <div className="brand-inline">
          <span className="logo">🔔</span>
          <strong>NotifyHub</strong>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="btn secondary"
            disabled={busy}
            onClick={onSeed}
          >
            {busy ? 'Sending…' : 'Send 6 demo alerts (Kafka)'}
          </button>
          <button
            type="button"
            className="bell"
            aria-label="Notifications"
            onClick={() => setDrawerOpen(true)}
          >
            🔔
            {notifications.length > 0 && (
              <span className="badge">{notifications.length}</span>
            )}
          </button>
          <button type="button" className="btn ghost" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <p className={`status-bar status-${status.tone}`}>{status.text}</p>

      <main className="layout grid-3">
        <FlowDiagram activeStep={activeStep} />
        <ActivityLog entries={activityLog} />
        <section className="panel list-panel">
          <div className="list-header">
            <h2>Notifications (from DB)</h2>
            <button type="button" className="btn ghost small" onClick={onRefresh}>
              Refresh
            </button>
          </div>
          <NotificationList items={notifications} />
        </section>
      </main>

      {drawerOpen && (
        <aside className="drawer">
          <div className="drawer-head">
            <h3>Recent alerts</h3>
            <button
              type="button"
              className="btn ghost small"
              onClick={() => setDrawerOpen(false)}
            >
              ✕
            </button>
          </div>
          <div className="drawer-body">
            <NotificationList items={notifications} compact />
          </div>
        </aside>
      )}
    </div>
  );
}
