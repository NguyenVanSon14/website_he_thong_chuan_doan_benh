import http from "./http";
import httpPublic from "./httpPublic"; // client không gắn token (dùng cho login/register)

// Đăng ký (public)
export const apiRegister = (payload) => httpPublic.post("/register/", payload);

// Đăng nhập (public) -> lưu token vào localStorage
export const apiLogin = async (payload) => {
  const res = await httpPublic.post("/login/", payload);

  // backend có thể trả "token" hoặc "access_token"
  const token = res?.data?.access_token || res?.data?.token;
  if (token) {
    localStorage.setItem("access_token", token); // <-- key chính
    localStorage.setItem("token", token);        // <-- tương thích ngược
  }

  return res;
};

// Lấy thông tin user hiện tại (cần token)
export const apiMe = () => http.get("/me/");

// Đăng xuất (xoá token ở localStorage)
export const apiLogout = () => {
  try {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
  } catch (e) {
    console.error("Logout error:", e);
  }
  return Promise.resolve();
};
