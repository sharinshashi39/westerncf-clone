const BASE = "";

async function api(path, { method = "GET", body, headers = {} } = {}) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...headers },
    credentials: "include",
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data };
}

export async function getSession() {
  return api("/api/auth/me");
}

export async function login(email, password) {
  return api("/api/auth/login", { method: "POST", body: { email, password } });
}

export async function logout() {
  return api("/api/auth/logout", { method: "POST" });
}

export async function getLeads() {
  return api("/api/leads");
}

export async function getPages() {
  return api("/api/pages");
}

export async function getPage(slug) {
  return api(`/api/pages/${encodeURIComponent(slug)}`);
}

export async function putPage(slug, sections) {
  return api(`/api/pages/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body: { sections },
  });
}

export async function publishPage(slug) {
  return api(`/api/pages/${encodeURIComponent(slug)}/publish`, { method: "POST" });
}

export async function previewPage(slug) {
  return api(`/api/preview/${encodeURIComponent(slug)}`);
}

export async function getSettings() {
  return api("/api/settings");
}

export async function putSettings(body) {
  return api("/api/settings", { method: "PUT", body });
}

export async function getAdminUsers() {
  return api("/api/admin-users");
}

export async function getStudyCountries() {
  return api("/api/study-countries");
}

export async function getStudyCountry(slug) {
  return api(`/api/study-countries/${encodeURIComponent(slug)}`);
}

export async function putStudyCountry(slug, body) {
  return api(`/api/study-countries/${encodeURIComponent(slug)}`, {
    method: "PUT",
    body,
  });
}

export async function postStudyCountry(body) {
  return api("/api/study-countries", { method: "POST", body });
}

export async function publishStudyCountry(slug) {
  return api(`/api/study-countries/${encodeURIComponent(slug)}/publish`, { method: "POST" });
}

export async function deleteStudyCountry(slug) {
  return api(`/api/study-countries/${encodeURIComponent(slug)}`, { method: "DELETE" });
}

export async function duplicateStudyCountry(slug, body) {
  return api(`/api/study-countries/${encodeURIComponent(slug)}/duplicate`, {
    method: "POST",
    body,
  });
}

export async function uploadFile(file) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch("/api/upload", { method: "POST", body: form, credentials: "include" });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data };
}

export async function getMedia() {
  return api("/api/media");
}

export async function deleteMedia(name) {
  return api(`/api/media?name=${encodeURIComponent(name)}`, { method: "DELETE" });
}
