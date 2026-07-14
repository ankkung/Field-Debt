const TOKEN_KEY = 'fcp_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.error || `request_failed_${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (employeeCode, password) => request('/auth/login', { method: 'POST', body: { employeeCode, password } }),
  me: () => request('/auth/me'),

  ocrOdometer: (file) => { const fd = new FormData(); fd.append('photo', file); return request('/ocr/odometer', { method: 'POST', body: fd, isForm: true }); },
  ocrDocument: (file) => { const fd = new FormData(); fd.append('photo', file); return request('/ocr/document', { method: 'POST', body: fd, isForm: true }); },
  uploadPhoto: (file) => { const fd = new FormData(); fd.append('photo', file); return request('/ocr/photo', { method: 'POST', body: fd, isForm: true }); },

  tripToday: () => request('/trips/today'),
  tripStart: (payload) => request('/trips/start', { method: 'POST', body: payload }),
  tripEnd: (id, payload) => request(`/trips/${id}/end`, { method: 'POST', body: payload }),

  visitsMine: (date = 'today') => request(`/visits/mine?date=${date}`),
  myStats: () => request('/me/stats'),
  createVisit: (payload) => request('/visits', { method: 'POST', body: payload }),

  dashboardKpis: (date) => request(`/dashboard/kpis?date=${date}`),
  dashboardMap: (date) => request(`/dashboard/map?date=${date}`),
  dashboardBars: () => request('/dashboard/bars'),
  dashboardLeaderboard: (date) => request(`/dashboard/leaderboard?date=${date}`),
  dashboardTable: (date) => request(`/dashboard/table?date=${date}`),
  dashboardTripLogs: (date) => request(`/dashboard/trip-logs?date=${date}`),

  async downloadExport(date) {
    const token = getToken();
    const res = await fetch(`/api/dashboard/export?date=${date}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('export_failed');
    const disposition = res.headers.get('content-disposition') || '';
    const match = disposition.match(/filename="?([^";]+)"?/);
    const filename = match ? match[1] : `KBao_Field_Report_${date}.xlsx`;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return filename;
  },
};
