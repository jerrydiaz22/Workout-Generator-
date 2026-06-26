const BASE = '/api';

const getToken = () => localStorage.getItem('wg_token');

const authHeaders = () => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
});

async function handleResponse(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  register: (email, password) =>
    fetch(`${BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),

  login: (email, password) =>
    fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),

  getBodyParts: () =>
    fetch(`${BASE}/workouts/body-parts`).then(handleResponse),

  generateWorkout: (bodyPart, goal) =>
    fetch(`${BASE}/workouts/generate?bodyPart=${bodyPart}&goal=${goal}`, {
      headers: authHeaders(),
    }).then(handleResponse),

  getHistory: () =>
    fetch(`${BASE}/workouts/history`, {
      headers: authHeaders(),
    }).then(handleResponse),
};
