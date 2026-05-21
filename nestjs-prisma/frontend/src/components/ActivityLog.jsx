export function ActivityLog({ entries }) {
  return (
    <section className="panel">
      <h2>Live activity (API &amp; backend)</h2>
      <p className="muted small">
        Every action the React app does — same calls Nest/Kafka/DB handle.
      </p>
      <ul className="activity-log">
        {entries.length === 0 && (
          <li className="empty">No activity yet. Login and send demo alerts.</li>
        )}
        {entries.map((entry) => (
          <li key={entry.id} className={`log-${entry.type}`}>
            <div className="log-head">
              <span className={`pill pill-${entry.type}`}>{entry.type}</span>
              <time>{new Date(entry.time).toLocaleTimeString()}</time>
            </div>
            <p>{entry.message}</p>
            {entry.detail && (
              <pre>{JSON.stringify(entry.detail, null, 2)}</pre>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
