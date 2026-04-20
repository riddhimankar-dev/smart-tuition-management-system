// api.js — All communication with the Java Spring Boot backend
// Every function here makes an HTTP request to http://localhost:8080

const BASE = "http://localhost:8080/api";

async function request(url, options = {}) {
  const res = await fetch(BASE + url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(err.error || "Request failed");
  }
  if (res.status === 204) return null;
  return res.json();
}

// ─── BATCHES ──────────────────────────────────────────────────────
export const api = {
  batches: {
    getAll: () => request("/batches"),
    getNames: () => request("/batches/names"),
    create: (name) => request("/batches", { method: "POST", body: JSON.stringify({ name }) }),
    delete: (id) => request(`/batches/${id}`, { method: "DELETE" }),
  },

  // ─── STUDENTS ───────────────────────────────────────────────────
  students: {
    getAll: () => request("/students"),
    getPending: () => request("/students/pending"),
    getByBatch: (batch) => request(`/students/batch/${encodeURIComponent(batch)}`),
    signup: (data) => request("/students/signup", { method: "POST", body: JSON.stringify(data) }),
    login: (phone) => request("/students/login", { method: "POST", body: JSON.stringify({ phone }) }),
    verify: (id) => request(`/students/${id}/verify`, { method: "PUT" }),
    toggleFees: (id) => request(`/students/${id}/fees`, { method: "PUT" }),
    update: (id, data) => request(`/students/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id) => request(`/students/${id}`, { method: "DELETE" }),
  },

  // ─── HOMEWORK ───────────────────────────────────────────────────
  homework: {
    getAll: () => request("/homework"),
    getByBatch: (batch) => request(`/homework/batch/${encodeURIComponent(batch)}`),
    create: (data) => request("/homework", { method: "POST", body: JSON.stringify(data) }),
    delete: (id) => request(`/homework/${id}`, { method: "DELETE" }),
  },

  // ─── TOPICS ─────────────────────────────────────────────────────
  topics: {
    getAll: () => request("/topics"),
    getByBatch: (batch) => request(`/topics/batch/${encodeURIComponent(batch)}`),
    create: (data) => request("/topics", { method: "POST", body: JSON.stringify(data) }),
    delete: (id) => request(`/topics/${id}`, { method: "DELETE" }),
  },

  // ─── TESTS ──────────────────────────────────────────────────────
  tests: {
    getAll: () => request("/tests"),
    getByBatch: (batch) => request(`/tests/batch/${encodeURIComponent(batch)}`),
    create: (data) => request("/tests", { method: "POST", body: JSON.stringify(data) }),
    updateMarks: (id, marks) => request(`/tests/${id}/marks`, { method: "PUT", body: JSON.stringify(marks) }),
    delete: (id) => request(`/tests/${id}`, { method: "DELETE" }),
  },

  // ─── ATTENDANCE ─────────────────────────────────────────────────
  attendance: {
    getAll: () => request("/attendance"),
    getByBatch: (batch) => request(`/attendance/batch/${encodeURIComponent(batch)}`),
    create: (data) => request("/attendance", { method: "POST", body: JSON.stringify(data) }),
    updateRecords: (id, records) => request(`/attendance/${id}/records`, { method: "PUT", body: JSON.stringify(records) }),
    delete: (id) => request(`/attendance/${id}`, { method: "DELETE" }),
  },
};
