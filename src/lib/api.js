// In the browser, call the API same-origin: next.config.mjs rewrites
// /api/* and /uploads/* to the Express backend, so the session cookie stays
// first-party and no backend host is baked into client code. On the server,
// reach the backend directly via BACKEND_URL.
const BACKEND_URL =
  typeof window === 'undefined'
    ? (process.env.BACKEND_URL || 'http://localhost:4000').replace(/\/+$/, '')
    : '';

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
  updateMe: (body) => request('/api/admin-users/me', { method: 'PUT', body: JSON.stringify(body) }),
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

  uploadMediaBulk: async (fileList) => {
    const form = new FormData();
    [...fileList].forEach((f) => form.append('files', f));
    const res = await fetch(`${BACKEND_URL}/api/media/upload/bulk`, { method: 'POST', body: form, credentials: 'include' });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
  },

  // Submissions / leads pipeline
  listSubmissions: (params = {}) => request(`/api/submissions?${new URLSearchParams(params).toString()}`),
  submissionStats: () => request('/api/submissions/stats'),
  updateSubmission: (id, body) => request(`/api/submissions/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteSubmission: (id) => request(`/api/submissions/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  bulkSubmissions: (body) => request('/api/submissions/bulk', { method: 'POST', body: JSON.stringify(body) }),

  // Employees + Teams
  listEmployees: () => request('/api/employees'),
  createEmployee: (body) => request('/api/employees', { method: 'POST', body: JSON.stringify(body) }),
  updateEmployee: (id, body) => request(`/api/employees/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteEmployee: (id) => request(`/api/employees/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listTeams: () => request('/api/teams'),
  createTeam: (body) => request('/api/teams', { method: 'POST', body: JSON.stringify(body) }),
  updateTeam: (id, body) => request(`/api/teams/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify(body) }),
  deleteTeam: (id) => request(`/api/teams/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  setTeamMembers: (id, memberIds) => request(`/api/teams/${encodeURIComponent(id)}/members`, { method: 'PUT', body: JSON.stringify({ memberIds }) }),

  // Blog 3A: writers / categories / tags
  blogMeta: () => request('/api/blog/meta'),
  listWriters: () => request('/api/blog/writers'),
  saveWriter: (id, body) => id ? request(`/api/blog/writers/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }) : request('/api/blog/writers', { method: 'POST', body: JSON.stringify(body) }),
  deleteWriter: (id) => request(`/api/blog/writers/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listCategories: () => request('/api/blog/categories'),
  saveCategory: (id, body) => id ? request(`/api/blog/categories/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }) : request('/api/blog/categories', { method: 'POST', body: JSON.stringify(body) }),
  deleteCategory: (id) => request(`/api/blog/categories/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listTags: () => request('/api/blog/tags'),
  saveTag: (id, body) => id ? request(`/api/blog/tags/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }) : request('/api/blog/tags', { method: 'POST', body: JSON.stringify(body) }),
  deleteTag: (id) => request(`/api/blog/tags/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Blog 3B: posts
  listPosts: (params = {}) => request(`/api/blog/posts?${new URLSearchParams(params).toString()}`),
  getPost: (id) => request(`/api/blog/posts/${encodeURIComponent(id)}`),
  savePost: (id, body) => id ? request(`/api/blog/posts/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }) : request('/api/blog/posts', { method: 'POST', body: JSON.stringify(body) }),
  deletePost: (id) => request(`/api/blog/posts/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Blog website page operations (cards, images, categories, tags, guidance)
  getBlogOps: () => request('/api/blog-ops'),
  saveBlogOps: (state) => request('/api/blog-ops', { method: 'PUT', body: JSON.stringify({ state }) }),

  // Blog 3C: bulk upload
  validateBulkPosts: (posts) => request('/api/blog/bulk/validate', { method: 'POST', body: JSON.stringify({ posts }) }),
  importBulkPosts: (posts) => request('/api/blog/bulk/import', { method: 'POST', body: JSON.stringify({ posts }) }),
};
