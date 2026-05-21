import { TAG_LABELS } from '../constants.js';

function formatTime(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    day: 'numeric',
    month: 'short',
  });
}

export function NotificationList({ items, compact = false }) {
  if (!items.length) {
    return (
      <p className="empty">
        No notifications yet. Click &quot;Send 6 demo alerts&quot;.
      </p>
    );
  }

  return (
    <ul className={`notification-list ${compact ? 'compact' : ''}`}>
      {items.map((n) => (
        <li key={n.id}>
          <div className="meta">
            <span className="tag">{TAG_LABELS[n.category] || n.category}</span>
            <span className="time">{formatTime(n.createdAt)}</span>
          </div>
          <p>{n.content}</p>
          <span className="status-pill">{n.status}</span>
        </li>
      ))}
    </ul>
  );
}
