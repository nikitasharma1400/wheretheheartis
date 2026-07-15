const BASE = "/api";

function authHeaders() {
  const token = localStorage.getItem("ws_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handle(res) {
  if (!res.ok) {
    let detail = "Something went wrong";
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

export const api = {
  register: (data) =>
    fetch(`${BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),

  login: (data) =>
    fetch(`${BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).then(handle),

  me: () => fetch(`${BASE}/auth/me`, { headers: authHeaders() }).then(handle),

  listMine: () =>
    fetch(`${BASE}/destinations/mine`, { headers: authHeaders() }).then(handle),

  explore: () => fetch(`${BASE}/destinations/explore`).then(handle),

  getOne: (id) =>
    fetch(`${BASE}/destinations/${id}`, { headers: authHeaders() }).then(handle),

  create: (data) =>
    fetch(`${BASE}/destinations`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(data),
    }).then(handle),

  update: (id, data) =>
    fetch(`${BASE}/destinations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify(data),
    }).then(handle),

  remove: (id) =>
    fetch(`${BASE}/destinations/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    }).then(handle),

  uploadPhoto: (file) => {
    const form = new FormData();
    form.append("file", file);
    return fetch(`${BASE}/uploads`, {
      method: "POST",
      headers: authHeaders(),
      body: form,
    }).then(handle);
  },

  generateStory: (id) =>
    fetch(`${BASE}/destinations/${id}/story`, {
      method: "POST",
      headers: authHeaders(),
    }).then(handle),
};
