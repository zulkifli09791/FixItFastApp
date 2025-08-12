import axios from "axios";

// Always use REACT_APP_BACKEND_URL from env, never hardcode
const BASE = (process.env.REACT_APP_BACKEND_URL || import.meta.env.REACT_APP_BACKEND_URL);
if (!BASE) {
  // eslint-disable-next-line no-console
  console.warn("REACT_APP_BACKEND_URL is not set. Backend calls will fail.");
}

export const api = axios.create({
  baseURL: `${BASE}/api`,
  headers: { "Content-Type": "application/json" }
});

export const JobsAPI = {
  async list(params = {}) {
    const { data } = await api.get("/jobs", { params });
    return data;
  },
  async create(body) {
    const { data } = await api.post("/jobs", body);
    return data;
  },
  async get(id) {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  },
  async apply(id, body) {
    const { data } = await api.post(`/jobs/${id}/apply`, body);
    return data;
  },
  async toggleSave(id, user_id) {
    const { data } = await api.post(`/jobs/${id}/save`, { user_id });
    return data;
  }
};

export const NotifsAPI = {
  async list() {
    const { data } = await api.get("/notifications");
    return data;
  },
  async create(body) {
    const { data } = await api.post("/notifications", body);
    return data;
  }
};

export const MsgAPI = {
  async list(threadId) {
    const { data } = await api.get(`/messages/${threadId}`);
    return data;
  },
  async send(threadId, body) {
    const { data } = await api.post(`/messages/${threadId}`, body);
    return data;
  }
};