import axios from "axios";
export const enabled = Boolean(import.meta.env.VITE_API_BASE_URL);
const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  timeout: 12000,
});
http.interceptors.request.use((c) => {
  if (!enabled) throw Error("Backend unavailable");
  return c;
});
const get = (path: string, params?: object) =>
  http.get(path, { params }).then((r) => r.data);
const post = (path: string, data?: object) =>
  http.post(path, data).then((r) => r.data);
export const api = {
  auth: (action: string, data: object) => post("/auth/" + action, data),
  oauth: (provider: string, scope: "login" | "mail") =>
    post("/oauth/start", { provider, scope }),
  imap: () => post("/imap/start"),
  accounts: () => get("/accounts"),
  disconnect: (id: string) =>
    http.delete("/accounts/" + encodeURIComponent(id)),
  monitor: (active: boolean) => post("/monitoring", { active }),
  events: () => get("/monitoring/events"),
  history: (filters: object) => get("/history", filters),
  analysis: (id: number) => get("/analysis/" + id),
  classical: (id: number) => get("/classical/" + id),
  quantum: (id: number) => get("/quantum/" + id),
  shap: (id: number) => get("/shap/" + id),
  alerts: () => get("/notifications"),
  analytics: () => get("/analytics"),
};
