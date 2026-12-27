const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

async function request(path, options = {}) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  request,
  login: (email, password) => request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  me: () => request('/api/auth/me'),
  changePassword: (currentPassword, newPassword) => request('/api/auth/change-password', { method: 'POST', body: JSON.stringify({ currentPassword, newPassword }) }),
  forgotPassword: (email) => request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  dashboard: () => request('/api/dashboard'),
  listPages: (q, status, type, group) => request(`/api/pages${q || status || type || group ? '?' + new URLSearchParams({ q: q || '', status: status || '', type: type || '', group: group || '' }) : ''}`),
  getGroups: () => request('/api/groups'),
  getPage: (slug) => request(`/api/pages/${encodeURIComponent(slug)}`),
  createPage: (body) => request('/api/pages', { method: 'POST', body: JSON.stringify(body) }),
  savePage: (slug, body) => request(`/api/pages/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify(body) }),
  publishPage: (slug) => request(`/api/pages/${encodeURIComponent(slug)}/publish`, { method: 'POST' }),
  deletePage: (slug) => request(`/api/pages/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  duplicatePage: (slug, title) => request(`/api/pages/${encodeURIComponent(slug)}/duplicate`, { method: 'POST', body: JSON.stringify({ title }) }),
  getSettings: () => request('/api/settings'),
  saveSettings: (body) => request('/api/settings', { method: 'PUT', body: JSON.stringify(body) }),
  getMenus: () => request('/api/menus'),
  saveMenus: (body) => request('/api/menus', { method: 'PUT', body: JSON.stringify(body) }),
  listMedia: () => request('/api/media'),
  deleteMedia: (id) => request(`/api/media/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  uploadMedia: async (file) => {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${BACKEND_URL}/api/media/upload`, { method: 'POST', body: form, credentials: 'include' });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },
};
