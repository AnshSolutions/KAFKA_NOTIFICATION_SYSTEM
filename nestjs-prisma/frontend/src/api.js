const API = '/api';

export async function fetchNotifications(limit = 50) {
  const url = `${API}/notifications?limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GET /api/notifications failed (${res.status})`);
  return { data: await res.json(), meta: { method: 'GET', url } };
}

export async function seedDemo(recipientId = 'demo_user') {
  const url = `${API}/demo/seed`;
  const body = { recipientId };
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST /api/demo/seed failed (${res.status})`);
  return { data: await res.json(), meta: { method: 'POST', url, body } };
}
