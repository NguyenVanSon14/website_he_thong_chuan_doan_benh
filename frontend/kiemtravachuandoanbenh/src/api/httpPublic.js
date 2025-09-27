// src/api/httpPublic.js
import axios from "axios";

function getAnonId() {
  const KEY = "anon_client_id_v1";
  let id = localStorage.getItem(KEY);
  if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(KEY, id); }
  return id;
}

const httpPublic = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
});

httpPublic.interceptors.request.use((config) => {
  config.headers["X-Client-Id"] = getAnonId();   // <<<<<< THÊM DÒNG NÀY
  return config;
});

export default httpPublic;
