const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data.detail) ? data.detail[0]?.msg : data.detail;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  skills: () => request("/api/skills"),
  test: (skill) => request(`/api/tests/${skill}`),
  createWorker: (body) => request("/api/workers", { method: "POST", body: JSON.stringify(body) }),
  submitTest: (id, answers) =>
    request(`/api/workers/${id}/test`, { method: "POST", body: JSON.stringify({ answers }) }),
  workers: (skill, verifiedOnly) => {
    const params = new URLSearchParams({ verified_only: String(verifiedOnly) });
    if (skill) params.set("skill", skill);
    return request(`/api/workers?${params}`);
  },
  createGig: (body) => request("/api/gigs", { method: "POST", body: JSON.stringify(body) }),
  gigs: () => request("/api/gigs"),
};
