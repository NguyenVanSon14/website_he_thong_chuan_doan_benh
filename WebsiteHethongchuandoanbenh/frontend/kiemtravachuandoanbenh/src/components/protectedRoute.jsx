import { Navigate } from 'react-router-dom';
import { useAuth } from "../context/authcontext";

/** Chặn truy cập nếu chưa đăng nhập */
export default function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}
