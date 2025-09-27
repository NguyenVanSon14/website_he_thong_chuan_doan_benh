/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import { apiMe } from "../api/auth"; // cần endpoint /api/me/ trả { user: {...} }

const TOKEN_KEY = "token";
const USER_KEY  = "user";

const Ctx = createContext(null);
Ctx.displayName = "AuthContext";

export const useAuth = () => {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
};

export default function AuthProvider({ children }) {
  // hydrate từ localStorage
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser]   = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  // Khi có token mà chưa có user -> gọi /me để lấy thông tin
  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!token) {
        setUser(null);
        return;
      }
      if (user !== null) return; // đã có user từ localStorage rồi

      try {
        const { data } = await apiMe();                // { user: {...} }
        if (mounted && data?.user) {
          localStorage.setItem(USER_KEY, JSON.stringify(data.user));
          setUser(data.user);
        }
      } catch {
        // token hỏng -> dọn dẹp
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        if (mounted) {
          setToken(null);
          setUser(null);
        }
      }
    })();
    return () => { mounted = false; };
  }, [token, user]);

  // Được gọi sau khi login
  const setAuth = (newToken, newUser) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
    }

    if (newUser) {
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));
      setUser(newUser);
    } else {
      // Không có user ở login: giữ nguyên state hiện tại (để effect tự gọi /me)
      // Nếu muốn clear hẳn thì bật 2 dòng dưới:
      // localStorage.removeItem(USER_KEY);
      // setUser(null);
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ token, user, setAuth, logout }}>
      {children}
    </Ctx.Provider>
  );
}
