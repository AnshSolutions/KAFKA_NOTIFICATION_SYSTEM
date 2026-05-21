import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchNotifications, seedDemo } from './api.js';
import { LoginScreen } from './components/LoginScreen.jsx';
import { Dashboard } from './components/Dashboard.jsx';

function createLogEntry(type, message, detail = null) {
  return {
    id: crypto.randomUUID(),
    time: new Date().toISOString(),
    type,
    message,
    detail,
  };
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [activityLog, setActivityLog] = useState([]);
  const [status, setStatus] = useState({ text: 'Login to start the demo.', tone: '' });
  const [busy, setBusy] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const pollRef = useRef(null);

  const pushLog = useCallback((type, message, detail = null) => {
    setActivityLog((prev) => [createLogEntry(type, message, detail), ...prev].slice(0, 40));
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      pushLog('request', 'Calling GET /api/notifications…');
      const { data, meta } = await fetchNotifications();
      setNotifications(data);
      pushLog('success', `Loaded ${data.length} row(s) from PostgreSQL`, meta);
      setStatus({ text: `Live: ${data.length} notification(s) in database.`, tone: 'ok' });
      return data;
    } catch (err) {
      pushLog('error', err.message);
      setStatus({
        text: `${err.message} — Is backend running on port 3000?`,
        tone: 'error',
      });
      return [];
    }
  }, [pushLog]);

  const runSeed = useCallback(async () => {
    setBusy(true);
    setActiveStep(1);
    setStatus({ text: 'Step 1–2: UI → API → Kafka…', tone: 'busy' });
    pushLog('request', 'POST /api/demo/seed — sending 6 events to Kafka');

    try {
      const { data, meta } = await seedDemo('demo_user');
      setActiveStep(3);
      pushLog('success', `API queued ${data.sent} events for ${data.recipientId}`, {
        ...meta,
        response: data,
      });
      setStatus({ text: 'Step 3–4: Kafka → Nest consumer processing…', tone: 'busy' });

      for (let i = 0; i < 8; i++) {
        setActiveStep(4 + Math.min(i, 2));
        await new Promise((r) => setTimeout(r, 600));
        const rows = await loadNotifications();
        if (rows.length >= 6) {
          setActiveStep(6);
          break;
        }
      }

      setStatus({ text: 'Done! Full pipeline: UI → Kafka → DB → UI.', tone: 'ok' });
      pushLog('info', 'Pipeline complete — check Nest terminal for Received Event logs');
    } catch (err) {
      pushLog('error', err.message);
      setStatus({ text: err.message, tone: 'error' });
    } finally {
      setBusy(false);
    }
  }, [loadNotifications, pushLog]);

  useEffect(() => {
    if (!loggedIn) return undefined;

    loadNotifications();
    pollRef.current = setInterval(loadNotifications, 3000);
    pushLog('info', 'Auto-poll started (every 3 seconds)');

    return () => {
      clearInterval(pollRef.current);
      pushLog('info', 'Auto-poll stopped');
    };
  }, [loggedIn, loadNotifications, pushLog]);

  const handleLogin = () => {
    setLoggedIn(true);
    setActivityLog([]);
    pushLog('info', 'Demo login — no real auth, session is UI-only');
    setStatus({ text: 'Logged in. Send demo alerts to see the full flow.', tone: 'ok' });
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setNotifications([]);
    setActivityLog([]);
    setActiveStep(0);
    setStatus({ text: 'Logged out.', tone: '' });
  };

  if (!loggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <Dashboard
      notifications={notifications}
      activityLog={activityLog}
      status={status}
      busy={busy}
      activeStep={activeStep}
      onSeed={runSeed}
      onRefresh={loadNotifications}
      onLogout={handleLogout}
    />
  );
}
