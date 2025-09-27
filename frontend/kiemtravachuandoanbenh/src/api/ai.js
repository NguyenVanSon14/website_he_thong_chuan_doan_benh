// frontend/src/api/ai.js
import axios from "axios";

const inst = axios.create({
  baseURL: "", // dùng proxy Vite -> /api
  timeout: 20000,
});

inst.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("token");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

export function apiAskGemini(prompt, history = []) {
  return inst.post("/api/ai/ask/", { prompt, history });
}
