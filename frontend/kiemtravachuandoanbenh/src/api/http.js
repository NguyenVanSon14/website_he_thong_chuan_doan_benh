// src/api/http.js
import axios from "axios";

const http = axios.create({
  baseURL: "http://127.0.0.1:8000/api",           // dùng vite proxy
  timeout: 10000,
  withCredentials: false,   // dùng Bearer token, KHÔNG cần cookie
  headers: { "Content-Type": "application/json" },
});

// Interceptor để gắn token
http.interceptors.request.use(
  (config) => {
    // thử lấy token với nhiều key khác nhau
    const token =
      localStorage.getItem("access_token") ||
      localStorage.getItem("token") ||
      null;

    if (token) {
      // đảm bảo header luôn chuẩn
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Interceptor để bắt lỗi response (thêm cho dễ debug)
http.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API error:", error?.response || error?.message);
    return Promise.reject(error);
  }
);

export default http;
