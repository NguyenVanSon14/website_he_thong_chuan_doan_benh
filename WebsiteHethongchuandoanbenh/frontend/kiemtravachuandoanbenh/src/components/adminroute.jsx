import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';

export default function AdminRoute({ children }) {
  const { token, user } = useAuth();

  // Chưa đăng nhập
  if (!token) return <Navigate to="/login" replace />;

  // Đang tải thông tin user từ /me
  if (user === null) {
    return <div className="p-6">Đang kiểm tra quyền truy cập...</div>;
  }

  // Không phải admin
  if (user?.role_id !== 1) return <Navigate to="/" replace />;

  return children;
}
