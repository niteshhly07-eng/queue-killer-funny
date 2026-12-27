// Lightweight REST API client for QueueKiller Express backend (with Bearer Auth)

const TOKEN_KEY = 'qk_auth_token'

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore storage errors
  }
}

async function request(path, options = {}) {
  const token = getAuthToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  }
  const res = await fetch(path, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`)
    err.status = res.status
    err.code = data.code
    err.data = data
    throw err
  }
  return data
}

export const api = {
  health: () => request('/api/health'),
  getState: () => request('/api/state'),

  // Auth
  signup: (rollNo, name, password) =>
    request('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ rollNo, name, password }),
    }),
  login: (rollNo, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ rollNo, password }),
    }),
  me: () => request('/api/auth/me'),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  // Queue (join & cancel are auth-protected against fake bookings!)
  joinQueue: () =>
    request('/api/queue/join', { method: 'POST' }),
  callNext: () => request('/api/queue/next', { method: 'POST' }),
  markNoShow: () => request('/api/queue/no-show', { method: 'POST' }),
  addRush: (count = 3) =>
    request('/api/queue/rush', { method: 'POST', body: JSON.stringify({ count }) }),
  cancelToken: (token) =>
    request(`/api/queue/${token}`, { method: 'DELETE' }),
  logVipAttempt: () =>
    request('/api/queue/vip-attempt', { method: 'POST' }),

  // Menu
  toggleMenuItem: (id, status) =>
    request(`/api/menu/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(status ? { status } : {}),
    }),
  dibsMenuItem: (id) =>
    request(`/api/menu/${id}/dibs`, { method: 'POST' }),
  sellOutAll: () => request('/api/menu/sell-out', { method: 'POST' }),
  resetMenu: () => request('/api/menu/reset', { method: 'POST' }),

  // Stocks
  getStocks: () => request('/api/stocks'),
  tradeStock: (id) =>
    request(`/api/stocks/${id}/trade`, { method: 'POST', body: JSON.stringify({ amount: 10 }) }),

  // Aunty AI
  setAuntyMood: (mood) =>
    request('/api/aunty/mood', { method: 'PATCH', body: JSON.stringify({ mood }) }),
  roast: (message, spice) =>
    request('/api/aunty/roast', { method: 'POST', body: JSON.stringify({ message, spice }) }),

  // Biscuits
  eatBiscuit: () => request('/api/biscuits/eat', { method: 'POST' }),
  refillBiscuits: () => request('/api/biscuits/refill', { method: 'POST' }),

  // Rules & Crew
  signRule: (id) => request(`/api/rules/${id}/sign`, { method: 'POST' }),
  clapCrew: (id) => request(`/api/crew/${id}/clap`, { method: 'POST' }),

  // Receipts
  saveReceipt: (buyer, items) =>
    request('/api/receipts', { method: 'POST', body: JSON.stringify({ buyer, items }) }),

  // Game Leaderboard
  submitScore: (name, score) =>
    request('/api/game/score', { method: 'POST', body: JSON.stringify({ name, score }) }),
}
